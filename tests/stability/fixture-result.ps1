$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/fixture-result-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Read-Method($path, $startMarker, $endMarker) {
    $source = Get-Content -Raw (Join-Path $root "FM27Access.Plugin/$path")
    $start = $source.IndexOf($startMarker)
    $end = $source.IndexOf($endMarker, $start)
    if ($start -lt 0 -or $end -le $start) { throw "Missing $startMarker" }
    $source.Substring($start, $end - $start)
}
$select = Read-Method 'Contexts/FixtureScheduleContext.cs' '    public bool SelectRow(' '    /// <summary>'
$activate = Read-Method 'Server/ServerHandles.cs' '        private string ActivateAfterHarvest()' '        // Re-realises the cell'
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
using static Fixture;
namespace UnityEngine { record struct Rect(float width); }
namespace Il2CppSystem { class Object { public int Pointer => 1; } }
namespace SI.UI
{
    class VirtualisedList(int pointer)
    {
        public object Controller => pointer == 1 ? this : null;
        public bool IsItemSelectable(int index) => Mode != "disabled";
        public void SetSelection(int index)
        {
            Calls++;
            if (Mode == "before") throw new InvalidOperationException();
            Selected = Mode != "refused";
            if (Mode == "after") throw new InvalidOperationException();
        }
    }
}
static class Degrade { public static void Note(string note) {} }
static class ServerText { public static string Clean(string value) => value; }
static class MainThreadDispatcher { public static string Invoke(Func<string> action) => action(); }
enum ElementClassification { Button }
static class ElementBridge
{
    public static Element CreateAdapter(Element element, ElementClassification type) => element;
}
class Element : Il2CppSystem.Object
{
    public bool CanActivate => true;
    public UnityEngine.Rect worldBound => new(10);
    public string GetAnnouncement() => "";
    public void Activate() => throw new InvalidOperationException();
}
static class FixtureHistorySelection
{
    public static (string Reference, int Index)? Read(Element list)
        => (Mode == "foreign" ? "other" : "fixture", Mode == "wrong-index" ? 4 : 3);
}
namespace Contexts
{
    class FixtureScheduleContext(Element list, string[] keys)
    {
        Element _list => list;
        Element FindChildOfType(Element item, string type) => item;
        Element FindRowByDataIndex(SI.UI.VirtualisedList vl, int index) => list;
        Element FindCellElement(Element row, string key) => row;
        string FirstVisibleText(Element cell) => Mode == "label" ? throw new InvalidOperationException() : "Match";
        public Element RealizeControl(int row, string key) => keys.Length == 0 ? list : null;
        public int ScrollToRowPending(int row) => 0;
        public bool MatchesRowIdentity(int row, string id) => Calls == 0 || Mode != "replaced";
        public class Cell { public bool On; }
        public class Row { public List<Cell> Cells = new(); }
        public Row ReadRow(int row)
        {
            Frames++;
            if (Mode == "read" && Frames == 1) throw new InvalidOperationException();
            return new() {Cells = {new() {On = Selected && (Mode != "late" || Frames > 2)}}};
        }
'@
$middle = @'
    }
}
class Fixture
{
    public static int Calls, Frames;
    public static bool Selected;
    public static string Mode;
    readonly Element List = new();
    readonly string ColumnKey = "Selected", NativeIdentity = "fixture";
    readonly int Row = 3;
    const int RealizeBudgetMs = 300, RealizeStepMs = 1, StableFrames = 4, SelectionConfirmBudgetMs = 300;
    bool TryValidate(out string error)
    {
        error = Mode == "screen" && Calls > 0 ? "Screen changed." : null;
        return error == null;
    }
'@
$cases = @'
    static int Main()
    {
        int errors = 0;
        foreach (var mode in new[]{"normal","after","label","read","late","refused","before","foreign","wrong-index","replaced","disabled","screen"})
        {
            Mode = mode;
            Calls = Frames = 0;
            Selected = false;
            string result;
            try { result = new Fixture().ActivateAfterHarvest(); }
            catch (Exception ex) { result = ex.GetType().Name; }
            bool confirmed = mode is "normal" or "after" or "label" or "read" or "late";
            bool ok = result.StartsWith("Selected") == confirmed && !result.Contains("Exception")
                && Calls == (mode == "disabled" ? 0 : 1) && (!confirmed || Frames >= StableFrames)
                && (mode != "label" || result == "Selected");
            Console.WriteLine($"mode={mode} calls={Calls} reads={Frames} result={result} pass={ok}");
            if (!ok) errors++;
        }
        return errors;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$select,$middle,$activate,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
