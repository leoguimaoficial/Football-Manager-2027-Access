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
$prepare = Extract '    private static string ChoiceAvailabilityError(' '    // Resolves a level path'
$adapter = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Adapters/DropdownAdapter.cs')
$start = $adapter.IndexOf('    internal bool TryReadChoiceDisabled(')
$end = $adapter.IndexOf('    public void ShowDropdownDirect()', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing live choice check' }
$choice = $adapter.Substring($start, $end - $start)
$resolve = Extract '    private static Level ResolveAndPop(' '    // --- Helpers ---'
$expand = Extract '    public static string Expand(' '    public static string Collapse('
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
        public Action OnHide;
        public Action OnOpen, OnRead;
        public int Opens;
        private Adapter child;
        public Adapter BackingElement => this;
        public IntPtr Pointer = new IntPtr(1);
        public IntPtr TriggerChildOpen(int index)
        {
            Opens++;
            child = new Adapter { Pointer = new IntPtr(2) };
            OnOpen?.Invoke();
            return child.Pointer;
        }
        public Adapter GetVisibleChildAdapter(int index)
        {
            OnRead?.Invoke();
            return Caption == "Another" ? new Adapter { Pointer = new IntPtr(3) } : child;
        }
        public string Caption = "One";
        public void HideEntireHierarchy() => OnHide?.Invoke();
        private enum RowRead { Ok, NotReady }
        private Adapter GetDropdown() => this;
        private static Adapter FindRealizedRow(Adapter dropdown, int index) => dropdown;
        private static bool AnyDisabledInSubtree(Adapter row) => row.Disabled;
        private static RowRead TryReadRowLabel(Adapter row, out string label)
        {
            row.Reads++;
            label = row.Caption;
            return row.Ready ? RowRead.Ok : RowRead.NotReady;
        }
        public void ScrollToChoice(int index) { Scrolls++; Ready = true; }
'@
$rest = @'
    }
    private sealed class Level
    {
        public int TotalCount = 1, Substitution = -1;
        public bool[] HasChildren = [true];
        public Player PlayerChange;
        public Adapter Adapter;
        public int ParentIndex = -1;
        public List<string> Choices = new() { "One" };
    }
    private static List<Level> _levels;
    private sealed class Player { public bool Quick => false; }
    private static Level TopOrNull => _levels?.LastOrDefault();
    private const string SessionGoneMessage = "closed";
    private static readonly object SessionGate = new();
    private static string ValidateOwner(string owner) => null;
    private static string FailFromException(Exception ex) => "error";
    private static string ReadTopLevelAndBuildFragment() => "fragment";
    private static string _ownerScreen;
    private static Func<string> _conditionGuard = null;
    private static void Log(string text) { }
    private static int failures;
    private static void Expansion(string name, Action<Adapter> change, bool allowed, bool onRead = false)
    {
        _ownerScreen = ServerHandles.Current = "panel#binding:1";
        var root = new Adapter { Ready = true, Visible = true };
        var level = new Level { Adapter = root, PlayerChange = new Player() };
        _levels = new() { level };
        _conditionGuard = null;
        MainThreadDispatcher.BeforeSlice = null;
        if (onRead) root.OnRead = () => change?.Invoke(root);
        else root.OnOpen = () => change?.Invoke(root);
        string result = Expand("", 0);
        bool accepted = result == "fragment" && _levels?.Count == 2 && TopOrNull.PlayerChange == level.PlayerChange;
        Check(name, root.Opens == 1 && (allowed ? accepted : result != "fragment" && _levels?.Count == 1));
    }
    private static void Check(string name, bool passed)
    {
        Console.WriteLine($"{name} passed={passed}");
        if (!passed) failures++;
    }
    private static void Submenu(string name, Action<Adapter> change, bool allowed, int hides)
    {
        _ownerScreen = ServerHandles.Current = "panel#binding:1";
        var root = new Adapter { Ready = true, Visible = true };
        var count = 0;
        var child = new Adapter { OnHide = () => count++ };
        var leaf = new Adapter { OnHide = () => { count++; change?.Invoke(root); } };
        _levels = new() {
            new Level { Adapter = root },
            new Level { Adapter = child, ParentIndex = 0 },
            new Level { Adapter = leaf, ParentIndex = 0 }
        };
        bool passed;
        try
        {
            var level = ResolveAndPop("", out var error);
            passed = allowed ? error == null && level?.Adapter == root && _levels.Count == 1
                : error != null && level == null;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"{name} threw {ex.GetType().Name}");
            passed = false;
        }
        Check(name, passed && count == hides);
    }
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
        Submenu("collapse", null, true, 2);
        Submenu("collapse-presentation", _ => ServerHandles.Current += "\u001fnames:2", true, 2);
        Submenu("collapse-changed", _ => ServerHandles.Current = "panel#binding:2", false, 1);
        Submenu("collapse-disabled", a => a.Disabled = true, false, 1);
        Submenu("collapse-closed", _ => _levels = null, false, 1);
        Submenu("collapse-replaced", _ => _levels = new() { new Level { Adapter = new Adapter() } }, false, 1);
        var row = new Adapter { Ready = true, Visible = true };
        var option = new Level { Adapter = row };
        Check("original-label", ChoiceAvailabilityError(option, 0) == null);
        row.Caption = "Other";
        Check("changed-label", ChoiceAvailabilityError(option, 0) != null);
        row.Caption = "One";
        row.Disabled = true;
        Check("disabled-label", ChoiceAvailabilityError(option, 0) != null);
        row.Disabled = false;
        row.Ready = false;
        Check("unrealized-label", ChoiceAvailabilityError(option, 0) != null);
        Expansion("expand-normal", null, true);
        Expansion("expand-presentation", _ => ServerHandles.Current += "\u001fnames:1", true);
        Expansion("expand-changed", _ => ServerHandles.Current = "panel#binding:2", false);
        Expansion("expand-replaced", _ => _levels = new() { new Level { Adapter = new Adapter() } }, false);
        Expansion("expand-disabled", a => a.Disabled = true, false);
        Expansion("expand-condition", _ => _conditionGuard = () => "changed", false);
        Expansion("expand-recycled-child", a => a.Caption = "Another", false);
        Expansion("expand-rebound-same-child", a => a.Caption = "One, expanded", true);
        Expansion("expand-changed-on-read", _ => ServerHandles.Current = "panel#binding:2", false, true);
        return failures == 0 ? 0 : 1;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $choice, $rest, $timing, $expand, $prepare, $resolve, $wait, '}' -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
