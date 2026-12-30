param(
    [ValidateRange(1, 3600)][int]$Seconds = 300,
    [ValidateRange(2, 32)][int]$Workers = 8,
    [int]$Seed = 3217
)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/dispatch-concurrent-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/MainThreadDispatcher.cs" />
    <Compile Include="../../FM27Access.Navigation/SurfaceHealth.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Globalization;
using System.Reflection;
using FM27Access.Plugin.Server;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
int seconds = int.Parse(args[0]), workers = int.Parse(args[1]), seed = int.Parse(args[2]);
var random = new Random(seed);
var gate = typeof(MainThreadDispatcher).GetField("QueueGate", BindingFlags.Static | BindingFlags.NonPublic)!.GetValue(null)!;
var queue = typeof(MainThreadDispatcher).GetField("_queue", BindingFlags.Static | BindingFlags.NonPublic)!.GetValue(null)!;
var count = queue.GetType().GetProperty("Count")!;
int Pending() { lock (gate) return (int)count.GetValue(queue)!; }
using var process = Process.GetCurrentProcess();
using var start = new Barrier(workers + 1);
using var done = new Barrier(workers + 1);
var clock = Stopwatch.StartNew();
long nextReport = 0;
int round = 0, peak = 0, expected = 0, executed = 0, rejected = 0, expired = 0, exceptions = 0;
int[] results = new int[workers];
bool quit = false;
int mode = 0;
var mainThread = Environment.CurrentManagedThreadId;
var latency = new List<double>();
var readers = Enumerable.Range(0, workers).Select(worker => Task.Factory.StartNew(() =>
{
    while (true)
    {
        if (!start.SignalAndWait(5000)) throw new TimeoutException("start barrier");
        if (quit) return;
        long began = Stopwatch.GetTimestamp();
        int id = round * workers + worker;
        try
        {
            int result = MainThreadDispatcher.Invoke(() =>
            {
                if (Environment.CurrentManagedThreadId != mainThread) throw new InvalidOperationException("wrong thread");
                if (Interlocked.Increment(ref results[worker]) != 1) throw new InvalidOperationException("duplicate");
                Interlocked.Increment(ref executed);
                if (mode == 4 && worker == 0) throw new TestFailure();
                return MainThreadDispatcher.Invoke(() => id);
            }, mode == 1 ? 0 : 4000);
            if (result != id || mode == 1 || mode == 2) throw new InvalidOperationException("unexpected result");
            lock (latency) latency.Add(Stopwatch.GetElapsedTime(began).TotalMilliseconds);
        }
        catch (TimeoutException) when (mode == 1) { Interlocked.Increment(ref expired); }
        catch (InvalidOperationException) when (mode == 2 && MainThreadDispatcher.Stopped) { Interlocked.Increment(ref rejected); }
        catch (TestFailure) when (mode == 4 && worker == 0) { Interlocked.Increment(ref exceptions); }
        if (!done.SignalAndWait(5000)) throw new TimeoutException("completion barrier");
    }
}, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default)).ToArray();

void Report()
{
    process.Refresh();
    if (process.PrivateMemorySize64 > 256 * 1024 * 1024 || process.HandleCount > 1024) throw new Exception("resource limit");
    double[] values;
    lock (latency) { values = latency.Order().ToArray(); latency.Clear(); }
    double p95 = values.Length > 0 ? values[(values.Length - 1) * 95 / 100] : 0;
    Console.WriteLine($"elapsedMs={clock.ElapsedMilliseconds} rounds={round} executed={executed} expected={expected} expired={expired} rejected={rejected} thrown={exceptions} peak={peak} pending={Pending()} p95ms={p95:F3} handles={process.HandleCount} privateBytes={process.PrivateMemorySize64} cpuMs={process.TotalProcessorTime.TotalMilliseconds:F0} gc2={GC.CollectionCount(2)}");
}

Console.WriteLine($"seed={seed} workers={workers} seconds={seconds} started={DateTimeOffset.UtcNow:O}");
MainThreadDispatcher.Drain();
while (clock.Elapsed.TotalSeconds < seconds)
{
    mode = random.Next(10);
    Array.Clear(results);
    if (!start.SignalAndWait(5000)) throw new TimeoutException("producer start");
    if (mode != 1)
    {
        if (!SpinWait.SpinUntil(() => Pending() == workers, 2000)) throw new TimeoutException("queued batch");
        peak = Math.Max(peak, Pending());
        if (mode == 2) MainThreadDispatcher.Stopped = true;
        else
        {
            // Bounded frame withholding exercises real waiting callers.
            Thread.Sleep(random.Next(2, 17));
            MainThreadDispatcher.Drain();
            expected += workers;
        }
    }
    if (!done.SignalAndWait(5000)) throw new TimeoutException("producer finish");
    MainThreadDispatcher.Stopped = false;
    MainThreadDispatcher.Drain();
    if (Pending() != 0 || executed != expected || results.Any(result => result != (mode == 1 || mode == 2 ? 0 : 1)))
        throw new InvalidOperationException($"wrong outcome at {round}");
    round++;
    if (clock.ElapsedMilliseconds >= nextReport + 30000)
    {
        Report();
        nextReport = clock.ElapsedMilliseconds;
    }
}
quit = true;
if (!start.SignalAndWait(5000)) throw new TimeoutException("shutdown barrier");
Task.WhenAll(readers).WaitAsync(TimeSpan.FromSeconds(5)).GetAwaiter().GetResult();
Report();
if (executed + rejected + expired != workers * round) throw new Exception("missing outcome");
sealed class TestFailure : Exception { }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Seconds $Workers $Seed
exit $LASTEXITCODE
