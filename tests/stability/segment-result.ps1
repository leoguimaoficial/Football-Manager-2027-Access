$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/segment-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('        public override string SetSegment(int opt)')
$end = $source.IndexOf('        // Re-realises (scrolls in) the virtualised cell', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing segmented cell action.' }
$segment = $source.Substring($start, $end - $start)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Adapters/SegmentedToggleAdapter.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Adapters;
using static Fixture;
using Adapters = FM27Access.Plugin.Adapters;
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        public string name, Type = "VisualElement";
        public bool enabledInHierarchy = true;
        public int Pointer;
        public VisualElement GetIl2CppType() => this;
        public string Name => Type;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public (int width,int height) worldBound => (10,10);
        public Style resolvedStyle = new();
        public class Style { public Color backgroundColor = new(); }
        public class Color { public float a; }
    }
}
namespace FM27Access.Plugin.Adapters
{
    static class ElementBridge { public static bool IsVisible(VisualElement item) => true; }
    class PluginAdapterBase(VisualElement element)
    {
        protected VisualElement Element => element;
        public VisualElement BackingElement => element;
        public virtual string Role => "";
        public virtual bool CanActivate => false;
        public virtual string GetLabel() => "";
        public virtual string GetState() => "";
        public virtual string GetAnnouncement() => "";
        public virtual void Activate() {}
    }
    class ButtonAdapter(VisualElement item) : PluginAdapterBase(item)
    {
        public override void Activate()
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode == "replaced") Replaced = true;
            if (Mode == "screen") Changed = true;
            if (Mode is "unchanged" or "late") return;
            if (Mode == "reordered") Frame.hierarchy.Reverse();
            if (Mode != "both") First.resolvedStyle.backgroundColor.a = 0;
            if (Mode != "neither") Element.resolvedStyle.backgroundColor.a = 1;
            if (Mode == "after") throw new InvalidOperationException("after");
        }
    }
}
static class MainThreadDispatcher
{
    public static T Invoke<T>(Func<T> action)
    {
        if (Mode == "late" && Clicks == 1 && ++Reads == 2)
        {
            First.resolvedStyle.backgroundColor.a = 0;
            Second.resolvedStyle.backgroundColor.a = 1;
        }
        return action();
    }
}
static class ServerText
{
    public static bool IsDisabled(PluginAdapterBase item) => !item.BackingElement.enabledInHierarchy;
    public static void LogBackground(string msg) { }
}
class ClassificationCache { }
static class Contexts
{
    public class TableContext
    {
        public TableContext(VisualElement table, ClassificationCache cache) { }
        public SegmentedToggleAdapter RealizeCellElement(int row, int col, int index, bool scroll = true)
            => new(Frame);
        public bool MatchesRowIdentity(int index, string expected) => !Replaced;
    }
}
abstract class Base { public abstract string SetSegment(int opt); }
class Fixture : Base
{
    public static string Mode;
    public static int Clicks, Reads;
    public static bool Replaced, Changed;
    public static VisualElement Frame, First, Second;
    readonly VisualElement Table = new();
    readonly int Row = 0, Col = 1, ElementIndex = 0;
    readonly string NativeRowIdentity = "one";
    const int RealizeBudgetMs = 300, RealizeStepMs = 1, ConfirmBudgetMs = 300;
    bool TryValidate(out string error) { error = Changed ? "Screen changed." : null; return !Changed; }
'@
$tests = @'
    static int Main()
    {
        int errors = 0;
        foreach (var mode in new[] {"normal","already","late","after","before","unchanged","replaced","screen","disabled","both","neither","reordered"})
        {
            Mode = mode; Clicks = Reads = 0; Replaced = Changed = false;
            First = new() {name="PositionInstructionsButton", Type="SIButton",Pointer=1};
            Second = new() {name="PersonalisedInstructionsButton", Type="SIButton",Pointer=2};
            First.resolvedStyle.backgroundColor.a = 1;
            Second.enabledInHierarchy = mode != "disabled";
            Frame = new() {Pointer=3};
            foreach (var child in new[] {First,Second}) Frame.hierarchy.Add(new() {hierarchy={child}});
            string result;
            try { result = new Fixture().SetSegment(mode == "already" ? 0 : 1); }
            catch (Exception e) { result = e.GetType().Name; }
            bool confirmed = mode is "normal" or "already" or "late" or "after";
            bool ok = (result == "ok") == confirmed && !result.Contains("Exception") &&
                Clicks == (mode is "already" or "disabled" ? 0 : 1);
            Console.WriteLine($"mode={mode} clicks={Clicks} result={result} pass={ok}");
            if (!ok) errors++;
        }
        return errors;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$segment,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
