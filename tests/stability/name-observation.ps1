$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/Features/PlayerNameRequests.cs')
$work = Join-Path $root ('artifacts/name-observation-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    internal static long NameObservation(')
$end = $source.IndexOf('    private static void OnName(', $begin)
if ($begin -lt 0 -or $end -le $begin) { throw 'Cannot locate the production observation.' }
$method = $source.Substring($begin, $end - $begin)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/ActionScreen.cs" />
    <Compile Include="../../FM27Access.Navigation/AggregateSignature.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using FM27Access.Navigation;
static class PlayerNameRequests
{
    private static readonly object Gate = new();
    private static int _received = 3;
    private static long _lastAnswerAt = 110;
    private static int failures;
    static void Check(string label, string previous, string current, long expected)
    {
        long actual = NameObservation(previous, current, 130);
        Console.WriteLine($"{label}: expected={expected} observed={actual}");
        if (actual != expected) failures++;
    }
    public static int Main()
    {
        var panel = "squad#binding:1";
        var first = AggregateSignature.Combine(new[] { panel, "names:2" });
        var next = AggregateSignature.Combine(new[] { panel, "names:3" });
        var filter = "filterpopup:row|open";
        Check("names-only", first, next, 110);
        Check("same-filter", first + "\u001f" + filter, next + "\u001f" + filter, 110);
        Check("same-navigator", first + "\u001fnavigator:open", next + "\u001fnavigator:open", 110);
        Check("changed-filter", first + "\u001f" + filter, next + "\u001ffilterpopup:different", 130);
        Check("new-panel", first, "squad#binding:2\u001fnames:3", 130);
        Check("old-revision", first, "squad#binding:1\u001fnames:1", 130);
        Check("unrelated-segment", first, "squad#binding:1\u001fnames:30", 130);
        Check("first-screen", null, next, 130);
        return failures;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $method, '}' -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
