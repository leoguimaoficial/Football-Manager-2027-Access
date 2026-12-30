$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/match-stat-reader-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/MatchStatsTableReader.cs" />
    <Compile Include="../../FM27Access.Navigation/MatchStatsHtml.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Server;
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        public string name;
        public bool visible = true;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public T TryCast<T>() where T:class => this as T;
        public T Cast<T>() where T:class => this as T;
        public VisualElement Add(VisualElement child) { hierarchy.Add(child); return child; }
    }
    class TextElement : VisualElement
    {
        public string text;
        public TextElement(string text) { this.text = text; }
    }
}
namespace FM27Access.Plugin.Server
{
    static class ElementBridge { public static bool IsVisible(VisualElement el) => el.visible; }
}
namespace FM27Access.Speech
{
    static class TextFilters { public static string CleanForDisplay(string text) => text; }
    static class Log { public static void Warn(string text) {} }
}
class Test
{
    static VisualElement Row(VisualElement content, string label)
    {
        var row = content.Add(new VisualElement { name = "ShotsRow" });
        var text = row.Add(new VisualElement { name = "TextBlock" });
        text.Add(new VisualElement()).Add(new TextElement("15"));
        text.Add(new TextElement(label));
        text.Add(new VisualElement()).Add(new TextElement("8"));
        return text;
    }
    static int Main()
    {
        int failures = 0;
        foreach (var mode in new[] {"normal", "hidden-label", "hidden-home", "hidden-row", "hidden-team",
            "hidden-cell", "extra-side", "missing-value", "extra-label", "ratio", "missing-team"})
        {
            var frame = new VisualElement();
            if (mode == "hidden-team")
                frame.Add(new VisualElement { name = "HomeTeam", visible = false }).Add(new TextElement("Former"));
            if (mode != "missing-team")
                frame.Add(new VisualElement { name = "HomeTeam" }).Add(new TextElement("Porto"));
            frame.Add(new VisualElement { name = "AwayTeam" }).Add(new TextElement("Braga"));
            var content = frame.Add(new VisualElement { name = "Content" });
            var first = Row(content, "Shots");
            Row(content, "Passes");
            Row(content, "Goals");
            if (mode == "hidden-label") first.hierarchy.Insert(0, new TextElement("Former label") { visible = false });
            if (mode == "hidden-home") first.hierarchy[0].hierarchy.Insert(0, new TextElement("Former value") { visible = false });
            if (mode == "hidden-row") { Row(content, "Former"); content.hierarchy.Last().visible = false; }
            if (mode == "hidden-cell") first.hierarchy.Insert(0, new VisualElement { visible = false });
            if (mode == "extra-side") first.Add(new VisualElement()).Add(new TextElement("Other"));
            if (mode == "missing-value") first.hierarchy[2].hierarchy.Clear();
            if (mode == "extra-label") first.Add(new TextElement("Other"));
            if (mode == "ratio")
            {
                first.hierarchy[0].hierarchy.Clear();
                first.hierarchy[0].Add(new TextElement("50%"));
                first.hierarchy[0].Add(new TextElement("15 / 30"));
            }
            var table = MatchStatsTableReader.TryRead(frame);
            bool expected = mode is not ("extra-side" or "missing-value" or "extra-label");
            bool pass = MatchStatsTableReader.IsStatsTableFrame(frame) && (table != null) == expected;
            if (table != null)
                pass &= table.Rows.Count == 3 && table.HomeTeam == (mode == "missing-team" ? "" : "Porto")
                    && table.AwayTeam == "Braga" && table.Rows[0].Label == "Shots"
                    && table.Rows[0].Home == (mode == "ratio" ? "15 / 30 (50%)" : "15") && table.Rows[0].Away == "8";
            Console.WriteLine($"{mode}: count={table?.Rows.Count} team={table?.HomeTeam} first={table?.Rows[0].Home} pass={pass}");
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
