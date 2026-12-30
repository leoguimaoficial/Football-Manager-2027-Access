$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/position-picker-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/PositionPicker.cs" />
    <Compile Include="../../FM27Access.Navigation/PitchNavigation.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Server;
using FM27Access.Navigation;
namespace UnityEngine.UIElements
{
    class VisualElement : IAccessibleElement
    {
        public string name;
        public bool visible = true;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public Type GetIl2CppType() => GetType();
    }
    class FMPitchIndicator : VisualElement {}
    class SIButton : VisualElement {}
}
namespace FM27Access.Navigation
{
    interface IAccessibleElement {}
    enum ElementClassification { Button }
}
namespace FM27Access.Speech
{
    static class Degrade { public static void Note(string text) {} }
}
namespace FM27Access.Plugin.Adapters
{
    static class PitchPositionAdapter
    {
        public static bool IsPitchPositionButton(VisualElement el) => el is SIButton;
    }
}
namespace FM27Access.Plugin.Server
{
    static class ElementBridge
    {
        public static IAccessibleElement CreateAdapter(VisualElement el, ElementClassification kind) => el;
        public static bool IsVisibleInHierarchy(VisualElement el) => el.visible;
        public static bool IsVisible(VisualElement el) => el.visible;
    }
}
class Test
{
    static FMPitchIndicator Slot(string name, bool visible = true)
    {
        var slot = new FMPitchIndicator { name = name, visible = visible };
        slot.hierarchy.Add(new SIButton());
        return slot;
    }
    static int Main()
    {
        int failures = 0;
        foreach (var test in new[] {"normal", "hidden-slot", "hidden-button", "duplicate-slot", "unknown-slot", "duplicate-button", "unnamed", "empty"})
        {
            var pitch = new VisualElement();
            var dc = Slot("DC");
            pitch.hierarchy.Add(dc);
            pitch.hierarchy.Add(Slot("DCR"));
            if (test == "hidden-slot") pitch.hierarchy.Add(Slot("DC", false));
            if (test == "hidden-button") dc.hierarchy.Insert(0, new SIButton { visible = false });
            if (test == "duplicate-slot") pitch.hierarchy.Add(Slot("DC"));
            if (test == "unknown-slot") pitch.hierarchy.Add(Slot("X"));
            if (test == "unnamed") pitch.hierarchy.Add(Slot(""));
            if (test == "duplicate-button") dc.hierarchy.Add(new SIButton());
            if (test == "empty") pitch.hierarchy.Add(new FMPitchIndicator { name = "GK" });
            var result = PositionPicker.ReadToggles(pitch);
            bool fallback = test is "duplicate-slot" or "unknown-slot" or "unnamed" or "duplicate-button";
            bool pass = fallback ? result.Count == 0 : result.Count == 2 && result.TryGetValue("DC", out var target)
                && ReferenceEquals(target, dc.hierarchy.Last()) && result.ContainsKey("DCR");
            Console.WriteLine($"{test}: controls={result.Count} pass={pass}");
            if (!pass) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
