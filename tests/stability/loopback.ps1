param([int]$Seed = 2723, [ValidateRange(1, 100)][int]$Rounds = 8)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$work = Join-Path $root ('artifacts/loopback-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    public static void Start()')
$end = $source.IndexOf('    // Returns true if the connection has been handed off', $begin)
if ($begin -lt 0 -or $end -le $begin) { throw 'Cannot locate the production listener and worker.' }
$methods = $source.Substring($begin, $end - $begin)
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
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Text;
using FM27Access.Plugin.Server;
using RequestTraceEntry = System.Object;

static class Log
{
    public static void Info(string message) { }
    public static void Error(string message) => throw new InvalidOperationException(message);
    public static void Warn(string message) => Console.Error.WriteLine(message);
}
static class ServerText
{
    public static string LastMessage;
    public static void LogBackground(string message)
    {
        LastMessage = message;
        Console.WriteLine(message);
    }
}

// The actual production worker runs only on an ephemeral loopback port.
// Its entire route table is replaced by a counter and a UTF-8 echo.
static class Fixture
{
    private const int Port = 0;
    private static volatile TcpListener _listener;
    private static Thread _thread;
    private static volatile bool _running;
    private static readonly object ClientsGate = new();
    private static readonly HashSet<TcpClient> Clients = new();
    private static readonly HashSet<string> Received = new();
    private static int duplicates;
    private static RequestTraceEntry BeginRequestTrace(int peerPort) => null;
    private static void TraceRequest(RequestTraceEntry entry, string phase, string route = null, string errorType = null) { }
    private static int Registered() { lock (ClientsGate) return Clients.Count; }
    private static bool HandleRequest(TcpClient client, HttpRequestReader.Request request,
        HttpResponseWriter response, ref string label, RequestTraceEntry trace)
    {
        lock (Received)
        {
            if (!Received.Add(request.Body)) duplicates++;
        }
        response.Write("text/plain", request.Body);
        return false;
    }

    static TcpClient Connect()
    {
        var client = new TcpClient { ReceiveTimeout = 5000, SendTimeout = 5000, NoDelay = true };
        client.Connect((IPEndPoint)_listener.LocalEndpoint);
        return client;
    }

    static string Frame(string body) =>
        $"POST /echo HTTP/1.1\r\nHost: localhost\r\nContent-Length: {Encoding.UTF8.GetByteCount(body)}\r\n\r\n{body}";

    static void ReadReply(Stream stream, int status, string body, bool close)
    {
        var header = new StringBuilder();
        while (!header.ToString().EndsWith("\r\n\r\n", StringComparison.Ordinal))
        {
            var c = stream.ReadByte();
            if (c < 0 || header.Length > 4096) throw new InvalidDataException("Incomplete response headers");
            header.Append((char)c);
        }
        var lines = header.ToString().Split("\r\n");
        var length = int.Parse(lines.Single(line => line.StartsWith("Content-Length: ")).Split(' ')[1]);
        var bytes = new byte[length];
        stream.ReadExactly(bytes);
        if (!lines[0].StartsWith($"HTTP/1.1 {status} ") ||
            !lines.Contains("Connection: " + (close ? "close" : "keep-alive")) ||
            (body != null && Encoding.UTF8.GetString(bytes) != body))
            throw new InvalidDataException("Response did not match the request");
    }

    static void Batch(int seed, int round)
    {
        using var peer = Connect();
        var stream = peer.GetStream();
        var random = new Random(seed + round);
        var bodies = Enumerable.Range(0, 256).Select(i => $"{round}/{i}/João ⚽ 日本語").ToArray();
        var bytes = Encoding.UTF8.GetBytes(string.Concat(bodies.Select(Frame)));
        for (int sent = 0; sent < bytes.Length;)
        {
            int count = Math.Min(bytes.Length - sent, random.Next(1, 2049));
            stream.Write(bytes, sent, count);
            sent += count;
        }
        for (int index = 0; index < bodies.Length; index++)
            ReadReply(stream, 200, bodies[index], index == 255);
        if (stream.ReadByte() != -1) throw new InvalidDataException("Expected connection limit");
    }

    static void Partial(string fragment)
    {
        using var peer = Connect();
        var stream = peer.GetStream();
        stream.Write(Encoding.UTF8.GetBytes(fragment));
        peer.Client.Shutdown(SocketShutdown.Send);
        ReadReply(stream, 400, null, true);
        if (stream.ReadByte() != -1) throw new InvalidDataException("Expected end after refusal");
    }

    static void WaitForClients(int count)
    {
        if (!SpinWait.SpinUntil(() => Registered() == count, 3000))
            throw new TimeoutException($"Expected {count} clients, saw {Registered()}");
    }

    public static void Main(string[] args)
    {
        int seed = int.Parse(args[0]), rounds = int.Parse(args[1]);
        using var process = Process.GetCurrentProcess();
        var clock = Stopwatch.StartNew();
        Start();
        try
        {
            Partial("POST /echo HTTP/1.1\r\nHost: localhost\r\n");
            Partial(Frame("incomplete")[..^1]);
            WaitForClients(0);
            if (Received.Count != 0) throw new InvalidOperationException("Partial command reached handler");
            using (var idle = Connect())
            {
                WaitForClients(1);
                if (idle.GetStream().ReadByte() != -1) throw new InvalidDataException("Idle socket not closed");
                WaitForClients(0);
                if (ServerText.LastMessage?.StartsWith("Idle connection closed") != true)
                    throw new InvalidOperationException("Idle timeout misclassified");
            }
            using (var slow = Connect())
            {
                var stream = slow.GetStream();
                stream.Write(Encoding.UTF8.GetBytes(Frame("stalled")[..^1]));
                WaitForClients(1);
                Batch(seed, 0);
                if (stream.ReadByte() != -1) throw new InvalidDataException("Stalled read not closed");
                WaitForClients(0);
                if (ServerText.LastMessage?.StartsWith("Request failed") != true)
                    throw new InvalidOperationException("Partial request misclassified");
            }
            for (int i = 1; i < rounds; i++)
            {
                Batch(seed, i);
                WaitForClients(0);
                if (clock.Elapsed.TotalSeconds > 60) throw new TimeoutException("Batch budget");
            }
            using var pending = Connect();
            pending.GetStream().Write(Encoding.UTF8.GetBytes(Frame("pending")[..^1]));
            WaitForClients(1);
            Stop();
            try
            {
                if (pending.GetStream().ReadByte() != -1) throw new IOException("Pending socket survived Stop");
            }
            catch (IOException ex) when (ex.InnerException is SocketException { SocketErrorCode: SocketError.ConnectionReset })
            {
                // Closing a socket with unread bytes can send a reset instead
                // of EOF. Only this deliberately interrupted request allows it.
                Console.WriteLine("Stop reset the incomplete connection.");
            }
            if (!_thread.Join(3000)) throw new TimeoutException("Listener still running");
            Start();
            Batch(seed, rounds);
            WaitForClients(0);
            if (duplicates != 0 || Received.Count != (rounds + 1) * 256)
                throw new InvalidOperationException($"Unexpected dispatches {Received.Count}, duplicates {duplicates}");
            process.Refresh();
            Console.WriteLine($"seed={seed} batches={rounds + 1} unique={Received.Count} duplicates={duplicates} clients={Registered()} elapsedMs={clock.ElapsedMilliseconds} handles={process.HandleCount}");
        }
        finally
        {
            Stop();
            if (!_thread.Join(3000)) throw new TimeoutException("Listener still running");
        }
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program + [Environment]::NewLine + $methods + '}') -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Seed $Rounds
exit $LASTEXITCODE
