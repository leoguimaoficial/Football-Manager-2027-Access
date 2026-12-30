$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Contexts/TableContext.cs')
$server = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/many-selection-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract($text, $from, $to) {
    $start = $text.IndexOf($from)
    if ($start -lt 0) { throw 'Missing selection code.' }
    $end = $text.IndexOf($to, $start)
    if ($end -lt 0) { throw 'Missing selection boundary.' }
    $text.Substring($start, $end - $start)
}
$selection = Extract $source '    private static int SelectedCount(' '    /// Re-realises a single interactive element'
$reply = Extract $server '        private string SelectDisclosure(' '        // Choose an option of a two-option'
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
using static Program;
namespace Il2CppSystem
{
    class Object { public IntPtr Pointer => IntPtr.Zero; }
}
namespace SI.UI
{
    class Selection<T>
    {
        public int Count
        {
            get
            {
                if (Clicks > 0 && Mode == "count-once" && ++Reads == 1)
                    throw new InvalidOperationException("count");
                return Selected;
            }
        }
        public U Cast<U>() => (U)(object)this;
    }
    class VirtualisedList
    {
        public VirtualisedList(IntPtr ptr) { }
        public enum SelectionModes { Many, One, ExactlyOne, AtLeastOne }
        public SelectionModes SelectionMode => Mode == "changed-mode" ? SelectionModes.Many
            : Mode == "mode-on-retry" && Reads > 0 ? SelectionModes.AtLeastOne : Disclosure
            ? (Mode == "exact" ? SelectionModes.ExactlyOne : SelectionModes.One) : SelectionModes.Many;
        public List<int> SelectionInternal
        {
            get
            {
                if (Mode == "detached" || Mode == "unreadable-index" || (Mode == "detached-many" && Clicks > 0)) return null;
                if (Clicks > 0 && Mode == "disposed" && ++Reads == 1)
                    throw new ObjectDisposedException("list");
                if (Clicks > 0 && Mode is "index-once" or "mode-on-retry" && ++Reads == 1)
                    throw new InvalidOperationException("selection");
                if (Clicks > 0 && Mode == "index-error")
                {
                    Reads++;
                    throw new InvalidOperationException("selection");
                }
                if (Disclosure) return new() { SelectedIndex };
                return Rows;
            }
        }
        public bool IsItemSelectable(int index) => Mode != "disabled";
        public Selection<int> Selection => Mode == "unavailable" ? null : new();
        public VirtualisedList Controller => this;
        public void UpdateSelection(bool toggle, bool range, int index)
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Disclosure)
            {
                if (Mode is not ("refused" or "late")) SelectedIndex = index;
                if (Mode == "after") throw new InvalidOperationException("after");
                return;
            }
            if (Mode != "unchanged")
            {
                if (Mode == "wrong-removal") Rows.Remove(0);
                else if (Mode == "remove") Rows.Remove(index);
                else Rows.Add(Mode == "other-row" ? 2 : index);
                Selected = Rows.Count + (Mode == "count-disagrees" ? 1 : 0);
            }
            if (Mode == "after") throw new InvalidOperationException("after");
        }
    }
}
static class Speech { public static class Degrade { public static void Note(string message) {} } }
static class ServerText { public static void LogBackground(string message) {} }
static class ElementBridge { public static bool IsInPanel(object owner, string panel) => true; }
namespace Contexts
{
    class TableContext
    {
        public string name = "playertable";
        public string SelectionLabel = "Player";
        readonly TableContext _container;
        public TableContext() { _container = this; }
        Il2CppSystem.Object GetVirtualisedList() => new();
        int RowCount() => 3;
        TableContext FindRowByDataIndex(int index) => this;
        public bool MatchesRowIdentity(int index, string expected) => expected == null;
        TableContext ReadRow(int index) => Disclosure && Mode == "label" ? throw new InvalidOperationException("label") : this;
        TableContext BuildRowModel(TableContext row, int index) => row;
        object CollectColumnCells(TableContext row) => row;
        string BuildSelectionLabel(object cells, object model)
            => Mode == "label" ? throw new InvalidOperationException("label") : "Player";
'@
$between = @'
    }
}
class Program
{
    public static int Clicks, Selected, Reads;
    public static List<int> Rows;
    public static bool Disclosure;
    public static int SelectedIndex;
    public static string Mode;
    readonly string NativeRowIdentity = null;
    readonly int Row = 1;
    bool TryValidate(out string error) { error = null; return true; }
'@
$test = @'
    static int Main()
    {
        int failures = 0;
        foreach (var mode in new[] { "add","remove","after","before","label","unchanged","unavailable","disabled","other-row","index-error","unreadable-index","wrong-removal","already-selected","count-disagrees","detached-many","index-once","count-once","mode-on-retry","disposed" })
        {
            Mode = mode; Clicks = 0; Selected = 1; Reads = 0;
            Rows = new() { mode is "remove" or "already-selected" ? 1 : 0 };
            if (mode == "wrong-removal") { Rows.Add(1); Selected = 2; }
            var test = new Program();
            string result;
            try { result = test.ToggleManyRow(new Contexts.TableContext()); }
            catch (Exception e) { result = e.GetType().Name; }
            bool applied = mode is "add" or "remove" or "after" or "label" or "index-once" or "count-once";
            bool ok = mode == "disabled" ? Clicks == 0 && result.Contains("no longer available")
                : Clicks == 1 && (applied ? result.StartsWith("Activated") && result.EndsWith(mode == "remove" ? "unchecked" : "checked")
                : result.Contains("could not be confirmed"));
            if (mode is "mode-on-retry" or "disposed") ok &= Reads == 1;
            if (mode == "index-error") ok &= Reads == 2;
            Console.WriteLine($"mode={mode} count={Selected} clicks={Clicks} reads={Reads} result={result} pass={ok}");
            if (!ok) failures++;
        }
        Disclosure = true;
        foreach (var mode in new[]{"normal","exact","after","before","refused","label","detached","disabled","changed-mode","invalid","index-once","index-error","mode-on-retry","disposed"})
        {
            Mode = mode; Clicks = 0; SelectedIndex = 0; Reads = 0;
            string label = null;
            bool confirmed = false, threw = false;
            try { confirmed = new Contexts.TableContext().SelectRow(mode == "invalid" ? 3 : 1, out label); }
            catch (Exception) { threw = true; }
            bool expected = mode is "normal" or "exact" or "after" or "label" or "index-once";
            bool ok = !threw && confirmed == expected && Clicks == (mode is "disabled" or "changed-mode" or "invalid" ? 0 : 1)
                && (!expected || SelectedIndex == 1) && (mode != "label" || label == null);
            if (mode is "mode-on-retry" or "disposed") ok &= Reads == 1;
            if (mode == "index-error") ok &= Reads == 2;
            Console.WriteLine($"mode={mode} selected={SelectedIndex} clicks={Clicks} reads={Reads} confirmed={confirmed} threw={threw} pass={ok}");
            if (!ok) failures++;
        }
        Mode = "late"; Clicks = 0; SelectedIndex = 0;
        bool issued = new Contexts.TableContext().IssueRowSelection(1, out var list);
        bool pending = issued && Clicks == 1 && list.SelectionInternal[0] == 0;
        Console.WriteLine($"history pending={pending} calls={Clicks}");
        if (!pending) failures++;
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$selection,$between,$reply,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
