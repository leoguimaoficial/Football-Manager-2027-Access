$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/profile-walk-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
function Extract([string]$start,[string]$stop) {
    $pos = $source.IndexOf($start)
    if ($pos -lt 0) { throw "Missing $start" }
    $end = $source.IndexOf($stop,$pos)
    if ($end -lt 0) { throw "Missing $stop" }
    return $source.Substring($pos,$end-$pos)
}
$profile = Extract '    internal static void ActivateProfileFor(object panel)' '    public static void Start()'
$walk = Extract '            var built = new List<(object Panel, string Title, bool IsTitleBar' '            MoveMatchControllerToggleToPageEnd(built);'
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
    <Compile Include="../../FM27Access.Plugin/Server/MainThreadDispatcher.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using FM27Access.Navigation;
using FM27Access.Navigation.Profiles;
using FM27Access.Tests;
using FM27Access.Speech;
using System.Reflection;

sealed class Panel(string name) { public string name = name; }
static class InteractivePanels
{
    public record struct PanelView(Panel Panel, string Title, bool IsTitleBar, bool IsOverlay);
}
static class ScreenWalker
{
    public class RenderItem { }
}
static class HtmlRenderer
{
    public static string Mode;
    public static readonly ManualResetEventSlim TimedOut = new();
    public static int Walks;
    public static List<ScreenWalker.RenderItem> WalkPanel(Panel panel)
    {
        if (ProfileRegistry.GetActiveProfile()?.PanelName != panel.name)
            throw new InvalidOperationException("wrong walk profile");
        Walks++;
        if (Walks == 1 && Mode == "timeout" && !TimedOut.Wait(2000)) throw new InvalidOperationException("timeout barrier");
        if (Mode == "new-profile")
        {
            NavigationManager.OnPanelReady(new Panel("replacement"), "Replacement", false);
            throw new ApplicationException("walk failed");
        }
        if (Mode == "error" || (Mode == "late-error" && Walks == 2))
            throw new ApplicationException("walk failed");
        return new();
    }
}
static class AccessibilityServer
{
    // Profile
    static ScreenWalker.RenderItem FindPlayerSearchTable(Panel panel) => null;
    public static int Walk(List<InteractivePanels.PanelView> panels)
    {
        InteractivePanels.PanelView? deferredTitle = null;
        ScreenWalker.RenderItem playerSearch = null;
        // Walk
        return built.Count;
    }
}
static class Test
{
    static int failures;
    static void Run(string mode)
    {
        var panels = new List<InteractivePanels.PanelView> { new(new Panel("first"), "A", false, false),
            new(new Panel("second"), "B", false, false) };
        ProfileRegistry.ActivateForPanel("speech");
        HtmlRenderer.Mode = mode;
        HtmlRenderer.Walks = 0;
        HtmlRenderer.TimedOut.Reset();
        var queue = typeof(MainThreadDispatcher).GetField("_queue", BindingFlags.Static | BindingFlags.NonPublic).GetValue(null);
        var gate = typeof(MainThreadDispatcher).GetField("QueueGate", BindingFlags.Static | BindingFlags.NonPublic).GetValue(null);
        int Count() { lock (gate) return (int)queue.GetType().GetProperty("Count").GetValue(queue); }
        int result = 0;
        var worker = Task.Factory.StartNew(() =>
        {
            try { result = MainThreadDispatcher.Invoke(() => AccessibilityServer.Walk(panels), mode == "timeout" ? 120 : 3000); }
            catch (TimeoutException) when (mode == "timeout") { HtmlRenderer.TimedOut.Set(); }
            catch (ApplicationException) when (mode is "error" or "late-error" or "new-profile") { result = -1; }
        }, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default);
        if (!SpinWait.SpinUntil(() => Count() == 1, 2000)) throw new TimeoutException("enqueue");
        MainThreadDispatcher.Drain();
        worker.GetAwaiter().GetResult();
        var profile = ProfileRegistry.GetActiveProfile()?.PanelName;
        bool pass = profile == (mode == "new-profile" ? "replacement" : "speech") && Count() == 0
            && HtmlRenderer.Walks == (mode is "normal" or "late-error" ? 2 : 1)
            && result == (mode == "normal" ? 2 : mode == "timeout" ? 0 : -1);
        Console.WriteLine($"mode={mode} active={profile} walks={HtmlRenderer.Walks} queued={Count()} pass={pass}");
        if (!pass) failures++;
    }
    static int Main()
    {
        new TestHostSpec { GetPanelName = panel => ((Panel)panel).name, OnActivePanelChanged = ProfileRegistry.ActivateForPanel }.Apply();
        foreach (string name in new[] {"speech", "first", "second", "replacement"})
            ProfileRegistry.Register(new PanelProfile { PanelName = name });
        NavigationManager.OnPanelReady(new Panel("speech"), "Speech", false);
        MainThreadDispatcher.Drain();
        Run("normal");
        Run("error");
        Run("late-error");
        Run("timeout");
        Run("normal");
        Run("new-profile");
        return failures;
    }
}
'@
$program = $program.Replace('// Profile', $profile).Replace('// Walk', $walk)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
