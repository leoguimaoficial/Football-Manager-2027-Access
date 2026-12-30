$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$begin = $source.IndexOf('    internal static void ActivateProfileFor(object panel)')
$stop = $source.IndexOf('    public static void Start()', $begin)
$profile = $source.Substring($begin, $stop - $begin)
$work = Join-Path $root ('artifacts/window-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
# Use the production loader, slicer, pager and reader with a changing
# in-memory table. Each slot includes its generation to detect mixed reads.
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
    <Compile Include="../../FM27Access.Plugin/Server/StreamedTableLoader.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/FixtureScheduleLoader.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/HarvestSlicer.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/TablePages.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/ActionScreen.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Contexts;
using FM27Access.Navigation;
using FM27Access.Tests;
using FM27Access.Plugin.Server;
using UnityEngine.UIElements;
using Row = FM27Access.Plugin.Contexts.TableRow;

namespace UnityEngine.UIElements
{
    sealed class VisualElement
    {
        public object panel = new();
        public T Q<T>(string name) => throw new InvalidOperationException();
    }
}
namespace SI.Bindable { sealed class SIButton { } }
namespace FM27Access.Plugin.Adapters
{
    sealed class ButtonAdapter
    {
        public ButtonAdapter(SI.Bindable.SIButton button) => throw new InvalidOperationException();
        public string GetLabel() => throw new InvalidOperationException();
    }
}
namespace FM27Access.Plugin
{
    static class ElementBridge
    {
        public static bool IsVisibleInHierarchy(VisualElement root) => true;
        public static bool IsInPanel(VisualElement root, string panel) => false;
        public static bool IsVisibleInHierarchy(SI.Bindable.SIButton button) => throw new InvalidOperationException();
    }
    static class NativeTreeQuery
    {
        public static IEnumerable<T> All<T>(VisualElement root, string name) => throw new InvalidOperationException();
    }
}
namespace FM27Access.Plugin.Server
{
    static class AccessibilityServer
    {
        // Profile
    }
    static class MainThreadDispatcher
    {
        internal static int WrongProfile, LostSpeech;
        internal static T Invoke<T>(Func<T> action, string caller = null, int line = 0)
        {
            // Between harvest calls, another panel restores its speech profile.
            FM27Access.Navigation.Profiles.ProfileRegistry.ActivateForPanel("speech");
            try { return action(); }
            finally
            {
                if (FM27Access.Navigation.Profiles.ProfileRegistry.GetActiveProfile()?.PanelName != "speech")
                    LostSpeech++;
            }
        }
    }
    static class ContextMenuGuard
    {
        public sealed class AbortException : Exception { }
        internal static bool MenuActive() => false;
    }
    static class ServerText
    {
        internal static void LogBackground(string message) => Console.WriteLine(message);
    }
    static class ScreenWalker
    {
        internal sealed class TableItem
        {
            public TableContext Context = new();
            public List<TableHeader> Headers = new();
            public string Path = "players";
            public VisualElement Table = new();
            public List<Row> Rows;
            public int Page, PageCount;
            public bool Truncated;
        }
        internal static void ReadTableFooter(TableItem item) { }
        internal sealed class FixtureScheduleItem
        {
            public FixtureScheduleContext Context = new();
            public List<TableHeader> Headers = new();
            public List<FixtureScheduleContext.Row> Rows;
            public bool Truncated, LoadFailed;
        }
    }
}
namespace FM27Access.Plugin.Contexts
{
    sealed record TableHeader(string Text) { public string Key => Text; }
    sealed record TableRow(int Index, int Generation);
    sealed class TableContext
    {
        public object Scope = new VisualElement();
        public int Count = 100;
        public int Generation;
        public int Sweeps;
        public int Visible = int.MaxValue;
        public int[] Changes;
        public int RowCount()
        {
            return Count;
        }
        public List<TableHeader> GetHeaders()
        {
            if (FM27Access.Navigation.Profiles.ProfileRegistry.GetActiveProfile()?.PanelName != "table")
                MainThreadDispatcher.WrongProfile++;
            return new();
        }
        public List<KeyValuePair<int, Row>> SweepReadyRows(int from, Func<int,bool> has, int end,
            int max, bool first, HarvestSlicer.PendingRows pending, out bool hitCap)
        {
            if (FM27Access.Navigation.Profiles.ProfileRegistry.GetActiveProfile()?.PanelName != "table")
                MainThreadDispatcher.WrongProfile++;
            Sweeps++;
            if (Sweeps <= Changes.Length && Changes[Sweeps - 1] != Count)
            {
                Count = Changes[Sweeps - 1];
                Generation++;
            }
            var rows = new List<KeyValuePair<int, Row>>();
            hitCap = false;
            for (int i = from; i <= end && i < Count && i < Visible; i++)
            {
                if (has(i)) continue;
                if (rows.Count == max) { hitCap = true; break; }
                rows.Add(new(i, new Row(i, Generation)));
            }
            return rows;
        }
        public VisualElement ScrollToRow(int i)
        {
            Visible = Count;
            return i < Count ? (VisualElement)Scope : null;
        }
        public (int pending, Row row) CountAndReadRow(int i) => (0, ReadRow(i));
        public Row ReadRow(int i)
        {
            if (FM27Access.Navigation.Profiles.ProfileRegistry.GetActiveProfile()?.PanelName != "table")
                MainThreadDispatcher.WrongProfile++;
            return i < Count ? new Row(i, Generation) : null;
        }
        public int PendingCellsAt(int i) => 0;
        public Row ReadRowIfPendingStill(int i, int pending) => throw new InvalidOperationException();
        public string DescribePendingCells(int i) => "no pending cells";
    }
    sealed class FixtureScheduleContext
    {
        public enum CellKind { Content }
        public sealed record Cell(CellKind Kind, string Text, string UnmappedOutcomeClass);
        public sealed record Row(int Index, int Generation)
        {
            public List<Cell> Cells = new();
        }
        public TableContext Table = new();
        public int RowCount() => Table.RowCount();
        public int ScrollToRowPending(int index) => Table.ScrollToRow(index) == null ? -1 : 0;
        public Row ReadRow(int index) => Table.ReadRow(index) is { } row ? new(row.Index, row.Generation) : null;
        public (int pending, Row row) CountAndReadRow(int index) => (0, ReadRow(index));
        public List<KeyValuePair<int, Row>> SweepReadyRows(int from, Func<int,bool> has, int end,
            int max, bool first, out bool hitCap)
        {
            var source = Table.SweepReadyRows(from, has, end, max, first, null, out hitCap);
            return source.ConvertAll(pair => new KeyValuePair<int, Row>(pair.Key, new(pair.Key, pair.Value.Generation)));
        }
    }
}
static class Program
{
    static int failures;
    static void Run(string name, int[] counts, int expectedCount, int expectedPages,
        bool provisional = false, int visible = int.MaxValue, int expectedPage = 0, int initialCount = 100)
    {
        var item = new ScreenWalker.TableItem();
        item.Context.Count = initialCount;
        item.Context.Changes = counts;
        item.Context.Visible = visible;
        StreamedTableLoader.Load(item, "table");
        var generations = item.Rows?.Select(row => row.Generation).Distinct().ToArray() ?? Array.Empty<int>();
        Console.WriteLine($"{name} sweeps={item.Context.Sweeps} actual={item.Context.Count} pages={item.PageCount} " +
            $"rows={item.Rows?.Count.ToString() ?? "unloaded"} generations={string.Join(",",generations)}");
        if (provisional && item.Rows == null) return;
        if (item.Rows?.Count != expectedCount || item.Page != expectedPage || item.PageCount != expectedPages || item.Truncated ||
            !item.Rows.Select(r => r.Index).SequenceEqual(Enumerable.Range(expectedPage * 50, expectedCount)) ||
            generations.Length != 1 || generations[0] != item.Context.Generation)
        {
            Console.WriteLine("FAIL: " + name);
            failures++;
        }
    }
    static void Schedule(string name, int[] counts, int expectedCount, bool provisional = false, int visible = int.MaxValue)
    {
        var item = new ScreenWalker.FixtureScheduleItem();
        var table = item.Context.Table;
        table.Changes = counts;
        table.Visible = visible;
        FixtureScheduleLoader.Load(item, "table");
        var generations = item.Rows?.Select(row => row.Generation).Distinct().ToArray() ?? Array.Empty<int>();
        Console.WriteLine($"schedule {name} sweeps={table.Sweeps} actual={table.Count} " +
            $"rows={item.Rows?.Count.ToString() ?? "unloaded"} generations={string.Join(",",generations)}");
        if (provisional && item.Rows == null && item.LoadFailed) return;
        if (item.Rows?.Count != expectedCount || item.Truncated || item.LoadFailed ||
            !item.Rows.Select(r => r.Index).SequenceEqual(Enumerable.Range(0, expectedCount)) ||
            generations.Length != 1 || generations[0] != table.Generation)
        {
            Console.WriteLine("FAIL: schedule " + name);
            failures++;
        }
    }
    public static void Main()
    {
        foreach (var name in new[] { "table", "speech" })
            FM27Access.Navigation.Profiles.ProfileRegistry.Register(new FM27Access.Navigation.Profiles.PanelProfile { PanelName = name });
        new TestHostSpec {
            GetPanelName = panel => (string)panel,
            OnActivePanelChanged = FM27Access.Navigation.Profiles.ProfileRegistry.ActivateForPanel
        }.Apply();
        NavigationManager.OnPanelReady("speech", "Speech", false);
        FM27Access.Navigation.Profiles.ProfileRegistry.ActivateForPanel("table");
        var frame = new TableReadFrame("table");
        try
        {
            frame.Invoke<int>(() => throw new ApplicationException("failed read"));
            failures++;
        }
        catch (ApplicationException)
        {
            if (FM27Access.Navigation.Profiles.ProfileRegistry.GetActiveProfile()?.PanelName != "speech")
                failures++;
        }
        Run("stable", new[] {100}, 50, 2);
        Run("grow", new[] {100, 120}, 50, 3);
        Run("shrink", new[] {100, 20}, 20, 1);
        Run("changes twice", new[] {100, 120, 120, 130}, 50, 3, true);
        Run("changes before first slice", new[] {120}, 50, 3);
        Run("stable post-scroll", new[] {100}, 50, 2, visible: 4);
        Run("changed post-scroll", new[] {100, 120}, 50, 3, true, 4);
        TablePages.Set("players", 1);
        Run("stable second page", new[] {100}, 50, 2, expectedPage: 1);
        Run("stored second page shrinks", new[] {100, 20}, 20, 1);
        Run("second page grows", new[] {100, 150}, 50, 3, expectedPage: 1);
        TablePages.Set("players", int.MaxValue);
        Run("last page at maximum count", new[] {int.MaxValue}, 47, 42949673,
            expectedPage: 42949672, initialCount: int.MaxValue);
        Run("maximum count shrinks", new[] {20}, 20, 1, initialCount: int.MaxValue);
        Run("two changes at the limit", new[] {int.MaxValue, 20}, 20, 1, provisional: true);
        Schedule("stable", new[] {100}, 100);
        Schedule("grow", new[] {100, 120}, 120);
        Schedule("shrink", new[] {100, 20}, 20);
        Schedule("changes twice", new[] {100, 120, 120, 130}, 130, true);
        Schedule("changes before first slice", new[] {120}, 120);
        Schedule("stable post-scroll", new[] {100}, 100, visible: 4);
        Schedule("changed post-scroll", new[] {100, 120}, 120, true, 4);
        Console.WriteLine($"WrongProfile={MainThreadDispatcher.WrongProfile} LostSpeech={MainThreadDispatcher.LostSpeech}");
        if (MainThreadDispatcher.WrongProfile + MainThreadDispatcher.LostSpeech != 0) failures++;
        if (failures != 0) throw new InvalidOperationException($"{failures} failed scenarios");
        Console.WriteLine("PASS: page count and generation consistency");
    }
}
'@
$program = $program.Replace('// Profile', $profile)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
