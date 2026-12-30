using System.Diagnostics;
using System.Reflection;
using FM27Access.Plugin.Server;

if (args.Length != 2 || !int.TryParse(args[0], out int seconds) || seconds is < 1 or > 21600 ||
    !int.TryParse(args[1], out int seed))
    throw new ArgumentException("Expected duration in seconds (1–21600) and integer seed.");

using var process = Process.GetCurrentProcess();
var random = new Random(seed);
var queue = typeof(MainThreadDispatcher).GetField("_queue", BindingFlags.Static | BindingFlags.NonPublic)!.GetValue(null)!;
var count = queue.GetType().GetProperty("Count")!;
var queueGate = typeof(MainThreadDispatcher).GetField("QueueGate", BindingFlags.Static | BindingFlags.NonPublic)!.GetValue(null)!;
int Pending() { lock (queueGate) return (int)count.GetValue(queue)!; }
var frameGate = new object();
var clock = Stopwatch.StartNew();
var latency = new List<double>();
long completed = 0, expired = 0, rejected = 0, executed = 0;
int peak = 0;
using var ended = new ManualResetEventSlim();
Console.WriteLine($"start={DateTimeOffset.UtcNow:O} seed={seed} seconds={seconds}");

// A single producer makes the expected order unambiguous. The main thread
// alternates between draining, withholding frames and stopping the dispatcher.
var producer = Task.Factory.StartNew(() =>
{
    try
    {
        for (int i = 0; clock.Elapsed.TotalSeconds < seconds && i < 1000000; i++)
        {
            int mode = random.Next(10);
            if (mode == 0)
            {
                lock (frameGate)
                {
                    try { MainThreadDispatcher.Invoke(() => ++executed, 0); }
                    catch (TimeoutException) { expired++; }
                }
                continue;
            }
            MainThreadDispatcher.Stopped = mode == 1;
            long start = Stopwatch.GetTimestamp();
            long id = i;
            try
            {
                long result = MainThreadDispatcher.Invoke(() =>
                {
                    executed++;
                    return id;
                }, 2000);
                if (mode < 2 || result != id) throw new InvalidOperationException("Unexpected dispatch.");
                completed++;
                lock (latency) latency.Add(Stopwatch.GetElapsedTime(start).TotalMilliseconds);
            }
            catch (InvalidOperationException) when (mode == 1 && MainThreadDispatcher.Stopped) { rejected++; }
            finally { MainThreadDispatcher.Stopped = false; }
            // Wait for the simulated next frame before producing another action.
            Thread.Sleep(random.Next(4, 18));
        }
    }
    finally { ended.Set(); }
}, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default);

long lastReport = 0;
while (!ended.Wait(8))
{
    peak = Math.Max(peak, Pending());
    lock (frameGate) MainThreadDispatcher.Drain();
    if (clock.Elapsed.TotalSeconds > seconds + 5 || peak > 32)
        throw new InvalidOperationException("Watchdog limit reached.");
    if (clock.ElapsedMilliseconds - lastReport >= 30000)
    {
        Report();
        lastReport = clock.ElapsedMilliseconds;
    }
}
producer.GetAwaiter().GetResult();
MainThreadDispatcher.Drain();
Report();
if (executed != completed || Pending() != 0)
    throw new InvalidOperationException("Unexpected invocation or retained work.");

void Report()
{
    process.Refresh();
    if (process.PrivateMemorySize64 > 256 * 1024 * 1024 || process.HandleCount > 1024)
        throw new InvalidOperationException("Resource limit reached.");
    double[] samples;
    lock (latency)
    {
        samples = latency.Order().ToArray();
        latency.Clear();
    }
    double Percentile(double p) => samples.Length == 0 ? 0 : samples[(int)((samples.Length - 1) * p)];
    Console.WriteLine(FormattableString.Invariant(
        $"ms={clock.ElapsedMilliseconds} ok={completed} expired={expired} rejected={rejected} executed={executed} pending={Pending()} peak={peak} samples={samples.Length} p50ms={Percentile(.50):F3} p95ms={Percentile(.95):F3} cpuMs={process.TotalProcessorTime.TotalMilliseconds:F0} privateBytes={process.PrivateMemorySize64} handles={process.HandleCount} gc2={GC.CollectionCount(2)}"));
}
