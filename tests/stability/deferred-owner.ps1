$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/deferred-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$source = Get-Content (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs') -Raw
function Read-Section([string]$from, [string]$to) {
    $start = $source.IndexOf($from, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Cannot find $from" }
    $end = $source.IndexOf($to, $start, [StringComparison]::Ordinal)
    if ($end -lt 0) { throw "Cannot find $to" }
    $source.Substring($start, $end - $start)
}
$run = Read-Section '    internal static string Run(string id' '    // --- Navigation (main thread)'
$handle = Read-Section '    internal abstract class Handle' '        // Most handles act in a single main-thread call.'
$menu = Read-Section '    internal static string OpenContextMenuOn(' '    // Standalone Actions buttons'
$leaf = Read-Section '    internal sealed class MenuLeafHandle' '    internal sealed class StopHandle'
$duty = Read-Section '    internal sealed class ResponsibilityRowHandle' '    // An Add/Remove Leagues cell control'
$history = Read-Section '    internal static string History(' '    /// Decide what this Back or Forward press means'
$history = $history.Substring(0, $history.LastIndexOf('    /// <summary>'))
$historyAction = ($source -split "\r?\n" | Where-Object { $_.Contains('if (HistoryDirection != null) return History(') })
if (!$historyAction) { throw "Missing history action" }
$program = @'
class VisualElement
{
    public object panel = new();
    public bool visible = true;
    public (int width, int height) worldBound = (10, 10);
}
static class ElementBridge
{
    public static bool IsVisible(VisualElement el) => el.visible;
    public static bool IsVisibleInHierarchy(VisualElement el) => el.visible;
    public static Adapters.DropdownAdapter CreateAdapter(VisualElement el, ElementClassification type) => new();
}
enum ElementClassification { Button, Dropdown }
static class Adapters
{
    public class DropdownAdapter
    {
        public bool CanActivate => true;
        public string GetAnnouncement() => "Duty";
        public void Activate() => ServerHandles.Activations++;
    }
}
static class Contexts
{
    public class ResponsibilitiesContext
    {
        public ResponsibilitiesContext(VisualElement list) { }
        public VisualElement RealizeControl(int group, int duty, string slot, string owner, string item) => new();
    }
}
static class SI { public class Bindable { public class Panel {} } }
static class Speech { public class Degrade { public static void Note(string message) {} } }
static class ReplacedMessageHistory
{
    public class MoveRequest { public string Wait(long deadline, Func<bool> replaced) => "wait"; }
}
static class MessageViewSurface
{
    public static string Restore(int index, string subject, long deadline, Func<bool> replaced) => "restore";
}
static class MainThreadDispatcher
{
    static readonly object Gate = new();
    public static T Invoke<T>(Func<T> callback) { lock (Gate) return callback(); }
}
static class InteractivePanels
{
    public static string Token = "A";
    public static string Current() => Token;
}
static class ServerText
{
    public static string Clean(string text) => text;
    public static string ScreenToken(string screen) => screen;
    public static string Failure(string message, Exception ex) => throw new Exception(message, ex);
}
static class ActionScreen
{
    public static bool Matches(string expected, string actual) => expected == actual;
}
static class ContinueSurface
{
    public static bool Dispatched, Changed;
    public static bool IsRibbonContext(string value) => value == "ribbon";
    public static bool WasRibbonActionDispatched(string value) => Dispatched;
    public static bool IsCurrentRibbonAction(object el, string value) => !Changed;
    public static string RibbonChanged => "Changed";
}
static class NativeDestinationTab { public static void RememberHistorySelection() { } }
static class DropdownSessionManager
{
    public static Action OnClose;
    public static bool HasOpenSession => OnClose != null;
    public static void CloseCurrentOnMainThread()
    {
        var close = OnClose;
        OnClose = null;
        close?.Invoke();
    }
}
static class ServerHandles
{
    static readonly Dictionary<string,Handle> _handles = new();
    // Run
    // Handle
        public virtual bool DispatchesAcrossFrames => false;
        public virtual string Activate() => "none";
        public virtual VisualElement ContextMenuElement() => null;
        public virtual bool TryGetDropdownAdapter(out Adapters.DropdownAdapter adapter, out string error)
        {
            adapter = null;
            error = "Unavailable";
            return false;
        }
    }
    public static int Activations;
    static string OpenContextMenuLoop(Func<(VisualElement, string, string)> resolve)
        => MainThreadDispatcher.Invoke(() =>
        {
            var (element, error, _) = resolve();
            if (element == null) return error;
            Activations++;
            return "Opened";
        });
    static string HistoryState() => "state";
    static HistoryPlan PlanHistoryMove(string dir) { Activations++; return HistoryPlan.Done("Moved"); }
    static string AwaitHistoryLanding(int index, long deadline, Func<bool> replaced, bool restoreMessage) => "landed";
    static string AwaitForegroundClose(SI.Bindable.Panel closing, long deadline, Func<bool> replaced) => "closed";
    // Menu
    // Leaf
    // Duty
    // History
    sealed class StopHandle : Handle
    {
        public object El => null;
        public bool Visible = true;
        public string HistoryDirection;
        public override bool DispatchesAcrossFrames => HistoryDirection != null;
        public override string Activate()
        {
            // HistoryAction
            return "Not a history control";
        }
        public override bool TryValidate(out string error)
        {
            if (Visible) return ValidateActionOwner(out error);
            error = "Control removed.";
            return false;
        }
    }
    sealed class ConditionRowHandle : Handle
    {
        public string ClientContext => "condition";
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    sealed class LeagueRowHandle : Handle
    {
        public string ClientContext => "league";
        public override bool DispatchesAcrossFrames => true;
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    sealed class TableSelectionHandle : Handle
    {
        public string PageTablePath => "players";
        public string ClientContext => "page:2:3:3";
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    sealed class TestHandle : Handle
    {
        public readonly object Source = new();
        public override bool DispatchesAcrossFrames => true;
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    static int failures;
    static void Check(string label, bool valid)
    {
        Console.WriteLine($"{label} pass={valid}");
        if (!valid) failures++;
    }
    public static int Main()
    {
        var original = new TestHandle();
        _handles["row"] = original;
        _handles["ordinary"] = new StopHandle();
        using var firstStarted = new ManualResetEventSlim();
        using var release = new ManualResetEventSlim();
        var calls = 0;
        var first = Task.Run(() => Run("row", handle =>
        {
            firstStarted.Set();
            if (!release.Wait(5000)) throw new TimeoutException("Second callback timed out");
            return MainThreadDispatcher.Invoke(() =>
            {
                if (!handle.TryValidate(out var error)) return error;
                calls++;
                return "Activated";
            });
        }, "A"));
        if (!firstStarted.Wait(5000)) throw new TimeoutException("First callback timed out");
        try
        {
            Check("second request", Run("row", h => "Read", null) == "Read");
            InteractivePanels.Token = "B";
        }
        finally { release.Set(); }
        Check("old request refused", first.GetAwaiter().GetResult().Contains("screen changed"));
        Check("no stale activation", calls == 0);
        Check("registered handle is neutral", original.ActionOwner == null);
        Check("new owner", Run("row", h => h.ActionOwner, "B") == "B");
        Check("neutral after use", original.ActionOwner == null);
        Check("same source", Run("row", h => ReferenceEquals(((TestHandle)h).Source, original.Source) ? "same" : "other", "B") == "same");
        Check("wrong owner", Run("row", h => "Activated", "A").Contains("screen changed"));
        Check("ordinary synchronous handle", Run("ordinary", h => ReferenceEquals(h, _handles["ordinary"])
            ? "ok" : "unexpected copy", "B") == "ok");
        var button = (StopHandle)_handles["ordinary"];
        foreach (var mode in new[]{"normal", "changed-screen", "removed", "replaced"})
        {
            int dispatched = 0;
            DropdownSessionManager.OnClose = () =>
            {
                if (mode == "changed-screen") InteractivePanels.Token = "A";
                if (mode == "removed") button.Visible = false;
                if (mode == "replaced") _handles["ordinary"] = new StopHandle();
            };
            var result = Run("ordinary", h => { dispatched++; return "Activated"; }, "B", activating: true);
            Check("popup close " + mode, mode == "normal" ? dispatched == 1 && result == "Activated"
                : dispatched == 0 && result != "Activated");
            button.Visible = true;
            InteractivePanels.Token = "B";
            _handles["ordinary"] = button;
        }
        Check("edit action owner", Run("ordinary", h =>
        {
            InteractivePanels.Token = "A";
            return h.TryValidate(out _) ? "stale success" : "invalidated";
        }, "B", editing: true) == "invalidated");
        InteractivePanels.Token = "B";
        foreach (var mode in new[]{"normal", "changed", "dispatched"})
        {
            int dispatched = 0;
            DropdownSessionManager.OnClose = () =>
            {
                ContinueSurface.Changed = mode == "changed";
                ContinueSurface.Dispatched = mode == "dispatched";
            };
            var result = Run("ordinary", h => { dispatched++; return "Activated"; }, "B", "ribbon", activating: true);
            Check("ribbon after popup close " + mode, mode == "normal" ? dispatched == 1 && result == "Activated"
                : dispatched == 0 && result == (mode == "dispatched" ? "" : "Changed"));
            ContinueSurface.Changed = ContinueSurface.Dispatched = false;
        }
        _handles["league"] = new LeagueRowHandle();
        Check("league mismatched context", Run("league", h => "Activated", "B", "old").Contains("nation"));
        Check("league missing context", Run("league", h => "Activated", "B").Contains("nation"));
        Check("league exact context", Run("league", h => h.ActionOwner, "B", "league") == "B");
        Check("league neutral registry", _handles["league"].ActionOwner == null);
        _handles["page"] = new TableSelectionHandle();
        Check("page context mismatch", Run("page", h => "Activated", "B", "page:1:3:50", activating: true).Contains("page changed"));
        Check("page exact context", Run("page", h => "Activated", "B", "page:2:3:3", activating: true) == "Activated");
        Check("page description", Run("page", h => "Read", "B") == "Read");
        Check("replaced handle isolation", Run("row", handle =>
        {
            var replacement = new TestHandle();
            _handles["row"] = replacement;
            var second = Run("row", next => next.ActionOwner, "B");
            _handles["row"] = original;
            return second == "B" && handle.ActionOwner == "B" && replacement.ActionOwner == null
                && ReferenceEquals(((TestHandle)handle).Source, original.Source) ? "ok" : "wrong";
        }, "B") == "ok");
        _handles["leaf"] = new MenuLeafHandle { Leaf = new() };
        _handles["duty"] = new ResponsibilityRowHandle
        {
            List = new(), GroupIdentity = "group", DutyIdentity = "duty", Group = 1, Duty = 1, Slot = "assign"
        };
        _handles["history"] = new StopHandle { HistoryDirection = "back" };
        foreach (var key in new[] { "leaf", "duty", "history" })
        {
            InteractivePanels.Token = "B";
            Activations = 0;
            var before = _historyGeneration;
            string InvokeAction(Handle handle) => handle.Activate();
            var stale = Run(key, h =>
            {
                InteractivePanels.Token = "A";
                return InvokeAction(h);
            }, "B");
            Check(key + " stale action", Activations == 0 && !string.IsNullOrEmpty(stale));
            if (key == "history") Check("stale history preserves generation", _historyGeneration == before);
            InteractivePanels.Token = "B";
            Run(key, InvokeAction, "B");
            Check(key + " current action", Activations == 1);
        }
        Activations = 0;
        Check("ordinary history", History("back") == "Moved" && Activations == 1);
        var menuLeaf = (MenuLeafHandle)_handles["leaf"];
        menuLeaf.Leaf.visible = false;
        Check("hidden leaf", Run("leaf", h => h.Activate(), "B") != "Opened" && Activations == 1);
        menuLeaf.Leaf.visible = true;
        Check("leaf detached during dispatch", Run("leaf", h =>
        {
            menuLeaf.Leaf.panel = null;
            return h.Activate();
        }, "B") != "Opened" && Activations == 1);
        var duty = (ResponsibilityRowHandle)_handles["duty"];
        Check("duty detached during dispatch", Run("duty", h =>
        {
            duty.List.panel = null;
            return h.Activate();
        }, "B") != "Activated" && Activations == 1);
        int iterations = 0;
        var random = new Random(3175);
        for (; iterations < 10000; iterations++)
        {
            InteractivePanels.Token = iterations % 2 == 0 ? "A" : "B";
            var current = InteractivePanels.Token;
            var other = random.Next(2) == 0 ? null : current;
            var outcome = Run("row", firstHandle =>
            {
                var nested = Run("row", secondHandle => secondHandle.ActionOwner ?? "none", other);
                if (nested != (other ?? "none") || original.ActionOwner != null
                    || firstHandle.ActionOwner != current) return "owner overwritten";
                return "ok";
            }, current);
            if (outcome != "ok") break;
        }
        Check($"seed 3175 overlapping dispatches={iterations}", iterations == 10000);
        return failures;
    }
}
'@
$program = $program.Replace('// Run', $run).Replace('// Handle', $handle).Replace('// Menu', $menu).Replace('// Leaf', $leaf).Replace('// Duty', $duty).Replace('// HistoryAction', $historyAction).Replace('// History', $history)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
