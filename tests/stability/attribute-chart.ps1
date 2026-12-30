$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$chart = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/Features/SingleAttributeChart.cs')
$server = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/attribute-chart-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function ReadSection($source, $begin, $end) {
    $start = $source.IndexOf($begin)
    $stop = $source.IndexOf($end, $start)
    if ($start -lt 0 -or $stop -le $start) { throw "Cannot locate $begin" }
    $source.Substring($start, $stop - $start)
}
$action = ReadSection $server '    internal sealed class CellHandle : Handle' '        private string ToggleManyRow('
$toggleMany = ReadSection $server '        private string ToggleManyRow(' '        // Choose an option of a two-option'
$owner = ReadSection $server '    internal abstract class Handle' '        // Most handles act in a single main-thread call.'
$reducer = ReadSection $chart '    private static int ChooseSurvivor(' '    /// Re-reads each chart'
$ticked = $chart.Substring($chart.IndexOf('    private static List<TickedCell> TickedCells('))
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
using UnityEngine.UIElements;
namespace UnityEngine
{
    public record struct Rect(float width, float height, float y, float yMax);
}
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        public string name = "Chart";
        public string identity = "one";
        public object panel = new();
        public UnityEngine.Rect worldBound = new(3,3,1,4);
        public Adapters.PluginAdapterBase target;
    }
}
static class Adapters
{
    public class PluginAdapterBase
    {
        public VisualElement BackingElement = new();
        public int clicks;
        public bool CanActivate => true;
        public string GetAnnouncement()
        {
            if (this is ToggleAdapter { Mode: "label" }) throw new InvalidOperationException("label");
            return "Option";
        }
        public virtual void Activate() => clicks++;
    }
    public class ToggleAdapter : PluginAdapterBase
    {
        public bool IsMultiSelectRowSelector;
        public string Mode;
        private bool state = true;
        public int Reads;
        public bool IsChecked
        {
            get
            {
                if (clicks != 0)
                {
                    Reads++;
                    if (Mode == "disposed") throw new ObjectDisposedException("toggle");
                    if (Mode == "persistent" || (Reads == 1 && Mode is "read" or "read-change" or "read-after"))
                    {
                        if (Mode == "read-change") BackingElement.identity = "other";
                        throw new InvalidOperationException("read");
                    }
                }
                return state;
            }
            set => state = value;
        }
        public override void Activate()
        {
            base.Activate();
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode != "unchanged") state = !state;
            if (Mode is "after" or "read-after") throw new InvalidOperationException("after");
            if (Mode == "changed") BackingElement.identity = "other";
        }
    }
    public class TableRowTextAdapter : PluginAdapterBase { public bool LinkReady => true; }
}
static class MainThreadDispatcher
{
    public static T Invoke<T>(Func<T> action) => action();
}
static class ElementBridge
{
    public static bool IsVisibleInHierarchy(VisualElement el) => true;
}
static class ServerText
{
    public static string Clean(string label) => label;
    public static bool IsDisabled(Adapters.PluginAdapterBase element) => false;
    public static void LogBackground(string message) {}
}
static class Degrade { public static void Note(string text) {} }
static class Speech { public static class Degrade { public static void Note(string text) {} } }
static class Log { public static void Debug(string text) {} }
class ClassificationCache {}
static class StreamedTableLoader
{
    public static string WithExclusiveRead(Func<string> action) => action();
}
static class ScreenWalker
{
    public class RenderItem {}
    public class TableItem : RenderItem
    {
        public VisualElement Table;
        public List<Contexts.TableRow> Rows;
    }
}
static class Contexts
{
    public class TableRow
    {
        public int DataIndex;
        public string NativeIdentity;
        public List<Cell> Cells = new();
    }
    public class Cell { public List<Element> Elements = new(); }
    public class Element { public bool IsToggle, IsChecked; public string Text; }
    public class TableContext
    {
        private readonly VisualElement table;
        public TableContext(VisualElement owner, ClassificationCache cache) { table = owner; }
        public bool SelectRow(int id, out string label)
        {
            table.target.clicks++;
            if (table.name == "replaced") table.identity = "other";
            if (table.name == "detached") table.panel = null;
            if (table.name == "screen-change") ServerHandles.screen = "another";
            label = table.identity == "one" ? "Player" : "Other player";
            return true;
        }
        public bool ToggleRowSelection(int id, out bool? selected, out string label)
        {
            selected = true;
            return SelectRow(id, out label);
        }
        public bool MatchesRowIdentity(int row, string expected) => table.name == "read-error"
            ? throw new InvalidOperationException("identity") : MatchesRowIdentity(table, expected);
        public static int CountPendingCells(VisualElement row) => 0;
        public UnityEngine.Rect ViewportRect() => new(4,10,0,10);
        public void NudgeIntoView(int row, int direction) {}
        public Adapters.PluginAdapterBase RealizeCellElement(int index, int col, int element, out VisualElement row, bool scroll)
        {
            row = table;
            return table.target;
        }
        public bool MatchesRowIdentity(VisualElement row, string expected)
            => expected == null || (row != null && row.identity == expected);
    }
}
static class ServerHandles
{
    public static string screen = "chart";
    static string ValidateScreen(string expected) => expected == null || expected == screen ? null : "Changed";
    // Owner
        public abstract bool DispatchesAcrossFrames { get; }
        public abstract string Activate();
    }
'@
$between = @'
        // ToggleMany
    }
}
static class SingleAttributeChart
{
    const string PanelName = "Chart";
    const int MaxUnticks = 60;
    static string _kept;
'@
$test = @'
class Test
{
    static ScreenWalker.TableItem Build(VisualElement table, string name, string identity)
    {
        var row = new Contexts.TableRow { DataIndex = 0, NativeIdentity = identity };
        row.Cells.Add(new Contexts.Cell { Elements = [new() { Text = name }] });
        row.Cells.Add(new Contexts.Cell { Elements = [new() { IsToggle = true, IsChecked = true }] });
        return new ScreenWalker.TableItem { Table = table, Rows = [row] };
    }
    static int Main()
    {
        // Exercise the ordinary unbound path alongside the chart's handles.
        var ordinary = new ServerHandles.CellHandle
        {
            Table = new VisualElement { target = new Adapters.PluginAdapterBase() },
            IsManySelectRowSelector = false, IsSelectionDisclosure = false,
            NativeRowIdentity = null
        };
        if (ordinary.Activate() != "Activated Option" || ordinary.Table.target.clicks != 1) return 10;
        int failed = 0;
        foreach (var multiple in new[]{false,true})
        foreach (var mode in new[]{"normal","replaced","detached","screen-change","unbound","read-error"})
        {
            ServerHandles.screen = "chart";
            var table = new VisualElement { name = mode, target = new Adapters.ToggleAdapter() };
            var handle = new ServerHandles.CellHandle
            {
                Table = table, NativeRowIdentity = mode == "unbound" ? null : "one",
                IsManySelectRowSelector = multiple, IsSelectionDisclosure = !multiple
            };
            string result = handle.ForAction("chart").Activate();
            bool ok = table.target.clicks == 1 && (mode is "normal" or "unbound"
                ? result == (multiple ? "Activated Player, checkbox, checked" : "Selected Player")
                : result.Contains("could not be confirmed") && !result.Contains("Other player"));
            Console.WriteLine($"multiple={multiple} mode={mode} clicks={table.target.clicks} result={result} pass={ok}");
            if (!ok) failed++;
        }
        ServerHandles.screen = "chart";
        foreach (var mode in new[] { "normal", "after", "before", "unchanged", "changed", "read", "read-change", "read-after", "label", "persistent", "disposed" })
        {
            var toggle = new Adapters.ToggleAdapter { Mode = mode, IsMultiSelectRowSelector = true };
            var table = new VisualElement { target = toggle };
            toggle.BackingElement = table;
            var handle = new ServerHandles.CellHandle { Table = table, NativeRowIdentity = "one" };
            string result;
            try { result = handle.Activate(); }
            catch (Exception ex) { result = ex.GetType().Name; }
            bool confirmed = mode is "normal" or "after" or "read" or "read-after" or "label";
            bool ok = toggle.clicks == 1 && (confirmed ? result == (mode == "label" ? "Activated checkbox, unchecked" : "Activated Option")
                : result.Contains("could not be confirmed"))
                && (mode != "read-change" || toggle.Reads == 1)
                && (mode != "disposed" || toggle.Reads == 1)
                && (mode != "persistent" || toggle.Reads > 1)
                && (mode is not ("read" or "read-after") || toggle.Reads == 2);
            Console.WriteLine($"selector={mode} result={result} clicks={toggle.clicks} reads={toggle.Reads} pass={ok}");
            if (!ok) failed++;
        }
        foreach (var test in new[] {"normal", "changed-row", "already-clear", "other-control", "new-screen", "no-identity"})
        {
            // Each case starts at the first chart of a separate session.
            typeof(SingleAttributeChart).GetField("_kept", System.Reflection.BindingFlags.Static |
                System.Reflection.BindingFlags.NonPublic).SetValue(null, null);
            var first = new VisualElement { target = new Adapters.ToggleAdapter() };
            var second = new VisualElement { target = new Adapters.ToggleAdapter() };
            var items = new List<ScreenWalker.RenderItem> { Build(first, "Pace", "one"),
                Build(second, "Passing", test == "no-identity" ? null : "one") };
            if (test == "changed-row") second.identity = "other";
            if (test == "already-clear") ((Adapters.ToggleAdapter)second.target).IsChecked = false;
            if (test == "other-control") second.target = new Adapters.PluginAdapterBase();
            ServerHandles.screen = test == "new-screen" ? "other" : "chart";
            var method = typeof(SingleAttributeChart).GetMethod("Reduce", System.Reflection.BindingFlags.Static | System.Reflection.BindingFlags.NonPublic);
            object[] parameters = method.GetParameters().Length == 1 ? [items] : [items, "chart"];
            bool reread = (bool)method.Invoke(null, parameters);
            bool expected = test is "normal" or "no-identity";
            bool pass = first.target.clicks == 0 && second.target.clicks == (expected ? 1 : 0) && reread;
            Console.WriteLine($"{test}: first={first.target.clicks} second={second.target.clicks} reread={reread} pass={pass}");
            if (!pass) failed++;
        }
        return failed;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
$program = $program.Replace('// Owner', $owner)
$between = $between.Replace('// ToggleMany', $toggleMany)
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$action,$between,$reducer,$ticked,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
