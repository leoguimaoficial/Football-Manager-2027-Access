param(
    [switch]$Transport, [switch]$Restart, [switch]$Readers,
    [ValidateRange(1,100)][int]$Rounds = 1,
    [ValidateRange(0,250)][int]$IntervalMs = 0
)
$ErrorActionPreference = 'Stop'
if (($Rounds -gt 1 -or $IntervalMs -gt 0) -and !$Readers) { throw 'Repeated batches require -Readers.' }
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$streamer = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/events-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$text, [string]$start, [string]$stop) {
    $begin = $text.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $text.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $text.Substring($begin, $end - $begin)
}
$routes = Extract $source '    private static readonly HashSet<string> MutatingPaths' '    // Activate the panel profile'
$server = Extract $source '    public static void Start()' '    // --- Route table ---'
$headers = Extract $streamer '            var stream = client.GetStream();' '            string lastToken = null;'
$writer = Extract $streamer '    private static void WriteSse(' '    /// <summary>'
$refresh = Extract $streamer '                bool staleSources = fullTick' '                bool sent = false;'
$refresh += Extract $streamer '                    if (!sent && staleSources)' '                    // Follow these late native changes'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/HttpRequestReader.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/HttpResponseWriter.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/Route.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/MainThreadDispatcher.cs" />
    <Compile Include="../../FM27Access.Navigation/SurfaceHealth.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Diagnostics;
using System.Reflection;
using FM27Access.Plugin.Server;
using Dispatcher = FM27Access.Plugin.Server.MainThreadDispatcher;
using RequestTraceEntry = System.Object;

using FM27Access.Navigation;
static class Log
{
    public static void Info(string message) => Console.WriteLine(message);
    public static void Error(string message) => throw new InvalidOperationException(message);
    public static void Warn(string message) => Console.Error.WriteLine(message);
}
static class ServerText
{
    public static void LogBackground(string message) => Console.WriteLine(message);
}
static class RuntimeSurface
{
    public static bool Authorize(string[] lines, string path) => path is "/" or "/body" or "/events" or "/clientlog" or "/activate";
    public static string Cookie => "Set-Cookie: fixture=1; HttpOnly; SameSite=Strict; Path=/";
}
static class MainThreadDispatcher
{
    static int attempts;
    public static bool Ready => Fixture.Restart || Fixture.Transport || Fixture.Readers || Interlocked.Increment(ref attempts) > 1;
    public static SurfaceHealth.State Health() => SurfaceHealth.State.Live;
    public static string HealthMessage() => "";
}
static class SoundAssets
{
    public static bool TryGet(string name, out byte[] wav) => throw new InvalidOperationException();
}
static class Query
{
    public static string Str(string query, string key) => throw new InvalidOperationException();
}
static class EventLog { public static void Record(string name, string reason) { } }
static class SseStreamer
{
    public static int Connections;
    public static readonly ManualResetEventSlim Writing = new();
    public static bool TimedOut;
    public static bool StreamSurvived;
    public static int Armed;
    public static string CaptureShapeBaseline()
    {
        Fixture.Pause("baseline");
        return "previous";
    }
    public static void ArmSettleAfterAction(string baseline) => Interlocked.Increment(ref Armed);
    public static void Stream(TcpClient client, Func<bool> running)
    {
        using (client)
        try
        {
'@
$feed = @'
            int connection = Interlocked.Increment(ref Connections);
            if (Fixture.Readers)
            {
                long seenStaleRevision = 0;
                WriteSse(stream, "id: 0\nevent: screen\ndata: squad\n\n");
                Fixture.Connected.Signal();
                if (!Fixture.ReleaseReaders.Wait(5000)) throw new TimeoutException("No reader release");
                for (int i = 0; i < 2 && running(); i++)
                {
                    var lastSnapshot = new Dictionary<string,string>();
                    var snapshot = new Dictionary<string,string>();
                    bool fullTick = true, sent = false;
                    long sampledStaleRevision = 1;
'@
$readerFeed = @'
                }
                WriteSse(stream, ": finished\n\n");
                return;
            }
            if (Fixture.Restart)
            {
                Fixture.Pause("stream");
                StreamSurvived = running();
                Fixture.CompleteStream();
                return;
            }
            if (Fixture.Transport)
            {
                if (connection == 1)
                {
                    client.SendBufferSize = 8192;
                    Writing.Set();
                    var frame = "event: values\ndata: " + new string('a', 128 * 1024) + "\n\n";
                    for (int i = 0; i < 64; i++) WriteSse(stream, frame);
                    throw new InvalidOperationException("Unexpectedly delivered the entire blocked stream");
                }
                Writing.Set();
                while (running()) Thread.Sleep(10);
                return;
            }
            WriteSse(stream, "id: 0\nevent: screen\ndata: squad\n\n");
            if (connection == 1) return;
            while (running())
            {
                WriteSse(stream, ": heartbeat\n\n");
                Thread.Sleep(100);
            }
        }
        catch (IOException ex)
        {
            TimedOut = ex.InnerException is SocketException { SocketErrorCode: SocketError.TimedOut };
        }
        catch (ObjectDisposedException) { }
    }
'@
$fixture = @'
}
static class Fixture
{
    private const int Port = 0;
    private static volatile TcpListener _listener;
    private static Thread _thread;
    private static volatile bool _running;
    private static readonly object ClientsGate = new();
    private static readonly HashSet<TcpClient> Clients = new();
    private static RequestTraceEntry BeginRequestTrace(int peerPort) => null;
    private static readonly ManualResetEventSlim Held = new(), Release = new(), Finished = new();
    private static string Stage;
    public static bool Restart;
    public static void Pause(string stage)
    {
        if (!Restart || stage != Stage || Held.IsSet) return;
        Held.Set();
        if (!Release.Wait(5000)) throw new TimeoutException("Worker barrier");
    }
    public static void CompleteStream() => Finished.Set();
    private static void TraceRequest(RequestTraceEntry entry, string phase, string route = null, string errorType = null)
    {
        if (!Restart) return;
        if (phase == "handling" && route == "POST /activate") Pause("trace");
        if (phase is "response written" or "failed") Finished.Set();
    }
    private static int Reads;
    public static bool Transport;
    public static bool Readers;
    public static readonly CountdownEvent Connected = new(8);
    public static readonly ManualResetEventSlim ReleaseReaders = new();
    private static int Executions;
    private static readonly ManualResetEventSlim Rejected = new();
    private static int Registered() { lock (ClientsGate) return Clients.Count; }
    private static readonly Route DefaultRoute = new() { AlwaysReady = true, ContentType = "text/html",
        Handler = (query, body) => ("<!doctype html><html lang='en'><title>Fixture</title><main id='fmroot'></main>" +
            "<script>window.FMTOKEN='start'; window.FM_CAPABILITIES={matchAudio:false};</script><script>" +
            File.ReadAllText("FM27Access.Plugin/Server/idiomorph.min.js") + "</script><script>" +
            File.ReadAllText("FM27Access.Plugin/Server/app.js") + "</script></html>", null) };
    private static readonly Dictionary<string, Route> Routes = new()
    {
        ["/body"] = new() { ContentType = "text/html", LoadingBody = () => "loading", Handler = (query, body) =>
        {
            var state = Interlocked.Increment(ref Reads) == 1 ? "First" : "Second";
            return ("<h1>Squad</h1><button id='focus'>Roster</button><p id='state'>" + state + "</p>",
                "X-FM-Token: squad\r\nX-FM-History-Index: 1\r\nX-FM-Language: en");
        }},
        ["/activate"] = new() { ContentType = "text/plain", Method = "POST", Handler = (query, body) =>
        {
            Interlocked.Increment(ref Executions);
            Pause("handler");
            return ("", null);
        }},
        ["/clientlog"] = new() { ContentType = "text/plain", Method = "POST", Handler = (query, body) =>
        {
            if (Transport)
            {
                try { Dispatcher.Invoke(() => Interlocked.Increment(ref Executions), 30000); }
                catch (InvalidOperationException) when (Dispatcher.Stopped) { Rejected.Set(); }
            }
            return ("", null);
        }}
    };

    private static TcpClient OpenStream()
    {
        var client = new TcpClient { ReceiveBufferSize = 4096, ReceiveTimeout = 3000 };
        client.Connect((IPEndPoint)_listener.LocalEndpoint);
        client.GetStream().Write("GET /events HTTP/1.1\r\nHost: localhost\r\n\r\n"u8);
        if (!SseStreamer.Writing.Wait(3000)) throw new TimeoutException("Stream did not start");
        return client;
    }

    private static void TestReaders(int rounds, int intervalMs)
    {
        using var process = Process.GetCurrentProcess();
        var clock = Stopwatch.StartNew();
        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
        http.DefaultRequestHeaders.ConnectionClose = true;
        for (int batch = 1; batch <= rounds; batch++)
        {
            Connected.Reset();
            ReleaseReaders.Reset();
            TestReaderBatch(batch, http);
            if (SseStreamer.Connections != batch * 8 || Reads != batch)
                throw new InvalidOperationException("Unexpected stream or body count");
            if (clock.Elapsed.TotalSeconds > 60) throw new TimeoutException("Reader batch budget");
            process.Refresh();
            if (process.HandleCount > 5000 || process.PrivateMemorySize64 > 256 * 1024 * 1024)
                throw new InvalidOperationException("Reader resource budget");
            if (batch == 1 || batch % 10 == 0 || batch == rounds)
            {
                Console.WriteLine($"batch={batch} streams={SseStreamer.Connections} refreshes={batch * 8} bodies={Reads} clients={Registered()} elapsedMs={clock.ElapsedMilliseconds} handles={process.HandleCount} threads={process.Threads.Count} privateBytes={process.PrivateMemorySize64}");
            }
            if (batch < rounds && intervalMs > 0) Thread.Sleep(intervalMs);
        }
        if (rounds > 1)
        {
            // Separate temporary runtime resources from live listener state.
            Thread.Sleep(1000);
            process.Refresh();
            Console.WriteLine($"idle handles={process.HandleCount} threads={process.Threads.Count} privateBytes={process.PrivateMemorySize64}");
            GC.Collect();
            GC.WaitForPendingFinalizers();
            GC.Collect();
            process.Refresh();
            Console.WriteLine($"collected handles={process.HandleCount} threads={process.Threads.Count} privateBytes={process.PrivateMemorySize64} clients={Registered()}");
        }
    }

    private static void TestReaderBatch(int batch, HttpClient http)
    {
        var clients = new List<TcpClient>();
        try
        {
            for (int i = 0; i < 8; i++)
            {
                var client = new TcpClient { ReceiveTimeout = 4000 };
                clients.Add(client);
                client.Connect((IPEndPoint)_listener.LocalEndpoint);
                client.GetStream().Write("GET /events HTTP/1.1\r\nHost: localhost\r\n\r\n"u8);
            }
            if (!Connected.Wait(3000) || Registered() != 8)
                throw new InvalidOperationException("Reader registration incomplete");
            var origin = "http://127.0.0.1:" + ((IPEndPoint)_listener.LocalEndpoint).Port;
            var expected = batch == 1 ? "First" : "Second";
            if (!http.GetStringAsync(origin + "/body").GetAwaiter().GetResult().Contains(expected))
                throw new InvalidOperationException("Body read failed while readers were connected");
            ReleaseReaders.Set();
            foreach (var client in clients)
            {
                using var reader = new StreamReader(client.GetStream());
                var response = reader.ReadToEnd();
                if (!response.StartsWith("HTTP/1.1 200 OK") ||
                    !response.EndsWith("event: screen\ndata: squad\n\nevent: restructure\ndata: 1\n\n: finished\n\n") ||
                    response.Split("event: restructure").Length != 2)
                    throw new InvalidOperationException("Expected one refresh per stream");
            }
            if (!SpinWait.SpinUntil(() => Registered() == 0, 3000))
                throw new InvalidOperationException("Retained reader after disconnect");
        }
        finally
        {
            ReleaseReaders.Set();
            foreach (var client in clients) client.Dispose();
        }
    }

    private static void TestTransport()
    {
        var clock = Stopwatch.StartNew();
        var origin = "http://127.0.0.1:" + ((IPEndPoint)_listener.LocalEndpoint).Port;
        using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };
        http.DefaultRequestHeaders.ConnectionClose = true;
        using (var blocked = OpenStream())
        {
            var body = http.GetStringAsync(origin + "/body").GetAwaiter().GetResult();
            if (!body.Contains("First") || Registered() < 1) throw new InvalidOperationException("Read stalled");
            Console.WriteLine($"Independent body read: {clock.ElapsedMilliseconds}ms");
            if (!SpinWait.SpinUntil(() => Registered() == 0, 15000) || !SseStreamer.TimedOut)
                throw new InvalidOperationException("Blocked stream did not time out");
            Console.WriteLine($"Blocked stream released: {clock.ElapsedMilliseconds}ms");
        }
        SseStreamer.Writing.Reset();
        using var active = OpenStream();
        using var pending = new TcpClient();
        pending.Connect((IPEndPoint)_listener.LocalEndpoint);
        pending.GetStream().Write("POST /clientlog HTTP/1.1\r\nHost: localhost\r\nContent-Length: 0\r\n\r\n"u8);
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var queue = typeof(Dispatcher).GetField("_queue", flags).GetValue(null);
        var gate = typeof(Dispatcher).GetField("QueueGate", flags).GetValue(null);
        int Count() { lock (gate) return (int)queue.GetType().GetProperty("Count").GetValue(queue); }
        if (!SpinWait.SpinUntil(() => Count() == 1, 3000) || Registered() != 2)
            throw new InvalidOperationException("Missing stream or dispatch");
        // The core stops its dispatcher before it closes the listener.
        Dispatcher.Stopped = true;
        Stop();
        if (!Rejected.Wait(3000) || Count() != 0 || Executions != 0 || Registered() != 0)
            throw new InvalidOperationException("Pending action survived shutdown");
        Console.WriteLine($"Stopped: rejected=1 queued={Count()} executed={Executions} clients={Registered()}");
    }

    private static void TestRestart(string stage)
    {
        Stage = stage;
        Held.Reset();
        Release.Reset();
        Finished.Reset();
        Executions = 0;
        SseStreamer.Armed = 0;
        SseStreamer.StreamSurvived = false;
        string path = stage == "stream" ? "/events" : "/activate";
        string method = stage == "stream" ? "GET" : "POST";
        using var previous = new TcpClient();
        previous.Connect((IPEndPoint)_listener.LocalEndpoint);
        previous.GetStream().Write(Encoding.ASCII.GetBytes(
            $"{method} {path} HTTP/1.1\r\nHost: localhost\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"));
        if (!Held.Wait(3000)) throw new TimeoutException("Request did not reach " + stage);
        try
        {
            Stop();
            Start();
        }
        finally { Release.Set(); }
        if (!Finished.Wait(3000)) throw new TimeoutException("Previous request did not finish");
        int stale = Executions;
        int staleArms = SseStreamer.Armed;
        using var fresh = new TcpClient();
        fresh.Connect((IPEndPoint)_listener.LocalEndpoint);
        fresh.GetStream().Write("POST /activate HTTP/1.1\r\nHost: localhost\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"u8);
        if (!SpinWait.SpinUntil(() => Executions > stale && Registered() == 0, 3000))
            throw new TimeoutException("Replacement request did not complete");
        Console.WriteLine($"stage={stage} previous={stale} previousArms={staleArms} current={Executions-stale} clients={Registered()} streamSurvived={SseStreamer.StreamSurvived}");
        if (stale != (stage == "handler" ? 1 : 0) || Executions != stale + 1 || staleArms != 0
            || SseStreamer.Armed != 1 || SseStreamer.StreamSurvived)
            throw new InvalidOperationException("Previous worker reached the replacement listener");
    }

    public static void Main(string[] args)
    {
        Transport = args[0] == "transport";
        Restart = args[0] == "restart";
        Readers = args[0] == "readers";
        Start();
        try
        {
            if (Readers)
            {
                TestReaders(int.Parse(args[1]), int.Parse(args[2]));
                return;
            }
            if (Restart)
            {
                foreach (var stage in new[] { "trace", "baseline", "handler", "stream" }) TestRestart(stage);
                return;
            }
            if (Transport)
            {
                TestTransport();
                return;
            }
            using var browser = Process.Start("node", new[] { "tests/stability/reconnect-browser.cjs",
                ((IPEndPoint)_listener.LocalEndpoint).Port.ToString() });
            if (!browser.WaitForExit(30000))
            {
                browser.Kill(true);
                throw new TimeoutException("Controlled browser deadline");
            }
            if (browser.ExitCode != 0) throw new InvalidOperationException("Browser failed");
            if (!SpinWait.SpinUntil(() => Registered() == 0, 3000))
                throw new InvalidOperationException($"Clients still registered before Stop: {Registered()}");
            Console.WriteLine("All connections released before shutdown.");
        }
        finally
        {
            Stop();
            if (!_thread.Join(3000)) throw new TimeoutException("Listener still running");
        }
        Console.WriteLine($"streams={SseStreamer.Connections} bodies={Reads} clients={Registered()}");
        if (SseStreamer.Connections != 2 || Reads != 2 || Registered() != 0)
            throw new InvalidOperationException("Unexpected reconnect work");
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $headers, $feed, $refresh, $readerFeed, $writer, $fixture, $routes, $server, '}' -join [Environment]::NewLine) -Encoding utf8
$mode = if ($Restart) { 'restart' } elseif ($Transport) { 'transport' } elseif ($Readers) { 'readers' } else { 'browser' }
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $mode $Rounds $IntervalMs
exit $LASTEXITCODE
