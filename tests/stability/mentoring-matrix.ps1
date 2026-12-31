$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/mentoring-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/MentoringDiagram.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Server;
using SI.Bindable;
using SI.Bindable.Bindings;
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        static int counter;
        public int Pointer = ++counter;
        public string name;
        public bool visible = true;
        public Children hierarchy = new();
        public class Children : List<VisualElement>
        {
            public int childCount => Count;
            public VisualElement parent;
        }
        public VisualElement Add(VisualElement child)
        {
            hierarchy.Add(child);
            child.hierarchy.parent = this;
            return child;
        }
        public T TryCast<T>() where T:class => this as T;
        public TypeView GetIl2CppType() => new(this is TextElement ? "SIText" : "Container");
        public record TypeView(string Name);
    }
    class TextElement : VisualElement
    {
        public string text;
        public TextElement(string caption) { text = caption; }
    }
}
namespace SI.Bindable.Bindings
{
    record struct Key(IReadOnlyNode Node, int? Value = null);
}
namespace SI.Bindable
{
    class IReadOnlyNode
    {
        public string Name;
        public List<IReadOnlyNode> Children = new();
        public Key Key;
        public IReadOnlyNode(string name, int? value = null)
        {
            Name = name;
            Key = new Key(this, value);
        }
        public IReadOnlyNode Add(string name, int? value = null)
        {
            var child = new IReadOnlyNode(name, value);
            Children.Add(child);
            return child;
        }
    }
    class BindingRemapper : VisualElement { public Key Key; }
    class BindingVariables : VisualElement { public Key Key; }
    class BindingSubsystem
    {
        public bool TryGetNode(ref Key key, out IReadOnlyNode node) { node = key.Node; return node != null; }
        public SI.Core.NumericTypedValue Get(ref Key key)
            => key.Value is int number ? new SI.Core.NumericTypedValue { Value = number } : null;
    }
}
namespace SI.Core
{
    class NumericTypedValue
    {
        public int Value;
        public T TryCast<T>() where T:class => this as T;
    }
    static class GameSubsystems
    {
        public static T Get<T>() where T:new() => new T();
    }
}
namespace FM27Access.Navigation
{
    interface IAccessibleElement
    {
        bool CanActivate { get; }
        string GetLabel();
    }
}
namespace FM27Access.Speech
{
    static class Log { public static void Warn(string text) => throw new Exception(text); }
    static class Degrade
    {
        public const string Unavailable = "Unavailable", Unreadable = "Unreadable";
        public static void Note(string text) {}
    }
}
namespace FM27Access.Plugin.Adapters
{
    static class SITextLink
    {
        public static bool HasLink(string text) => text?.StartsWith("<link", StringComparison.Ordinal) == true;
        public static List<FM27Access.Navigation.IAccessibleElement> ReadParts(VisualElement element) => null;
    }
}
namespace FM27Access.Plugin.Server
{
    static class ElementBridge
    {
        public static bool IsVisible(VisualElement el) => el.visible;
        public static VisualElement FindNameDescendant(VisualElement slot) => slot.hierarchy.FirstOrDefault(el => el.name == "name");
    }
    static class ServerText { public static string Clean(string text) => text; }
    static class ScreenWalker
    {
        public class RenderItem {}
        public class SyntheticTableItem : RenderItem
        {
            public string[] Headers;
            public List<List<string>> Rows;
            public List<FM27Access.Navigation.IAccessibleElement> RowActions;
        }
        public static string ReadFirstText(VisualElement el) => (el as TextElement)?.text;
    }
}
class Test
{
    static void Player(VisualElement diagram, string slot, int id, string name)
    {
        var person = new IReadOnlyNode("player");
        person.Add("Person").Add("UniqueId", id);
        var cell = diagram.Add(new BindingRemapper { name = slot, Key = person.Key });
        cell.Add(new TextElement(name) { name = "name" });
        cell.Add(new TextElement("Determined"));
    }
    static void Arrow(VisualElement diagram, int from, int to, int? score)
    {
        var pair = new IReadOnlyNode("pair");
        pair.Add("mentoringgroupplayeroneid", from);
        pair.Add("mentoringgroupplayertwoid", to);
        pair.Add("Team").Add("TeamTraining").Add("MentoringGroupRelationshipScore", score);
        diagram.Add(new BindingRemapper { name = "RelationshipArrow" + from + "To" + to, Key = pair.Key });
    }
    static int Main()
    {
        int failures = 0;
        foreach (var mode in new[] {"normal", "unbound", "duplicate-player", "duplicate-arrow", "self", "other-group",
            "unknown-grade", "hidden", "three", "hidden-ancestor", "unbound-player", "unreadable-name",
            "unresolved-link", "deep-arrow", "deep-decoration", "deep-card", "deep-card-arrow", "truncated-card"})
        {
            var block = new VisualElement();
            var diagram = block.Add(new VisualElement { name = MentoringDiagram.DiagramName });
            var key = block.Add(new VisualElement { name = MentoringDiagram.GraphKeyName });
            var vars = new IReadOnlyNode("legend");
            vars.Add("Light", 1);
            vars.Add("Average", 2);
            key.Add(new BindingVariables { Key = vars.Key });
            key.Add(new TextElement("Leve") { name = "light" });
            key.Add(new TextElement("Média") { name = "average" });
            Player(diagram, "PlayerOne", 1, "João");
            Player(diagram, "PlayerTwo", 2, "Ana");
            Arrow(diagram, 1, 2, 1);
            Arrow(diagram, 2, 1, mode == "unknown-grade" ? null : 2);
            if (mode == "unbound") diagram.Add(new VisualElement { name = "RelationshipArrowExtra" });
            if (mode == "duplicate-player") Player(diagram, "PlayerThree", 1, "Rui");
            if (mode == "duplicate-arrow") Arrow(diagram, 1, 2, 2);
            if (mode == "self") Arrow(diagram, 2, 2, 2);
            if (mode == "other-group") Arrow(diagram, 2, 3, 1);
            if (mode == "hidden") diagram.Add(new VisualElement { name = "RelationshipArrowExtra", visible = false });
            if (mode == "hidden-ancestor")
            {
                var hidden = diagram.Add(new VisualElement { visible = false });
                Player(hidden, "PlayerThree", 3, "Rui");
                Arrow(hidden, 1, 2, 2);
            }
            if (mode == "unbound-player") Player(diagram, "PlayerThree", 0, "Rui");
            if (mode == "unreadable-name") Player(diagram, "PlayerThree", 3, "");
            if (mode == "unresolved-link") Player(diagram, "PlayerThree", 3, "<link>Rui</link>");
            if (mode is "deep-arrow" or "deep-decoration")
            {
                var container = diagram;
                for (int depth = 0; depth < 8; depth++) container = container.Add(new VisualElement());
                if (mode == "deep-arrow") Arrow(container, 1, 2, 2);
                else container.Add(new VisualElement { name = "Decoration" });
            }
            if (mode is "deep-card" or "deep-card-arrow" or "truncated-card")
            {
                var container = diagram.hierarchy.First(el => el.name == "PlayerOne");
                int limit = mode == "truncated-card" ? 22 : 14;
                for (int depth = 1; depth < limit; depth++) container = container.Add(new VisualElement());
                if (mode == "deep-card-arrow") Arrow(container, 1, 2, 2);
                else container.Add(new VisualElement { name = "PersonImage" });
            }
            if (mode == "three")
            {
                Player(diagram, "PlayerThree", 3, "Rui");
                Arrow(diagram, 3, 1, 2);
                Arrow(diagram, 3, 2, 1);
                Arrow(diagram, 1, 3, 1);
                Arrow(diagram, 2, 3, 2);
            }
            var items = new List<ScreenWalker.RenderItem>();
            bool built = MentoringDiagram.TryBuild(diagram, items);
            bool removed = MentoringDiagram.IsRedundantGraphKey(key);
            bool expected = mode is "normal" or "unknown-grade" or "hidden" or "three" or "hidden-ancestor" or "deep-decoration" or "deep-card";
            bool pass = built == expected && removed == expected && items.Count == (expected ? 1 : 0);
            if (built)
            {
                var matrix = (ScreenWalker.SyntheticTableItem)items[0];
                pass &= matrix.Rows.Count == (mode == "three" ? 3 : 2) && matrix.Rows[0][3] == "Leve"
                    && matrix.Rows[1][2] == (mode == "unknown-grade" ? "Unreadable" : "Média")
                    && matrix.Rows[0][2] == "" && matrix.Rows[1][3] == "";
                if (mode == "three")
                    pass &= matrix.Rows[2][2] == "Média" && matrix.Rows[2][3] == "Leve"
                        && matrix.Rows[2][4] == "" && matrix.Rows[0][4] == "Leve" && matrix.Rows[1][4] == "Média";
            }
            Console.WriteLine($"{mode}: table={built} redundant={removed} pass={pass}");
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
