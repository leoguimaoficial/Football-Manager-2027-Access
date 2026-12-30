param([ValidateRange(5, 31)][int]$Samples = 15)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/snapshot-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$source = git -C $root show 573003e:FM27Access.Navigation/LiveSnapshot.cs
if ($LASTEXITCODE) { throw 'Original snapshot unavailable.' }
$source = $source -replace '^namespace FM27Access.Navigation;', 'using FM27Access.Navigation; namespace Original;'
Set-Content -LiteralPath (Join-Path $work 'Original.cs') -Value $source -Encoding utf8
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/LiveSnapshot.cs" />
    <Compile Include="../../FM27Access.Navigation/IAccessibleElement.cs" />
    <Compile Include="../../FM27Access.Navigation/ValueDiff.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Diagnostics;
using System.Globalization;
using FM27Access.Navigation;
using Entry = System.Collections.Generic.KeyValuePair<string,FM27Access.Navigation.IAccessibleElement>;

CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;
int samples = int.Parse(args[0]);
Console.WriteLine($"runtime={Environment.Version} cpus={Environment.ProcessorCount} samples={samples}");

void Measure(int count, bool stream, int failures)
{
    var dictionary = Enumerable.Range(0,count).ToDictionary(i => $"row-{i}",
        i => (IAccessibleElement)new Source($"Player {i}", failures > 0 && i % failures == 0));
    IEnumerable<Entry> input = stream ? dictionary.Select(x => x) : dictionary;
    var previous = dictionary.ToDictionary(x => x.Key, x => x.Key == "row-0" ? "old" : x.Value.GetState());
    string Read(IAccessibleElement element) => element.GetLabel();
    var expected = Original.LiveSnapshot.Build(input, Read, out var oldFailures);
    var actual = LiveSnapshot.Build(input, Read, out var newFailures);
    if (!expected.SequenceEqual(actual) || !(oldFailures ?? new()).Select(f => f.Key)
        .SequenceEqual((newFailures ?? new()).Select(f => f.Key)))
        throw new Exception("Snapshot or failure mismatch");
    var changes = ValueDiff.Changed(previous, expected);
    int iterations = Math.Clamp(100000 / Math.Max(count, 1), 20, 2000);
    if (failures > 0) iterations = 20;
    (double ms, long bytes) Run(bool baseline)
    {
        long startBytes = GC.GetAllocatedBytesForCurrentThread();
        var start = Stopwatch.GetTimestamp();
        for (int i = 0; i < iterations; i++)
        {
            var next = baseline ? Original.LiveSnapshot.Build(input, Read, out _) : LiveSnapshot.Build(input, Read, out _);
            if (next.Count != expected.Count || ValueDiff.Changed(previous, next).Count != changes.Count)
                throw new Exception("Invalid result");
        }
        return (Stopwatch.GetElapsedTime(start).TotalMilliseconds, GC.GetAllocatedBytesForCurrentThread() - startBytes);
    }
    for (int i = 0; i < 4; i++) { Run(true); Run(false); }
    var results = new List<(bool baseline, double ms, long bytes)>();
    for (int i = 0; i < samples; i++)
    {
        foreach (bool baseline in new[] { i % 2 == 0, i % 2 != 0 })
        {
            var result = Run(baseline);
            results.Add((baseline, result.ms, result.bytes));
        }
    }
    foreach (var group in results.GroupBy(r => r.baseline))
    {
        var times = group.Select(r => r.ms).Order().ToArray();
        var bytes = group.Select(r => r.bytes).Order().ElementAt(samples/2);
        Console.WriteLine($"count={count} stream={stream} failures={oldFailures?.Count ?? 0} baseline={group.Key} iterations={iterations} min={times[0]:F3} median={times[samples/2]:F3} max={times[^1]:F3} bytes={bytes}");
    }
}
foreach (int size in new[] { 0, 8, 32, 200, 1000, 5000 }) Measure(size, false, 0);
Measure(200, true, 0);
Measure(200, false, 25);
Measure(200, false, 1);

sealed class Source(string value, bool fails) : IAccessibleElement
{
    public string Role => "text";
    public bool CanActivate => false;
    public bool HasContextMenu => false;
    public string GetLabel() => fails ? throw new InvalidOperationException("Detached") : value;
    public string GetState() => value;
    public string GetAnnouncement() => value;
    public string GetPrimaryLabel() => value;
    public string GetDescription() => "";
    public void Activate() => throw new NotSupportedException();
    public bool IsVisible() => true;
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Samples
exit $LASTEXITCODE
