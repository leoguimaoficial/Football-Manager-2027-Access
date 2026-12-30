$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/DropdownSession.cs')
$work = Join-Path $root ('artifacts/dropdown-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$start, [string]$stop) {
    $begin = $source.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $source.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $source.Substring($begin, $end - $begin)
}
$timing = Extract '    private const int FrameMs' '    private const int ReadRetries'
$wait = Extract '    private static bool WaitForPopupWithReshow()' '    // Dev probe:'
$prepare = Extract '    private static string PrepareRequestedChoice(' '    // Resolves a level path'
$resolve = Extract '    private static Level ResolveAndPop(' '    // --- Helpers ---'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/ActionScreen.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using System.Diagnostics;

static class MainThreadDispatcher
{
    public static int Calls;
    public static Action BeforeSlice;
    public static T Invoke<T>(Func<T> work, string caller = null)
    {
        Calls++;
        BeforeSlice?.Invoke();
        return work();
    }
}
static class ServerHandles
{
    public static string Current;
    public static string ValidateScreen(string expected) =>
        ActionScreen.Matches(expected, Current) ? null : "The screen changed before the action could run.";
}
static class Session
{
    private sealed class Adapter
    {
        public int Shows = 1, Scrolls, Reads;
        public bool Visible, Ready, Disabled;
        public bool IsDisabled() => Disabled;
        public bool IsPopupVisible() => Visible;
        public void ShowPopup() { Shows++; Visible = true; }
        public void HideEntireHierarchy() { }
        public bool TryReadChoiceDisabled(int index, out bool disabled)
        {
            Reads++;
            disabled = false;
            return Ready;
        }
        public void ScrollToChoice(int index) { Scrolls++; Ready = true; }
    }
    private sealed class Level
    {
        public Adapter Adapter;
        public int ParentIndex = -1;
        public List<string> Choices = new() { "One" };
    }
    private static List<Level> _levels;
    private static Level TopOrNull => _levels?.FirstOrDefault();
    private static string _ownerScreen;
    private static Func<string> _conditionGuard = null;
    private static void Log(string text) { }
    private static int failures;
    private static void Run(string name, bool visible, bool prepareChoice, Action interrupt, bool ok,
        int shows, int scrolls, int reads, int maxCalls)
    {
        _ownerScreen = ServerHandles.Current = "panel#binding:1";
        var adapter = new Adapter { Visible = visible };
        _levels = new() { new Level { Adapter = adapter } };
        MainThreadDispatcher.Calls = 0;
        MainThreadDispatcher.BeforeSlice = interrupt;
        var clock = Stopwatch.StartNew();
        bool result = prepareChoice ? PrepareRequestedChoice("", 0) == null : WaitForPopupWithReshow();
        var calls = MainThreadDispatcher.Calls;
        bool passed = result == ok && adapter.Shows == shows && adapter.Scrolls == scrolls &&
            adapter.Reads == reads && calls <= maxCalls;
        Console.WriteLine($"{name} passed={passed} result={result} shows={adapter.Shows} scrolls={adapter.Scrolls} reads={adapter.Reads} calls={calls} elapsedMs={clock.ElapsedMilliseconds}");
        if (!passed) failures++;
    }
    public static int Main()
    {
        Run("visible", true, false, null, true, 1, 0, 0, 1);
        Run("disabled-retry", false, false, () => TopOrNull.Adapter.Disabled = true, false, 1, 0, 0, 100);
        Run("disabled-choice", true, true, () => TopOrNull.Adapter.Disabled = true, false, 1, 0, 0, 1);
        Run("same-owner-retry", false, false, () => ServerHandles.Current = "panel#binding:1\u001fnames:1", true, 2, 0, 0, 100);
        Run("closed", false, false, () => _levels = null, false, 1, 0, 0, 1);
        Run("changed-panel", false, false, () => ServerHandles.Current = "panel#binding:2", false, 1, 0, 0, 1);
        Run("changed-after-wait", false, false, () =>
        {
            if (MainThreadDispatcher.Calls == 2) ServerHandles.Current = "panel#binding:2";
        }, false, 1, 0, 0, 100);
        Run("stale-visibility", false, false, () =>
        {
            if (MainThreadDispatcher.Calls != 2) return;
            TopOrNull.Adapter.Visible = true;
            ServerHandles.Current = "panel#binding:2";
        }, false, 1, 0, 0, 2);
        Run("closed-mid-wait", false, false, () =>
        {
            if (MainThreadDispatcher.Calls == 2) _levels = null;
        }, false, 1, 0, 0, 2);
        Run("scroll", true, true, null, true, 1, 1, 2, 2);
        Run("stale-choice", true, true, () => ServerHandles.Current = "panel#binding:2", false, 1, 0, 0, 1);
        Run("changed-during-scroll", true, true, () =>
        {
            if (MainThreadDispatcher.Calls == 2) ServerHandles.Current = "panel#binding:2";
        }, false, 1, 1, 1, 2);
        return failures == 0 ? 0 : 1;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $timing, $prepare, $resolve, $wait, '}' -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
