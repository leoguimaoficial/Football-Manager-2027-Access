param([ValidateRange(5, 31)][int]$Samples = 15)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/value-frames-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
foreach ($name in 'ValueDiff','JsonMap') {
    $source = git -C $root show "573003e:FM27Access.Navigation/$name.cs"
    if ($LASTEXITCODE) { throw "Original $name unavailable." }
    $source = $source -replace '^namespace FM27Access.Navigation;', 'namespace Original;'
    Set-Content -LiteralPath (Join-Path $work "Original$name.cs") -Value $source -Encoding utf8
}
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/ValueDiff.cs" />
    <Compile Include="../../FM27Access.Navigation/JsonMap.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Globalization;
using System.Text;
using System.Text.Json;
using FM27Access.Navigation;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
int samples = int.Parse(args[0]);
Console.WriteLine($"runtime={Environment.Version} cpus={Environment.ProcessorCount} samples={samples}");
foreach (int count in new[] { 50, 200, 1000 })
{
    foreach (int changes in new[] { 0, 1, count / 10, count })
    {
        var previous = Enumerable.Range(0,count).ToDictionary(i => $"e{i:x8}", i => $"João {i}, 6.5");
        var current = new Dictionary<string,string>(previous);
        for (int i = 0; i < changes; i++)
            current[$"e{i:x8}"] = i % 3 == 0 ? $"日本語 {i} \t \"B\" ⚽" : $"João {i}, 7.2";
        byte[] Frame(bool baseline)
        {
            var diff = baseline ? Original.ValueDiff.Changed(previous, current) : ValueDiff.Changed(previous, current);
            if (diff.Count == 0) return Array.Empty<byte>();
            diff["__fm_value_at"] = "123456789";
            string json = baseline ? Original.JsonMap.Encode(diff) : JsonMap.Encode(diff);
            return Encoding.UTF8.GetBytes($"event: values\ndata: {json.Replace("\r", "").Replace("\n", " ")}\n\n");
        }
        var expected = Frame(true);
        if (!expected.SequenceEqual(Frame(false))) throw new Exception("Frame mismatch");
        if (changes > 0)
        {
            string frame = Encoding.UTF8.GetString(expected);
            if (!frame.StartsWith("event: values\ndata: ") || !frame.EndsWith("\n\n")) throw new Exception("Framing");
            using var parsed = JsonDocument.Parse(frame[20..^2]);
            var data = parsed.RootElement;
            if (data.EnumerateObject().Count() != changes + 1 || data.GetProperty("__fm_value_at").GetString() != "123456789")
                throw new Exception("Wrong count");
            for (int i=0; i<changes; i++)
            {
                string id = $"e{i:x8}";
                if (data.GetProperty(id).GetString() != current[id]) throw new Exception("Wrong value");
            }
        }
        int iterations = 100000 / count;
        (double time, long bytes) Run(bool baseline)
        {
            long before = GC.GetAllocatedBytesForCurrentThread();
            long start = Stopwatch.GetTimestamp();
            int observed = 0;
            for (int i = 0; i < iterations; i++) observed += Frame(baseline).Length;
            var elapsed = Stopwatch.GetElapsedTime(start).TotalMilliseconds;
            long allocated = GC.GetAllocatedBytesForCurrentThread() - before;
            if (observed != expected.Length * iterations) throw new Exception("Lost bytes");
            return (elapsed, allocated);
        }
        for (int i=0; i<4; i++) { Run(true); Run(false); }
        var results = new List<(bool baseline, double time, long bytes)>();
        for (int i=0; i<samples; i++)
        {
            foreach (bool baseline in new[] { i % 2 == 0, i % 2 != 0 })
            {
                var result = Run(baseline);
                results.Add((baseline, result.time, result.bytes));
            }
        }
        foreach (var group in results.GroupBy(r => r.baseline))
        {
            var times = group.Select(r => r.time).Order().ToArray();
            long bytes = group.Select(r => r.bytes).Order().ElementAt(samples/2);
            Console.WriteLine($"rows={count} changes={changes} payload={expected.Length} baseline={group.Key} iterations={iterations} minMs={times[0]:F3} medianMs={times[samples/2]:F3} maxMs={times[^1]:F3} bytes={bytes}");
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Samples
exit $LASTEXITCODE
