$ErrorActionPreference = 'Stop'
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
  </ItemGroup>
</Project>
'@
$program = @'
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Diagnostics;
using FM27Access.Plugin.Server;
using RequestTraceEntry = System.Object;

namespace FM27Access.Navigation { }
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
    public static bool Authorize(string[] lines, string path) => path is "/" or "/body" or "/events" or "/clientlog";
    public static string Cookie => "Set-Cookie: fixture=1; HttpOnly; SameSite=Strict; Path=/";
}
static class MainThreadDispatcher
{
    static int attempts;
    public static bool Ready => Interlocked.Increment(ref attempts) > 1;
    public static SurfaceHealth.State Health() => SurfaceHealth.State.Live;
    public static string HealthMessage() => "";
}
static class SurfaceHealth
{
    public enum State { Live, Loading }
    public static bool CanServe(State value) => value == State.Live;
}
static class SoundAssets
{
    public static bool TryGet(string name, out byte[] wav) => throw new InvalidOperationException();
}
static class Query
{
    public static string Str(string query, string key) => throw new InvalidOperationException();
}
static class SseStreamer
{
    public static int Connections;
    public static string CaptureShapeBaseline() => throw new InvalidOperationException();
    public static void ArmSettleAfterAction(string baseline) => throw new InvalidOperationException();
    public static void Stream(TcpClient client, Func<bool> running)
    {
        using (client)
        try
        {
'@
$feed = @'
            int connection = Interlocked.Increment(ref Connections);
            WriteSse(stream, "id: 0\nevent: screen\ndata: squad\n\n");
            if (connection == 1) return;
            while (running())
            {
                WriteSse(stream, ": heartbeat\n\n");
                Thread.Sleep(100);
            }
        }
        catch (IOException) { }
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
    private static void TraceRequest(RequestTraceEntry entry, string phase, string route = null, string errorType = null) { }
    private static int Reads;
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
        ["/clientlog"] = new() { ContentType = "text/plain", Method = "POST", Handler = (query, body) => ("", null) }
    };
    public static void Main()
    {
        Start();
        try
        {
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
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $headers, $feed, $writer, $fixture, $routes, $server, '}' -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
