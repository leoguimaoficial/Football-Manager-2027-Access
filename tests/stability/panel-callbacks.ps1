$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Patches/PanelManagerPatches.cs')
$work = Join-Path $root ('artifacts/panel-callbacks-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    public static void OnOpened(')
$stop = $source.IndexOf('            var panelID = panel.PanelID;', $start)
$catch = $source.IndexOf('        catch (Exception ex)', $stop)
$end = $source.IndexOf('internal static class NavigationEventBlocker', $catch)
if ($start -lt 0 -or $stop -le $start -or $catch -le $stop -or $end -le $catch) { throw 'Cannot locate observer' }
$methods = $source.Substring($start, $stop - $start)
$guard = $source.Substring($catch, $end - $catch)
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
static class Speech
{
    public static class Log
    {
        public static int Errors;
        public static void Error(string message) => Errors++;
        public static void Info(string message) { }
    }
}
static class Server
{
    public static class MatchTacticalPanelOwnership
    {
        public static int Ticks;
        public static void DrainPending() => Ticks++;
    }
    public static class NativeEditSessionRefresh
    {
        public static int Ticks;
        public static void DrainPending() => Ticks++;
    }
}
static class SI
{
    public static class Bindable
    {
        public sealed class Panel
        {
            public bool Broken, Detached;
            public int Reads;
            public object panel
            {
                get
                {
                    Reads++;
                    if (Broken) throw new InvalidOperationException("Stale panel");
                    return Detached ? null : this;
                }
            }
        }
    }
}
static class Observer
{
    private static readonly Queue<(SI.Bindable.Panel Panel, int Frame)> Pending = new();
    private const long SlowLoadMs = 250;
    private static int Announced;
    public static int Main()
    {
        var destroyed = new SI.Bindable.Panel { Broken = true };
        var detached = new SI.Bindable.Panel { Detached = true };
        var current = new SI.Bindable.Panel();
        OnOpened(destroyed);
        OnOpened(detached);
        OnOpened(current);
        DrainPending();
        if (Announced != 0 || Pending.Count != 3) throw new InvalidOperationException("Reentered native open");
        UnityEngine.Time.frameCount++;
        bool escaped = false;
        try { DrainPending(); }
        catch (InvalidOperationException) { escaped = true; }
        Console.WriteLine($"escaped={escaped} errors={Speech.Log.Errors} announced={Announced} pending={Pending.Count} tactical={Server.MatchTacticalPanelOwnership.Ticks} edit={Server.NativeEditSessionRefresh.Ticks}");
        return !escaped && Speech.Log.Errors == 1 && Announced == 1 && Pending.Count == 0 &&
            Server.MatchTacticalPanelOwnership.Ticks == 2 && Server.NativeEditSessionRefresh.Ticks == 2 &&
            current.Reads == 1 && detached.Reads == 1 && destroyed.Reads == 1 ? 0 : 1;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$methods,'            Announced++;','        }',$guard -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
