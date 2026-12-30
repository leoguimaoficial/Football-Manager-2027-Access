$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/Features/SetPieceFrequencies.cs')
$work = Join-Path $root ('artifacts/routine-frequency-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    internal static List<VisualElement> CollectRows(')
if ($start -lt 0) { throw 'Cannot locate routine frequency handle.' }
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
using SI.Bindable;
class VisualElement
{
    public int Pointer;
    public bool visible = true, enabledInHierarchy = true;
    public object panel = new object();
    public string type = "container";
    public T Cast<T>() where T : class => (T)(object)this;
    public T TryCast<T>() where T : class => this as T;
    public VisualElement GetIl2CppType() => this;
    public string Name => type;
    public Tree hierarchy = new();
    public class Tree : List<VisualElement> { public int childCount => Count; }
}
class TextElement : VisualElement { public string text; }
namespace SI.Bindable
{
    class SICheckBox : VisualElement
    {
        public bool value;
        public Action click;
        public SICheckBox() { type = "SICheckBox"; }
        public void SimulateCheckboxClick() => click();
        public string Cleanup;
        public void SetValueWithoutNotify(bool state)
        {
            if (Cleanup == "before") throw new InvalidOperationException("before");
            value = state;
            if (Cleanup == "after") throw new InvalidOperationException("after");
        }
    }
}
static class ElementBridge
{
    public static bool IsVisible(VisualElement element) => element.visible;
    public static bool IsVisibleInHierarchy(VisualElement element) => element.visible;
}
static class ServerText
{
    public static string Clean(string text) => text;
    public static void LogBackground(string message) { }
}
static class Degrade { public static void Note(string message) { } }
static class ServerHandles
{
    internal abstract class Handle
    {
        public abstract bool TryValidate(out string error);
        public abstract string Activate();
    }
}
static class SetPieceFrequencies
{
    const int RowSearchDepth = 60;
'@
$tests = @'
static class Program
{
    static int Main()
    {
        int errors = 0;
        foreach (var mode in new[] { "normal", "committed", "before", "unchanged", "selected", "disabled", "rebound", "detached", "replaced",
            "cleanup-after", "cleanup-before", "ambiguous", "empty" })
        {
            int clicks = 0;
            var table = new VisualElement { Pointer = 1 };
            var row = new VisualElement { type = "TableRowNavigatable", Pointer = 2 };
            var name = new TextElement { text = "Our routine" };
            var old = new SICheckBox { value = mode is not ("selected" or "empty"), Pointer = 3,
                Cleanup = mode == "cleanup-after" ? "after" : mode == "cleanup-before" ? "before" : null };
            var target = new SICheckBox { value = mode == "selected", enabledInHierarchy = mode != "disabled", Pointer = 4 };
            var other = new SICheckBox { Pointer = 5, value = mode == "ambiguous" };
            row.hierarchy.AddRange([name, old, target, other]);
            table.hierarchy.Add(row);
            target.click = () =>
            {
                clicks++;
                if (mode == "before") throw new InvalidOperationException("before");
                if (mode == "unchanged") return;
                target.value = true;
                if (mode == "rebound") name.text = "Other routine";
                if (mode == "detached") table.panel = null;
                if (mode == "replaced") row.hierarchy[2] = new SICheckBox { Pointer = 6 };
                if (mode == "committed") throw new InvalidOperationException("after");
            };
            var handle = new SetPieceFrequencyHandle { Table = table, Row = 0, Col = 1, Routine = name.text, Option = "Average" };
            string result;
            try { result = handle.Activate(); }
            catch (Exception ex) { result = ex.GetType().Name; }
            bool changed = mode is "normal" or "committed" or "selected" or "cleanup-after";
            bool ok = result.StartsWith("Activated") == changed && old.value == (!changed && mode != "empty")
                && clicks == (mode is "disabled" or "selected" or "ambiguous" or "empty" ? 0 : 1)
                && (changed || !result.Contains("Exception") && !result.Contains("did not apply"));
            if (mode == "cleanup-before") ok &= result.Contains("Reopen") && target.value;
            if (mode == "ambiguous") ok &= other.value && !target.value;
            Console.WriteLine($"{mode}: {result} clicks={clicks} old={old.value} pass={ok}");
            if (!ok) errors++;
        }
        return errors;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$source.Substring($start),$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
