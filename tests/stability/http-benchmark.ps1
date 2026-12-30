param([ValidateRange(5, 31)][int]$Samples = 15)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/http-reader-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$source = git -C $root show 08d6722:FM27Access.Plugin/Server/HttpRequestReader.cs
if ($LASTEXITCODE) { throw 'Baseline HTTP reader unavailable.' }
$source = $source -replace '^namespace FM27Access.Plugin.Server;', 'namespace Original;'
Set-Content -LiteralPath (Join-Path $work 'Original.cs') -Value $source -Encoding utf8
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
using System.Globalization;
using System.Text;
using FM27Access.Plugin.Server;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
int samples = int.Parse(args[0]);
Console.WriteLine($"runtime={Environment.Version} samples={samples}");
foreach (int size in new[] {128, 512, 4096, 65536})
{
    const string text = "João ⚽ 日本語";
    string prefix = $"POST /echo HTTP/1.1\r\nHost: localhost\r\nContent-Length: {Encoding.UTF8.GetByteCount(text)}\r\nX-Marker: ";
    string header = prefix + new string('a', size - prefix.Length - 4) + "\r\n\r\n";
    int iterations = Math.Clamp(2000000 / size, 20, 5000);
    byte[] input = Encoding.UTF8.GetBytes(string.Concat(Enumerable.Repeat(header + text, iterations)));
    var before = new Original.HttpRequestReader.ConnectionReader(new MemoryStream(input));
    var after = new HttpRequestReader.ConnectionReader(new MemoryStream(input));
    var expected = before.Read()!;
    var actual = after.Read()!;
    if (expected.Method != actual.Method || expected.Target != actual.Target || expected.Body != actual.Body ||
        expected.Persistent != actual.Persistent || !expected.Lines.SequenceEqual(actual.Lines))
        throw new InvalidDataException("Changed frame");
    (double time, long bytes) Run(bool original)
    {
        using var stream = new MemoryStream(input);
        var oldReader = new Original.HttpRequestReader.ConnectionReader(stream);
        var newReader = new HttpRequestReader.ConnectionReader(stream);
        long startBytes = GC.GetAllocatedBytesForCurrentThread();
        long start = Stopwatch.GetTimestamp();
        for (int i = 0; i < iterations; i++)
        {
            var body = original ? oldReader.Read()?.Body : newReader.Read()?.Body;
            if (body != text) throw new InvalidDataException("Bad body");
        }
        double time = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
        long bytes = GC.GetAllocatedBytesForCurrentThread() - startBytes;
        if (stream.Position != input.Length) throw new InvalidDataException("Unconsumed request");
        return (time, bytes);
    }
    for (int i = 0; i < 3; i++) { Run(true); Run(false); }
    var results = new List<(bool original, double time, long bytes)>();
    for (int i = 0; i < samples; i++)
    {
        foreach (bool original in new[] { i % 2 == 0, i % 2 != 0 })
        {
            var result = Run(original);
            results.Add((original, result.time, result.bytes));
        }
    }
    foreach (var group in results.GroupBy(x => x.original))
    {
        var times = group.Select(x => x.time).Order().ToArray();
        long bytes = group.Select(x => x.bytes).Order().ElementAt(samples/2);
        Console.WriteLine($"header={size} baseline={group.Key} iterations={iterations} minMs={times[0]:F3} medianMs={times[samples/2]:F3} maxMs={times[^1]:F3} bytes={bytes}");
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Samples
exit $LASTEXITCODE
