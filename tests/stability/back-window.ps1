$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Patches/PanelManagerPatches.cs')
$work = Join-Path $root ('artifacts/back-window-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('public static class PanelHistoryBackPatch')
$end = $source.IndexOf('[HarmonyPatch(typeof(PanelManager), "PanelClosed")]', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Cannot locate history patch' }
$patch = $source.Substring($start, $end - $start)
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
static class AccessibilityMod { public static bool IsAlive = true; }
static class UnityEngine { public static class Time { public static int frameCount; } }
sealed class HarmonyPrefix : Attribute { }
static class Speech
{
    public static class Log
    {
        public static void Error(string message) => throw new InvalidOperationException(message);
        public static void Info(string message) { }
    }
}
static class Test
{
    static int failures;
    static void Check(int frame, bool expected, string name)
    {
        UnityEngine.Time.frameCount = frame;
        bool actual = PanelHistoryBackPatch.Prefix();
        Console.WriteLine($"{name} frame={frame} expected={expected} actual={actual}");
        if (actual != expected) failures++;
    }
    public static int Main()
    {
        Check(10, false, "ordinary");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        Check(10, true, "direct");
        Check(10, false, "consumed");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        Check(12, true, "deferred");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        Check(20, false, "expired");
        Check(21, false, "ordinary after expiry");
        PanelHistoryBackPatch.AllowBackThroughNextFrame();
        Check(23, true, "button delay");
        Check(24, true, "last frame");
        Check(25, false, "expired button");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        PanelHistoryBackPatch.AllowBackThroughNextFrame();
        Check(30, false, "unconsumed button");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        Check(33, true, "last explicit frame");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        Check(34, true, "new action");
        PanelHistoryBackPatch.AllowNextBackEvent = true;
        PanelHistoryBackPatch.AllowNextBackEvent = false;
        Check(35, false, "cleared");
        Check(0, false, "frame reset");
        AccessibilityMod.IsAlive = false;
        Check(31, true, "inactive");
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$patch -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
