$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/checkbox-confirmation-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract($from, $to, $offset = 0) {
    $start = $source.IndexOf($from, $offset)
    if ($start -lt 0) { throw "Missing $from" }
    $end = $source.IndexOf($to, $start)
    if ($end -lt 0) { throw "Missing $to" }
    $source.Substring($start, $end - $start)
}
$run = Extract '    internal static string Run(string id' '    // --- Navigation (main thread)'
$handle = Extract '    internal abstract class Handle' '        public abstract bool TryValidate(out string error);'
$activate = Extract '        public override string Activate()' '        public override VisualElement ContextMenuElement()' ($source.IndexOf('    internal sealed class StopHandle'))
$conditionStart = $source.IndexOf('    internal sealed class ConditionRowHandle')
$rule = Extract '        public override bool DispatchesAcrossFrames => true;' '        public override string SetText(' $conditionStart
$validation = Extract '        internal Func<string> CaptureValueValidation()' '        internal string ValidateSelectionContext()' $conditionStart
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Contexts/ConditionTableContext.cs')
$model = Extract '    internal sealed class Row' '    // The value slot families'
$context = Extract '    internal static string AdjustmentContext(' '    private static string ValueContext('
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/IAccessibleElement.cs" />
    <Compile Include="../../FM27Access.Navigation/AccessibleElementBase.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using static ServerHandles;
using Contexts = Model;
enum ElementClassification { Checkbox, Button }
class VisualElement { public object panel = new(); }
static class ElementBridge
{
    public static bool IsVisibleInHierarchy(VisualElement element)
        => Attached && !(element == CurrentCell && Clicks > 0 && Mode == "cell-hidden");
    public static IAccessibleElement CreateAdapter(VisualElement element, ElementClassification kind)
        => kind == ElementClassification.Checkbox ? new Adapters.CheckBoxAdapter() : new Adapters.ToggleAdapter();
}
static class Model
{
    public class ConditionTableContext
    {
        // Model
        // Context
        public ConditionTableContext(object list) {}
        public Row ReadRow(int index) => new()
        {
            NativeIdentity = Clicks > 0 && Mode == "replaced" ? "other" : "rule",
            NativeValueContext = Clicks > 0 && Mode == "changed-binding" ? "another" : "original",
            DataIndex = index, Name = "Age", Comparator = "At least", CommandContext = "current",
            FocusContext = "focus", ComparatorEnabled = true, ConnectorIsToggle = Slot == "andor",
            HasReorder = true, HasDelete = true, CanMoveUp = false, CanMoveDown = true,
            Enabled = Slot == "enabled" ? Checked : true,
            Connector = Slot == "andor" ? (Checked ? "And" : "Or") : "And",
            Values = { new() { SlotKey = "age", Kind = "combobox", Enabled = true, CanIncrement = true,
                CanDecrement = true, Value = Clicks > 0 && Mode == "changed-value" ? "22" : "21" } }
        };
        public bool MatchesRowIdentity(int index, string identity) => ReadRow(index).NativeIdentity == identity;
        public bool MatchesRowContext(int index, string identity, string context)
            => MatchesRowIdentity(index, identity) && ReadRow(index).CommandContext == context;
        public VisualElement RealizeControl(int index, string slot, string identity, string context) => CurrentCell = new();
    }
}
static class MainThreadDispatcher { public static T Invoke<T>(Func<T> action) => action(); }
static class InteractivePanels { public static string Current() => Screen; }
static class ActionScreen { public static bool Matches(string a, string b) => a == b; }
static class ServerText
{
    public static string ScreenToken(string token) => token;
    public static string Clean(string text) => text;
    public static bool IsDisabled(IAccessibleElement element) => Mode == "disabled";
    public static string Failure(string message, Exception ex) => message;
    public static void LogBackground(string message) {}
}
static class Degrade { public static void Note(string message) {} }
static class ContinueSurface
{
    public static bool IsRibbonContext(string context) => false;
    public static bool WasRibbonActionDispatched(string context) => false;
    public static bool IsCurrentRibbonAction(IAccessibleElement element, string context) => false;
    public static string RibbonChanged => "changed";
    public static string Activate(IAccessibleElement element, string success)
    {
        element.Activate();
        return success;
    }
}
static class NativeDestinationTab { public static void RememberHistorySelection() {} }
static class DropdownSessionManager
{
    public static bool HasOpenSession => false;
    public static void CloseCurrentOnMainThread() {}
}
static class MessageViewSurface { public static void BeforeNativeContentAction(IAccessibleElement element) {} }
static class Adapters
{
    public class CheckBoxAdapter : AccessibleElementBase
    {
        public override string Role => "checkbox";
        public override bool IsVisible() => Attached;
        public override bool CanActivate => Mode != "unavailable";
        public override string GetLabel() => "Option";
        public override string GetState()
        {
            if (Clicks > 0)
            {
                Reads++;
                if (Mode == "disposed") throw new ObjectDisposedException("control");
                if (Mode == "persistent" || (Reads == 1 && Mode is "read" or "read-screen" or "read-after"))
                {
                    if (Mode == "read-screen") Screen = "other";
                    throw new InvalidOperationException("read");
                }
            }
            return Mode == "unknown" ? null : Checked ? "checked" : "unchecked";
        }
        public override void Activate()
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode != "unchanged") Checked = !Checked;
            if (Mode == "detached") Attached = false;
            if (Mode == "screen") Screen = "other";
            if (Mode is "after" or "read-after") throw new InvalidOperationException("after");
        }
    }
    public class ToggleAdapter : AccessibleElementBase
    {
        readonly CheckBoxAdapter control = new();
        public bool IsSingleSelectDisclosure => Mode == "disclosure";
        public bool IsMultiSelectRowSelector => Mode == "row";
        public override string Role => IsSingleSelectDisclosure ? "button" : "checkbox";
        public override bool IsVisible() => control.IsVisible();
        public override bool CanActivate => control.CanActivate;
        public override string GetLabel() => control.GetLabel();
        public override string GetState() => IsSingleSelectDisclosure ? "selected" : control.GetState();
        public override void Activate() => control.Activate();
    }
    public class CompetitionStatsCategoryAdapter : CheckBoxAdapter
    {
        public override string Role => "button";
        public override string GetState() => Checked ? "expanded" : "collapsed";
    }
    public class ContextMenuButtonAdapter : CheckBoxAdapter {}
}
static class ServerHandles
{
    public static int Clicks, Reads;
    public static string Mode, Screen;
    public static bool Checked, Attached;
    public static VisualElement CurrentCell;
    static Dictionary<string,Handle> _handles = new();
    static string History(string direction, string owner) => "history";
    static string OpenStandaloneMenu(StopHandle handle) => "menu";
    // Run
    // Handle
        public virtual bool DispatchesAcrossFrames => false;
        public virtual string Activate() => "";
        public virtual bool TryValidate(out string error) { error = null; return true; }
    }
    sealed class LeagueRowHandle : Handle { public string ClientContext => "league"; }
    public static string Slot;
    sealed class ConditionRowHandle : Handle
    {
        public string ClientContext => "condition";
        readonly string NativeIdentity = "rule", RuleContext = "current";
        readonly int Row = 0;
        readonly string ColumnKey = Slot;
        readonly VisualElement List = new();
        // Rule
        // Validation
    }
    sealed class TableSelectionHandle : Handle
    {
        public string PageTablePath => "players";
        public string ClientContext => "page";
    }
    sealed class StopHandle : Handle
    {
        public IAccessibleElement El;
        public string HistoryDirection = null;
        public override bool TryValidate(out string error) { error = null; return El.IsVisible(); }
        // Activate
    }
    public static int Main()
    {
        int failures = 0;
        foreach (var kind in new[]{"checkbox","toggle","category"})
        foreach (bool initial in new[]{false,true})
        foreach (var mode in new[]{"normal","after","before","unchanged","screen","detached","disabled","unavailable","unknown","read","read-after","read-screen","persistent","disposed","row","disclosure"})
        {
            if (kind == "category" && mode is "read" or "read-after" or "read-screen" or "persistent" or "disposed" or "unknown") continue;
            if (kind != "toggle" && mode is "row" or "disclosure") continue;
            Mode = mode;
            Clicks = Reads = 0;
            Screen = "screen";
            Checked = initial;
            Attached = true;
            IAccessibleElement element = kind switch
            {
                "toggle" => new Adapters.ToggleAdapter(),
                "category" => new Adapters.CompetitionStatsCategoryAdapter(),
                _ => new Adapters.CheckBoxAdapter()
            };
            _handles["field"] = new StopHandle { El = element };
            var result = Run("field", h => h.Activate(), "screen", activating: true);
            bool success = mode is "normal" or "after" or "read" or "read-after";
            string expected = kind == "category" ? (initial ? "collapsed" : "expanded") : (initial ? "unchecked" : "checked");
            bool ok = Clicks == (mode is "disabled" or "unavailable" or "unknown" ? 0 : 1)
                && (success ? result.StartsWith("Activated ") && result.EndsWith(", " + expected)
                    : mode is "row" or "disclosure" ? result.StartsWith("Activated ")
                    : mode is "disabled" or "unavailable" or "unknown" ? !result.StartsWith("Activated ")
                    : result.Contains("could not be confirmed"))
                && (mode is not ("read-screen" or "disposed") || Reads == 1)
                && (mode != "persistent" || Reads == 2)
                && (mode is not ("read" or "read-after") || Reads == 2);
            Console.WriteLine($"kind={kind} initial={initial} mode={mode} clicks={Clicks} reads={Reads} reply={result} pass={ok}");
            if (!ok) failures++;
        }
        foreach (var slot in new[]{"enabled","andor"})
        foreach (var mode in new[]{"normal","after","before","unchanged","disabled","screen","detached","cell-hidden","replaced","changed-value","changed-binding","read","read-after","read-screen","persistent","disposed"})
        {
            Mode = mode;
            Slot = slot;
            Clicks = Reads = 0;
            Screen = "screen";
            Checked = false;
            Attached = true;
            _handles["rule"] = new ConditionRowHandle();
            var result = Run("rule", h => h.Activate(), "screen", "condition", activating: true);
            bool success = mode is "normal" or "after" or "read" or "read-after";
            bool ok = Clicks == (mode == "disabled" ? 0 : 1)
                && (success ? result == "Activated Option, checkbox, checked"
                    : mode == "disabled" ? result.Contains("disabled") : result.Contains("could not be confirmed"))
                && (mode is not ("replaced" or "changed-value" or "changed-binding" or "screen" or "detached" or "cell-hidden") || Reads == 0)
                && (mode is not ("read-screen" or "disposed") || Reads == 1)
                && (mode != "persistent" || Reads == 2)
                && (mode is not ("read" or "read-after") || Reads == 2);
            Console.WriteLine($"rule={slot} mode={mode} clicks={Clicks} reads={Reads} reply={result} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }
}
'@
$program = $program.Replace('// Run', $run).Replace('// Handle', $handle).Replace('// Activate', $activate)
$program = $program.Replace('// Model', $model).Replace('// Context', $context).Replace('// Rule', $rule).Replace('// Validation', $validation)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
