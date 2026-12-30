$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/InteractivePanels.cs')
$stream = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/panel-recovery-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    private const int MaxConsecutiveFailures')
$stop = $source.IndexOf('    // The shared live enumeration', $begin)
$start = $stream.IndexOf('                long recovery = InteractivePanels.RecoveryRevision;')
$end = $stream.IndexOf('                if (servable)', $start)
if ($begin -lt 0 -or $stop -le $begin -or $start -lt 0 -or $end -le $start) { throw 'Missing production methods' }
$methods = $source.Substring($begin, $stop - $begin)
$decision = $stream.Substring($start, $end - $start)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$program = @'
static class Log
{
    public static void Info(string message) { }
    public static void Warn(string message) { }
    public static void Fatal(string message) { }
}
static class Degrade { public static void Note(string message) { } }
static class ServerText { public static void LogBackground(string message) { } }
static class AccessibilityMod
{
    internal static int Kills;
    public static void Kill() => Kills++;
}
static class InteractivePanels
{
    internal record PanelView;
    internal static bool FailRead;
    private static List<PanelView> SelectLive() => FailRead
        ? throw new InvalidOperationException("Native panel unavailable") : new List<PanelView> { new() };
'@
$client = @'
}
static class Program
{
    private static int failures;
    private static void Check(string name, bool passed)
    {
        Console.WriteLine($"{name} pass={passed}");
        if (!passed) failures++;
    }
    private static bool Refresh(ref long seenRecovery)
    {
        string lastToken = "Squad";
'@
$cases = @'
        return lastToken == null;
    }

    private static void FailRender()
    {
        InteractivePanels.FailRead = true;
        try { InteractivePanels.Current(); failures++; }
        catch (InvalidOperationException) { }
    }

    private static int Main()
    {
        long first = 0, second = 0;
        FailRender();
        Check("watch failure stays closed", InteractivePanels.CurrentOrNull() == null && !Refresh(ref first));
        InteractivePanels.FailRead = false;
        Check("first good watch reopens both clients", InteractivePanels.CurrentOrNull()?.Count == 1
            && Refresh(ref first) && Refresh(ref second));
        Check("watch and render do not duplicate recovery", InteractivePanels.Current().Count == 1
            && !Refresh(ref first) && !Refresh(ref second));
        FailRender();
        InteractivePanels.FailRead = false;
        InteractivePanels.Current();
        bool a = Refresh(ref first), b = Refresh(ref second);
        Check("both clients recover on render", a && b);
        Check("no duplicate notifications", !Refresh(ref first) && !Refresh(ref second));
        for (int i = 0; i < 5; i++)
        {
            FailRender();
            InteractivePanels.FailRead = false;
            InteractivePanels.CurrentOrNull();
        }
        Check("five failed renders still halt despite successful watches", AccessibilityMod.Kills == 1);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$methods,$client,$decision,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
