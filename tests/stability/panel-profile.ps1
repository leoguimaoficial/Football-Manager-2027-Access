$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/panel-profile-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$patch = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Patches/PanelManagerPatches.cs')
$server = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$start = $patch.IndexOf('    public static void Postfix(SI.Bindable.Panel panel)', $patch.IndexOf('public static class PanelClosedPatch'))
$begin = $server.IndexOf('    internal static void ActivateProfileFor(object panel)')
$end = $server.IndexOf('    public static void Start()', $begin)
if ($start -lt 0 -or $begin -lt 0 -or $end -le $begin) { throw 'Cannot locate panel lifecycle methods' }
$close = $patch.Substring($start)
$activate = $server.Substring($begin, $end - $begin)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>annotations</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../../FM27Access.Navigation/FM27Access.Navigation.csproj" />
    <Compile Include="../../FM27Access.Tests/TestHostSpec.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using FM27Access.Navigation.Profiles;
using FM27Access.Tests;
using Speech = FM27Access.Speech;

namespace SI.Bindable
{
    sealed class Panel(string name)
    {
        public (string name, int ID) PanelID => (name, 1);
        public IntPtr Pointer => IntPtr.Zero;
    }
}
static class AccessibilityMod { public static bool IsAlive => true; }
static class PatchTiming { public static void Run(string _, Action work) => work(); }
static class ContinueStatePatch { public static bool IsProcessing; }
static class NavigationSpeechMute
{
    public static T Run<T>(Func<T> action) => action();
    public static T PanelEntry<T>(Func<string> title, Func<T> action) => action();
}
static class Server
{
    public static class ArrivalReport { public static bool QuietWindowActive => false; }
    public static class ServerText { public static string GetAnnouncementTitle(object panel) => ""; }
    public static class AccessibilityServer
    {
'@
$test = @'
    }
}
static class Program
{
    static void Check(string expected)
    {
        var current = ProfileRegistry.GetActiveProfile()?.PanelName;
        Console.WriteLine($"Expected={expected ?? "none"} actual={current ?? "none"}");
        if (current != expected) throw new InvalidOperationException("Wrong active profile");
    }
    public static void Main()
    {
        new TestHostSpec {
            GetPanelName = p => ((SI.Bindable.Panel)p).PanelID.name,
            OnActivePanelChanged = ProfileRegistry.ActivateForPanel
        }.Apply();
        foreach (string panel in new[] { "home", "dialog" })
            ProfileRegistry.Register(new PanelProfile { PanelName = panel });
        foreach (bool processing in new[] { false, true })
        {
            ContinueStatePatch.IsProcessing = processing;
            foreach (var name in new[] { "home", "unknown", "" })
            {
                var home = new SI.Bindable.Panel(name);
                var dialog = new SI.Bindable.Panel("dialog");
                ProfileRegistry.ActivateForPanel(name);
                NavigationManager.OnPanelReady(home, "Home", false);
                ProfileRegistry.ActivateForPanel("dialog");
                NavigationManager.OnPanelReady(dialog, "Dialog", false);
                PanelClosedPatch.Postfix(new SI.Bindable.Panel("unrelated"));
                Check("dialog");
                PanelClosedPatch.Postfix(dialog);
                Check(name == "home" ? "home" : null);
                PanelClosedPatch.Postfix(home);
                Check(null);
            }
        }
        Console.WriteLine("PASS: normal and quiet close, unknown, empty and restored profiles");
    }
}
static class PanelClosedPatch
{
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $activate, $test, $close -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
