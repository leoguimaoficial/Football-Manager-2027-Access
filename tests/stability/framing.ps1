param([int]$Seed = 2714, [ValidateRange(1, 50000)][int]$Count = 10000)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/framing-' + [guid]::NewGuid().ToString('N'))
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
    <Compile Include="../../FM27Access.Plugin/Server/HttpRequestReader.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Text;
using FM27Access.Plugin.Server;

var seed = int.Parse(args[0]);
var count = int.Parse(args[1]);
var random = new Random(seed);
var clock = Stopwatch.StartNew();
var passed = 0;
var rejected = 0;
var samples = new[] { "João", "日本語", "⚽", "Équipe", "Água", "" };
for (int i = 0; i < count; i++)
{
    var text = samples[random.Next(samples.Length)] + new string('x', random.Next(1024));
    var length = Encoding.UTF8.GetByteCount(text);
    var mode = random.Next(5);
    var target = mode == 1 ? "/health\u0001" : "/health";
    var marker = mode == 2 ? "\u000b" : " ";
    var declared = mode == 3 ? length + 1 : length;
    var frame = $"POST {target} HTTP/1.1\r\nX-Note:{marker}test\r\nContent-Length: {declared}\r\n\r\n{text}";
    if (mode == 4) frame += "GET /health HTTP/1.1\r\n\r\n";
    using var stream = new Fragmented(Encoding.UTF8.GetBytes(frame), random.Next(1, 4097));
    var reader = new HttpRequestReader.ConnectionReader(stream);
    try
    {
        var first = reader.Read();
        if (mode is 1 or 2 or 3 || first?.Body != text || first.Target != "/health")
            throw new InvalidOperationException($"Unexpected first frame at {i}");
        if (mode == 4 && reader.Read()?.Target != "/health")
            throw new InvalidOperationException($"Lost following frame at {i}");
        if (reader.Read() != null) throw new InvalidOperationException($"Surplus frame at {i}");
        passed++;
    }
    catch (HttpRequestReader.ProtocolException error) when (mode is 1 or 2 or 3 && error.Status == 400)
    {
        rejected++;
    }
    if (clock.Elapsed.TotalSeconds > 30) throw new TimeoutException();
}
Console.WriteLine($"seed={seed} frames={count} valid={passed} rejected={rejected} elapsedMs={clock.ElapsedMilliseconds}");

sealed class Fragmented(byte[] data, int size) : MemoryStream(data)
{
    public override int Read(byte[] buffer, int offset, int count) => base.Read(buffer, offset, Math.Min(count, size));
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Seed $Count
exit $LASTEXITCODE
