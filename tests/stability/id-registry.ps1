param([ValidateRange(3, 30)][int]$Samples = 7)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/ids-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$baseline = git -C $root show 573003e:FM27Access.Navigation/IdRegistry.cs
if ($LASTEXITCODE) { throw 'Original registry unavailable.' }
$baseline = $baseline -replace '^namespace FM27Access.Navigation;', 'namespace Original;'
Set-Content -LiteralPath (Join-Path $work 'Original.cs') -Value $baseline -Encoding utf8
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/IdRegistry.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Globalization;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
var count = int.Parse(args[0]);
var original = new Original.IdRegistry();
var candidate = new FM27Access.Navigation.IdRegistry();

void Measure(string name, string[] keys)
{
    var expected = keys.Select(original.Allocate).ToArray();
    var actual = keys.Select(candidate.Allocate).ToArray();
    if (!actual.SequenceEqual(expected) || expected.Distinct().Count() != keys.Length)
        throw new InvalidOperationException("Different id sequence for " + name);

    (double ms, long bytes) Sample(bool source)
    {
        if (source) original.Clear();
        else candidate.Clear();
        var before = GC.GetAllocatedBytesForCurrentThread();
        long start = Stopwatch.GetTimestamp();
        for (int i = 0; i < keys.Length; i++)
        {
            var id = source ? original.Allocate(keys[i]) : candidate.Allocate(keys[i]);
            if (id != expected[i]) throw new InvalidOperationException("Unstable id");
        }
        return (Stopwatch.GetElapsedTime(start).TotalMilliseconds, GC.GetAllocatedBytesForCurrentThread() - before);
    }
    var coldOriginal = Sample(true);
    var coldCandidate = Sample(false);
    Console.WriteLine($"{name} firstAfterClearMs={coldOriginal.ms:F3}/{coldCandidate.ms:F3}");
    for (int i = 0; i < 5; i++) { Sample(true); Sample(false); }
    var results = new List<(bool baseline, double ms, long bytes)>();
    for (int i = 0; i < count; i++)
    {
        foreach (bool baseline in new[] { i % 2 == 0, i % 2 != 0 })
        {
            var sample = Sample(baseline);
            results.Add((baseline, sample.ms, sample.bytes));
        }
    }
    foreach (var group in results.GroupBy(r => r.baseline))
    {
        var times = group.Select(r => r.ms).Order().ToArray();
        Console.WriteLine($"{name} ids={keys.Length} baseline={group.Key} samples={count} minMs={times[0]:F3} medianMs={times[count/2]:F3} maxMs={times[^1]:F3} bytes={group.Select(r=>r.bytes).Order().ElementAt(count/2)}");
    }
    original.Clear();
    candidate.Clear();
}

Console.WriteLine($"runtime={Environment.Version} logicalProcessors={Environment.ProcessorCount}");
Measure("distinct", Enumerable.Range(0, 10000).Select(i => $"/List:0/Row:{i}/Text:0").ToArray());
Measure("mixed", Enumerable.Range(0, 10000).Select(i => $"/List:0/Row:{i%2000}/Text:0").ToArray());
foreach (int n in new[] {20, 250, 1000, 2000})
    Measure("repeated", Enumerable.Repeat("/List:0/Row:0/Text:0", n).ToArray());
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Samples
exit $LASTEXITCODE
