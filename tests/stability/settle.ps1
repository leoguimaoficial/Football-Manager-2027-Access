$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$streamer = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/settle-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$text, [string]$start, [string]$stop) {
    $begin = $text.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot extract $start" }
    $end = $text.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot extract $start" }
    $text.Substring($begin, $end - $begin)
}
$routes = Extract $source '    private static readonly HashSet<string> MutatingPaths' '    // Activate the panel profile'
$handler = Extract $source '    private static bool HandleRequest(' '    // --- Route table ---'
$owner = Extract $source '    private static bool IsCurrentClient(' '    // Returns true if the connection has been handed off'
$notices = Extract $streamer '    private sealed record StreamNotice' '    // The structural shape'
$arm = Extract $streamer '    public static void ArmSettleAfterAction(' '    // --- SSE stream'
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
using FM27Access.Plugin.Server;
using RequestTraceEntry = System.Object;

namespace FM27Access.Navigation { }
static class RuntimeSurface
{
    public static bool Authorize(string[] lines, string path) => true;
    public static string Cookie => "";
}
static class MainThreadDispatcher
{
    public static bool Ready => true;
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
    public static string Shape = "before";
    public static int Epoch => _actionNotice.Epoch;
    public static string Baseline => _actionNotice.Value;
    public static string CaptureShapeBaseline() => Shape;
    public static void Stream(TcpClient client, Func<bool> running) => throw new InvalidOperationException();
'@
$fixture = @'
}
static class Fixture
{
    static int calls;
    static int errors;
    static bool _running = true;
    static readonly object ClientsGate = new();
    static readonly HashSet<TcpClient> Clients = new();
    static void ForgetClient(TcpClient client) { }
    static void TraceRequest(RequestTraceEntry entry, string phase, string route) { }
    static readonly Route DefaultRoute = new() { LoadingBody = () => "loading", AlwaysReady = false };
    static readonly Dictionary<string, Route> Routes = new()
    {
        ["/activate"] = new Route
        {
            ContentType = "text/plain",
            Handler = (query, body) =>
            {
                calls++;
                SseStreamer.Shape = "after";
                return ("ok", null);
            }
        },
        ["/health"] = new Route { ContentType = "text/plain", Handler = (query, body) => ("ready", null) },
        ["/teaminstructions/remotestate"] = new Route { ContentType = "text/plain", Handler = (query, body) => ("current", null) }
    };

    public static void Main()
    {
        using var listener = new TcpListener(IPAddress.Loopback, 0);
        listener.Start();
        using var peer = new TcpClient();
        peer.Connect((IPEndPoint)listener.LocalEndpoint);
        using var client = listener.AcceptTcpClient();
        listener.Stop();
        Clients.Add(client);
        Check(client, "/health", 0, 0);
        Check(client, "/activate", 0, 1);
        Check(client, "/activate", 1, 2);
        Check(client, "/activate", 2, 3);
        Check(client, "/health", 2, 3);
        var epoch = 3;
        foreach (var route in new[] {"/segment/set", "/teaminstructions/set", "/teaminstructions/remoteset"})
        {
            Routes.Add(route, Routes["/activate"]);
            Check(client, route, 0, ++epoch);
            Check(client, route, 1, ++epoch);
            Check(client, route, 2, ++epoch);
        }
        Check(client, "/teaminstructions/remotestate", 0, epoch);
        if (errors != 0) throw new InvalidOperationException($"Unexpected action count or lost settle window in {errors} checks");
        Console.WriteLine("PASS: baseline, successful reply, read-only route and failed response write");
    }

    static void Check(TcpClient client, string target, int failAt, int expected)
    {
        SseStreamer.Shape = "before-" + expected;
        var request = new HttpRequestReader.Request { Method = "POST", Target = target };
        using var output = new Output(failAt);
        var response = new HttpResponseWriter(output, false);
        string label = "";
        try
        {
            HandleRequest(client, request, response, ref label, null);
            if (failAt > 0) throw new InvalidOperationException("Expected a failed write");
        }
        catch (IOException) when (failAt > 0) { }
        Console.WriteLine($"target={target} failedWrite={failAt} calls={calls} epoch={SseStreamer.Epoch} baseline={SseStreamer.Baseline}");
        if (calls != expected || SseStreamer.Epoch != expected || (expected > 0 && SseStreamer.Baseline != "before-" + expected))
            errors++;
    }

    sealed class Output(int failAt) : MemoryStream
    {
        int writes;
        public override void Write(byte[] buffer, int offset, int count)
        {
            if (++writes == failAt) throw new IOException("Lost response");
            base.Write(buffer, offset, count);
        }
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $notices, $arm, $fixture, $routes, $owner, $handler, '}' -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
