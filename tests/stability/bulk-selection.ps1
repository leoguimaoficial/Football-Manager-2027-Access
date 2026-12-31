$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Contexts/TableContext.cs')
$work = Join-Path $root ('artifacts/bulk-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    public string SelectAllRows()')
$end = $source.IndexOf('    /// <summary>', $source.IndexOf('    private static int SelectedCount(', $start))
if ($start -lt 0 -or $end -le $start) { throw 'Missing selection range methods.' }
$selection = $source.Substring($start, $end - $start)
function Extract($file, $from, $to) {
    $text = Get-Content -Raw (Join-Path $root "FM27Access.Plugin/Server/$file")
    $start = $text.IndexOf($from)
    $end = $text.IndexOf($to, $start)
    if ($start -lt 0 -or $end -le $start) { throw "Missing $from" }
    $text.Substring($start, $end - $start)
}
$buttons = Extract 'HtmlRenderer.cs' '    private static void AppendSelectionButtons(' '    private static void StartTable('
$handle = Extract 'ServerHandles.cs' '    internal sealed class TableSelectionHandle' '    // One menu-bearing sub-element'
$run = Extract 'ServerHandles.cs' '                if (h is ConditionRowHandle condition && condition.ClientContext != expectedContext)' '                if (!h.TryValidate(out var err))'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/TablePaging.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using Navigation = FM27Access.Navigation;
using System.Text;
using static Fixture;
class VisualElement { public object panel = new(); public bool enabledInHierarchy = true; }
class ClassificationCache {}
static class ElementBridge
{
    public static bool IsVisible(VisualElement table) => true;
    public static bool IsInPanel(VisualElement table, string name) => Mode.StartsWith("talk-") && name == "TeamTalkPanel"
        || Mode.StartsWith("penalty-") && name == "MatchPenaltiesTool";
}
static class StreamedTableLoader { public const int PageRows = 50; }
static class TablePages { public static int Get(string path) => StoredPage; }
static class ScreenWalker
{
    public class TableItem
    {
        public bool MultiSelect = true, Truncated;
        public int Page, PageCount = 3;
        public List<string> Rows;
        public VisualElement Table = new();
    }
}
namespace Il2CppSystem { class Object { public IntPtr Pointer => IntPtr.Zero; } }
static class Speech
{
    public static class Degrade
    {
        public static void Note(string message) {}
        public static string Value(string message) => "unavailable";
    }
}
namespace SI.UI
{
    class Selection<T>
    {
        public int Count => Selected.Count;
        public U Cast<U>() => (U)(object)this;
    }
    class VirtualisedList
    {
        public VirtualisedList(IntPtr ptr) { }
        public enum SelectionModes { Many, One }
        public SelectionModes SelectionMode => Mode == "single" ? SelectionModes.One : SelectionModes.Many;
        public Selection<int> Selection => Mode == "unavailable" ? null : new();
        public List<int> SelectionInternal => Selected;
        public VirtualisedList Controller => this;
        public void UpdateSelection(bool toggle, bool range, int index)
        {
            Writes++;
            if (toggle)
            {
                if (Mode == "penalty-refused" && index == 4) return;
                if (!Selected.Remove(index)) Selected.Add(index);
                return;
            }
            if (!range)
            {
                if (Mode == "anchor-before") throw new InvalidOperationException();
                if (Mode == "anchor-refused") return;
                Selected = [index];
                if (Mode == "anchor-after") throw new InvalidOperationException();
                return;
            }
            if (Mode == "range-before") throw new InvalidOperationException();
            int start = Selected[0];
            int count = index-start+1;
            Selected = Enumerable.Range(start, Mode == "capped" ? 5 : count).ToList();
            if (Mode == "range-after") throw new InvalidOperationException();
        }
        public void ClearSelection()
        {
            Writes++;
            if (Mode == "clear-before") throw new InvalidOperationException();
            Selected.Clear();
            if (Mode == "clear-after") throw new InvalidOperationException();
        }
    }
}
class Fixture
{
    public static string Mode;
    public static int Writes, StoredPage, Total;
    public static List<int> Selected;
    Il2CppSystem.Object GetVirtualisedList() => new();
    readonly VisualElement _container = new();
    bool? RosterRowEnabled(int i) => Mode switch
    {
        "penalty-all" or "penalty-refused" => i != 8 && i != 10,
        "talk-pending" when i == 12 => null,
        "talk-gap" when i == 5 => false,
        "talk-none" => false,
        "talk-middle" => i >= 2 && i < 11,
        _ => i < 11
    };
    public int RowCount() => Mode == "empty" ? 0 : Mode == "one" ? 1 : Total;
'@
$between = @'
}
static class Contexts
{
    public class TableContext : Fixture
    {
        public TableContext(VisualElement table, ClassificationCache cache) {}
    }
}
static class ServerHandles
{
    public abstract class Handle
    {
        public abstract bool TryValidate(out string error);
        public abstract string Activate();
    }
    class ConditionRowHandle : Handle
    {
        public string ClientContext = "";
        public override bool TryValidate(out string error) { error = null; return true; }
        public override string Activate() => "";
    }
    class LeagueRowHandle : ConditionRowHandle {}
    public static TableSelectionHandle PageHandle;
    public static string RegisterKey(TableSelectionHandle handle, string key)
    {
        if (key.EndsWith("|selpage")) PageHandle = handle;
        return key;
    }
    public static string Activate(Handle h, string expectedContext, bool activating = true)
    {
'@
$render = @'
        return h.TryValidate(out var err) ? h.Activate() : err;
    }
'@
$fixture = @'
}
class Test
{
'@
$tests = @'
    static string Render(int page, int count, bool partial = false)
    {
        var output = new StringBuilder();
        ServerHandles.PageHandle = null;
        var rows = Enumerable.Range(50 * page, count).Select(i => i.ToString()).ToList();
        if (Mode == "missing-row") rows[0] = null;
        AppendSelectionButtons(output, new ScreenWalker.TableItem
        {
            Page = page, Rows = rows, Truncated = partial,
            Table = new VisualElement { enabledInHierarchy = Mode != "disabled" }
        }, "players");
        return output.ToString();
    }

    static string Context(string html)
    {
        var match = System.Text.RegularExpressions.Regex.Match(html, "data-fm-command-context=\"([^\"]+)\"");
        return match.Success ? match.Groups[1].Value : null;
    }

    static int Main()
    {
        int failed = 0;
        Total = 103;
        foreach (var mode in new[]{"all","page","capped","one","empty","single","anchor-before","anchor-after","anchor-refused","range-before","range-after","clear","clear-before","clear-after","unavailable"})
        {
            Mode = mode;
            Writes = 0;
            Selected = [5,6];
            var fixture = new Fixture();
            string result;
            try
            {
                result = mode.StartsWith("clear") ? fixture.ClearRowSelection()
                    : mode == "page" ? fixture.SelectPageRows(2,50,3,3) : fixture.SelectAllRows();
            }
            catch (Exception ex) { result = ex.GetType().Name; }
            bool ok = mode switch
            {
                "all" or "range-after" => result == "103 selected" && Writes == 2 && Selected.Count == 103,
                "page" => result == "3 selected" && Writes == 2 && Selected.SequenceEqual(new[]{100,101,102}),
                "capped" => result == "5 selected" && Writes == 2,
                "one" => result == "1 selected" && Writes == 1,
                "empty" => result == "no rows" && Writes == 0,
                "single" => Writes == 0 && !result.Contains("selected"),
                "anchor-before" or "anchor-refused" => Writes == 1 && result == "2 selected" && Selected.SequenceEqual(new[]{5,6}),
                "anchor-after" or "range-before" => Writes == (mode == "anchor-after" ? 1 : 2) && result == "1 selected",
                "clear" or "clear-after" => Writes == 1 && result == "selection cleared" && Selected.Count == 0,
                "clear-before" => Writes == 1 && result == "2 still selected",
                _ => result.StartsWith("selected count unavailable")
            };
            Console.WriteLine($"mode={mode} writes={Writes} count={Selected.Count} response={result} pass={ok}");
            if (!ok) failed++;
        }
        foreach (var mode in new[]{"talk-starters","talk-middle","talk-gap","talk-pending","talk-none","penalty-all","penalty-refused"})
        {
            Mode = mode;
            Total = 20;
            Writes = 0;
            Selected = [5,6];
            var reply = new Fixture().SelectAllRows();
            bool ok = mode switch
            {
                "talk-starters" => reply == "11 selected" && Writes == 2 && Selected.SequenceEqual(Enumerable.Range(0,11)),
                "talk-middle" => reply == "9 selected" && Writes == 2 && Selected.SequenceEqual(Enumerable.Range(2,9)),
                "talk-gap" => reply == "10 selected" && Writes == 10 && !Selected.Contains(5),
                "penalty-all" => reply == "18 selected" && Writes == 18 && Selected.SequenceEqual(Enumerable.Range(0,20).Where(i => i != 8 && i != 10)),
                "penalty-refused" => reply == "4 selected" && Writes == 5 && Selected.SequenceEqual(Enumerable.Range(0,4)),
                _ => Writes == 0 && Selected.SequenceEqual(new[]{5,6})
            };
            Console.WriteLine($"mode={mode} writes={Writes} response={reply} pass={ok}");
            if (!ok) failed++;
        }
        foreach (var mode in new[]{"rendered","disabled","disabled-after-render","page-turn","new-body","shorter","longer","clamped","partial","missing-context","missing-row","empty-page","changed-total"})
        {
            Mode = mode;
            Writes = 0;
            Total = 103;
            StoredPage = 2;
            Selected = [5,6];
            string html = Render(2, mode == "empty-page" ? 0 : 3, mode == "partial");
            string context = Context(html);
            if (mode == "page-turn") StoredPage = 1;
            if (mode == "new-body") { StoredPage = 1; Render(1, 50); }
            if (mode == "shorter") Total = 95;
            if (mode == "longer") Total = 105;
            if (mode == "changed-total") { StoredPage = 1; html = Render(1, 50); context = Context(html); Total = 150 + 1; }
            if (mode == "clamped") StoredPage = 9;
            if (mode == "missing-context") context = null;
            if (mode == "disabled-after-render") ServerHandles.PageHandle.Table.enabledInHierarchy = false;
            string result = ServerHandles.PageHandle == null ? "omitted"
                : ServerHandles.Activate(ServerHandles.PageHandle, context);
            bool ok = mode switch
            {
                "rendered" or "clamped" => result == "3 selected" && Writes == 2 && Selected.SequenceEqual(new[]{100,101,102}),
                "disabled" => Writes == 0 && html == "" && ServerHandles.PageHandle == null,
                "disabled-after-render" => Writes == 0 && result == "That table is disabled." && Selected.SequenceEqual(new[]{5,6}),
                "partial" or "missing-row" or "empty-page" => Writes == 0 && !html.Contains("Select all on page"),
                _ => Writes == 0 && Selected.SequenceEqual(new[]{5,6})
            };
            Console.WriteLine($"page={mode} writes={Writes} response={result} pass={ok}");
            if (!ok) failed++;
        }
        return failed;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$selection,$between,$run,$render,$handle,$fixture,$buttons,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
