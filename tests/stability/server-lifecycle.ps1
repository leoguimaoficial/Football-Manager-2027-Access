$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$work = Join-Path $root ('artifacts/server-lifecycle-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    public static void Start()')
$end = $source.IndexOf('    private static void ServeClient(', $begin)
if ($begin -lt 0 -or $end -le $begin) { throw 'Cannot locate the listener lifecycle.' }
$methods = $source.Substring($begin, $end - $begin)
# Only the listener, acceptance and shutdown methods run. No game, routes,
# player session or fixed port. The trace callback holds the accept thread
# between accepting the connection and registering it with the server.
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>disable</Nullable>
    <DefineConstants>FM27_DEVELOPER_TOOLS</DefineConstants>
  </PropertyGroup>
</Project>
'@
$prefix = @'
using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Sockets;
using System.Threading;
using RequestTraceEntry = System.Object;

static class Log
{
    public static void Info(string message) => Console.WriteLine(message);
    public static void Error(string message) => throw new InvalidOperationException(message);
    public static void Warn(string message) => Console.Error.WriteLine(message);
}
static class ServerText
{
    public static void LogBackground(string message) => Console.Error.WriteLine(message);
}

static class Fixture
{
    private const int Port = 0;
    private static volatile TcpListener _listener;
    private static Thread _thread;
    private static volatile bool _running;
    private static readonly object ClientsGate = new();
    private static readonly HashSet<TcpClient> Clients = new();
    private static readonly ManualResetEventSlim Accepted = new();
    private static readonly ManualResetEventSlim Release = new();
    private static readonly ManualResetEventSlim Served = new();

    private static RequestTraceEntry BeginRequestTrace(int peerPort)
    {
        Accepted.Set();
        if (!Release.Wait(5000)) throw new TimeoutException("Trace barrier");
        return null;
    }
    private static void TraceRequest(RequestTraceEntry entry, string phase) { }
    private static void ServeClient(TcpClient client, RequestTraceEntry trace)
    {
        Served.Set();
        client.Close();
        lock (ClientsGate) Clients.Remove(client);
    }
    public static int Main()
    {
        return Check(false) && Check(true) ? 0 : 1;
    }
    private static bool Check(bool restart)
    {
        Accepted.Reset();
        Release.Reset();
        Served.Reset();
        using var peer = new TcpClient();
        try
        {
            Start();
            var accepting = _thread;
            peer.Connect((IPEndPoint)_listener.LocalEndpoint);
            if (!Accepted.Wait(3000)) throw new TimeoutException("Accept");
            Stop();
            if (restart) Start();
            Release.Set();
            if (!accepting.Join(3000)) throw new TimeoutException("Shutdown");
            bool worker = Served.Wait(250);
            bool closed = peer.Client.Poll(1000000, SelectMode.SelectRead) && peer.Available == 0;
            Console.WriteLine($"restart={restart} workerStartedAfterStop={worker} registered={Clients.Count} closed={closed}");
            if (worker || Clients.Count != 0 || !closed) return false;
            if (!restart) return true;
            using var next = new TcpClient();
            next.Connect((IPEndPoint)_listener.LocalEndpoint);
            return Served.Wait(3000);
        }
        finally
        {
            Release.Set();
            Stop();
            if (!_thread.Join(3000)) throw new TimeoutException("Final shutdown");
        }
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($prefix + [Environment]::NewLine + $methods + '}') -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
