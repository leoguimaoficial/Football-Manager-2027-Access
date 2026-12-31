$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/fixture-headings-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$file, [string]$start, [string]$end) {
    $source = Get-Content -Raw (Join-Path $root "FM27Access.Plugin/$file")
    $from = $source.IndexOf($start)
    if ($from -lt 0) { throw "Missing source in $file" }
    $to = $source.IndexOf($end, $from)
    if ($to -lt 0) { throw "Missing endpoint in $file" }
    $source.Substring($from, $to - $from)
}
$played = Extract 'Adapters/CalendarFixturePresentation.cs' '    internal static bool? HasPlayed(' '    internal static string SelectionLabel('
$render = Extract 'Server/HtmlRenderer.cs' '    private static void RenderTable(StringBuilder' '    // The injury summary has no visible'
$grid = Extract 'Server/HtmlRenderer.cs' '    private static void RenderTableGrid(' '    // A multi-select table'
$pager = Extract 'Server/HtmlRenderer.cs' '    private static void StartTable(' '    // The column-summary block'
$read = Extract 'Server/ReadingView.cs' '    private static void RenderTable(StringBuilder' '    private static void RenderFixtureSchedule('
$read = $read.Substring(0, $read.IndexOf('    }', $read.IndexOf('        if (t.Footer is')) + 5)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/FixtureScheduleSections.cs" />
    <Compile Include="../../FM27Access.Navigation/TablePagerHtml.cs" />
    <Compile Include="../../FM27Access.Navigation/TablePaging.cs" />
    <Compile Include="../../FM27Access.Navigation/DropdownHtml.cs" />
    <Compile Include="../../FM27Access.Speech/TextFilters.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Text;
using System.Text.Json;
using FM27Access.Plugin.Contexts;
using FM27Access.Navigation;
using FM27Access.Plugin.Server;
using SI.Bindable;

namespace SI.Translation
{
    static class TranslationManager { public static string CurrentLanguage = "en"; }
}
namespace SI.Bindable
{
    class VisualElement
    {
        public object panel = new();
        public string name;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public T TryCast<T>() where T : class => this as T;
    }
    class SIVisible : VisualElement
    {
        public bool m_value;
        public Binder m_binder = new();
        public class Binder { public bool IsReady = true; }
    }
    class StreamedTable : VisualElement
    {
        public List<string> m_columnIDs = ["date","time","opposition","result"];
    }
}
namespace FM27Access.Plugin.Contexts
{
    class TableRow
    {
        public int DataIndex;
        public string GroupLabel;
        public bool? FixturePlayed;
        public bool HasAdviceReason = false;
        public List<string> Cells = new();
    }
}
namespace FM27Access.Plugin.Adapters
{
    static class CalendarFixturePresentation
    {
        internal static bool IsTable(VisualElement table) => table.name == "FixturesTable";
'@
$models = @'
    }
}
namespace FM27Access.Plugin.Server
{
    static class DocumentLanguage { public static string FromNative(string lang) => lang; }
    static class ScreenWalker
    {
        internal sealed class Header { public string Text; }
        internal sealed class TableItem
        {
            public List<TableRow> Rows = new();
            public List<Header> Headers = new();
            public int[] DisplayOrder = null;
            public bool FooterPending = false, Truncated = false;
            public List<List<string>> Footer = null;
            public VisualElement Table;
            public int Page, PageCount;
            public string Caption = null;
        }
    }
    static class ElementBridge
    {
        public static bool IsVisibleInHierarchy(VisualElement element) => true;
        public static bool IsInPanel(VisualElement element, string name) => false;
    }
    static class SetPieceTakers { public static bool TryRenderTable(StringBuilder sb, ScreenWalker.TableItem table) => false; }
    static class SetPieceFrequencies { public static bool TryRenderTable(StringBuilder sb, ScreenWalker.TableItem table) => false; }
    static class ShuffleDraftSurface { public static string GroupTableName(VisualElement table) => null; }
    static class ServerText
    {
        public static string Escape(string text) => System.Net.WebUtility.HtmlEncode(text);
        public static string EscapeText(string text) => Escape(text);
        public static void LogBackground(string text) { }
    }
    static class ServerHandles
    {
        public class TablePageHandle { public string TablePath; public int Delta, PageCount; }
        public static string RegisterKey(TablePageHandle handle, string id) => id;
        public static string IdentityPath(VisualElement table) => "calendar";
    }
    static class LiveValues { public static string AllocateId(string id) => id.Replace('|','-'); }
    static class HtmlRenderer
    {
        const string TableNotLoadedNote = "Not loaded";
        const string ProvisionalComment = "<!--fm-provisional-->";
        static void DescribeInjurySummary(ScreenWalker.TableItem table) { }
        static void AppendSelectionButtons(StringBuilder sb, ScreenWalker.TableItem table, string path) { }
        static List<int> ToggleColumns(List<TableRow> rows) => [];
        static int DisclosureColumnIndex(List<TableRow> rows) => -1;
        static bool IsBlankHeader(string text) => string.IsNullOrWhiteSpace(text);
        static int[] ColumnOrder(ScreenWalker.TableItem table) => table.DisplayOrder;
        static void RenderHeader(StringBuilder sb, ScreenWalker.Header h, string path, int index, string group = null)
            => sb.Append("<th scope=\"col\">").Append(h.Text).Append("</th>");
        static string AriaLabelAttr(string text) => text == null ? "" : " aria-label=\"" + ServerText.Escape(text) + "\"";
        static string RowLabel(TableRow row) => "";
        static string RowIdentity(TableRow row) => "";
        static string JoinNonEmpty(string a, string b) => a + b;
        static void RenderCell(StringBuilder sb, VisualElement table, string path, int index, int c, TableRow row, string text, string label, string header, string descriptionId = null)
            => sb.Append(ServerText.Escape(text));
        static void RenderItem(StringBuilder sb, string item) => sb.Append(item);
        public static string Render(ScreenWalker.TableItem table) { var sb = new StringBuilder(); RenderTable(sb, table); return sb.ToString(); }
'@
$reader = @'
    }
    static class ReadingView
    {
        static string Clean(string text) => text;
        static string CellText(string text) => text;
        static string RenderCellItems(List<string> texts) => string.Join(" ", texts);
        public static string Render(ScreenWalker.TableItem table) { var sb = new StringBuilder(); RenderTable(sb, table); return sb.ToString(); }
'@
$tests = @'
    }
    static class Program
    {
        static object Case(string name, int past, int future, int page, string time, string lang, int pending = -1)
        {
            SI.Translation.TranslationManager.CurrentLanguage = lang;
            var table = new StreamedTable { name = "FixturesTable" };
            var data = new ScreenWalker.TableItem { Table = table, Page = page, PageCount = TablePaging.PageCount(past + future, 50) };
            foreach (var header in new[] {"Date","Time","Opposition","Result"}) data.Headers.Add(new() { Text = header });
            var (start, count) = TablePaging.Window(past + future, 50, page);
            for (int i = start; i < start + count; i++)
            {
                bool played = i < past;
                var result = new SIVisible { m_value = played };
                if (played || i % 2 == 0) result.hierarchy.Add(new() { name = "SIEnabledIsNotDuringMatch" });
                if (pending == i || pending == -2) result.m_binder.IsReady = false;
                var content = new VisualElement();
                content.hierarchy.Add(result);
                var cell = new VisualElement();
                cell.hierarchy.Add(content);
                data.Rows.Add(new TableRow { DataIndex = i, GroupLabel = i == start ? "August" : null,
                    FixturePlayed = Adapters.CalendarFixturePresentation.HasPlayed(table, [new(),new(),new(),cell]),
                    Cells = ["Day " + (i + 1), played ? "15:00" : time, "Opponent " + (i + 1), played ? "2 - 1" : ""] });
            }
            return new {name, past, future, page, time, lang, pending, html = HtmlRenderer.Render(data), text = ReadingView.Render(data)};
        }
        public static void Main()
        {
            var results = new[] {Case("mixed",7,38,0,"15:00","en"), Case("unknown-time",7,38,0,"","en"),
                Case("portuguese",7,38,0,"","pt"), Case("played-only",7,0,0,"","en"), Case("upcoming-only",0,38,0,"","en"),
                Case("page-one",50,3,0,"","en"), Case("page-two",50,3,1,"","en"), Case("page-mixed",49,4,0,"","en"),
                Case("pending",7,38,0,"","en",0), Case("pending-upcoming",7,38,0,"","pt",7),
                Case("pending-only-played",7,0,0,"","en",2), Case("pending-only-upcoming",0,38,0,"","en",12),
                Case("all-pending",7,38,0,"","en",-2), Case("empty",0,0,0,"","en")};
            Console.WriteLine(JsonSerializer.Serialize(results));
        }
    }
}
namespace FM27Access.Speech
{
    static class Degrade
    {
        public const string Unavailable = "Unavailable", Unreadable = "Unreadable";
        public static void Note(string message) { }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$played,$models,$render,$grid,$pager,$reader,$read,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
