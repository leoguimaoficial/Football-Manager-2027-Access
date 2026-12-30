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
$reply = Extract $server '        private string ToggleManyRow(' '        // Choose an option of a two-option'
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
        public int Count => Selected;
        public U Cast<U>() => (U)(object)this;
    }
    class VirtualisedList
    {
        public VirtualisedList(IntPtr ptr) { }
        public enum SelectionModes { Many, One }
        public SelectionModes SelectionMode => SelectionModes.Many;
        public Selection<int> Selection => Mode == "unavailable" ? null : new();
        public VirtualisedList Controller => this;
        public void UpdateSelection(bool toggle, bool range, int index)
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode != "unchanged") Selected += Mode == "remove" ? -1 : 1;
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
        TableContext ReadRow(int index) => this;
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
    public static int Clicks, Selected;
    public static string Mode;
    readonly int Row = 1;
'@
$test = @'
    static int Main()
    {
        int failures = 0;
        foreach (var mode in new[] { "add","remove","after","before","label","unchanged","unavailable" })
        {
            Mode = mode; Clicks = 0; Selected = 1;
            var test = new Program();
            string result;
            try { result = test.ToggleManyRow(new Contexts.TableContext()); }
            catch (Exception e) { result = e.GetType().Name; }
            bool applied = mode is "add" or "remove" or "after" or "label";
            bool ok = Clicks == 1 && (applied ? result.StartsWith("Activated") && result.EndsWith(mode == "remove" ? "unchecked" : "checked")
                : result.Contains("could not be confirmed"));
            Console.WriteLine($"mode={mode} count={Selected} clicks={Clicks} result={result} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$selection,$between,$reply,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
