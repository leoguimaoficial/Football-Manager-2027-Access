$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/player-form-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/FormRatingsReader.cs" />
    <Compile Include="../../FM27Access.Navigation/FormRatingsHtml.cs" />
    <Compile Include="../../FM27Access.Speech/Degrade.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server.Features;
using UnityEngine.UIElements;
using SI.Bindable;
using SI.Bindable.Bindings;
namespace UnityEngine.UIElements
{
    class TextElement : VisualElement { public string text = "None"; }
    class VisualElement
    {
        public string name;
        public bool visible = true;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public T TryCast<T>() where T:class => this as T;
        public T Cast<T>() where T:class => this as T;
        public Type GetIl2CppType() => GetType();
    }
}
namespace SI.Bindable.Bindings
{
    record struct Key(IReadOnlyNode Node);
}
namespace SI.Bindable
{
    class IReadOnlyNode
    {
        public string Name;
        public string Value;
        public List<IReadOnlyNode> Children = new();
        public Key Key => new(this);
        public IReadOnlyNode Add(string name, string value = null)
        {
            var child = new IReadOnlyNode { Name = name, Value = value };
            Children.Add(child);
            return child;
        }
    }
    class BindingRoot : VisualElement { public Key Key {get;set;} }
    class StreamedObjectList : VisualElement
    {
        public Key m_itemsContainerKey { get; set; }
    }
    class BindingSubsystem
    {
        public bool TryGetNode(ref Key key, out IReadOnlyNode node) { node = key.Node; return node != null; }
        public SI.Core.TypedValue Get(ref Key key) => new SI.Core.TypedValue { text = key.Node.Value };
    }
}
namespace SI.Core
{
    class TypedValue
    {
        public string text;
        public string AsString() => text;
        public T TryCast<T>() where T:class => this as T;
    }
    static class GameSubsystems { public static T Get<T>() where T:new() => new T(); }
}
namespace SI.Translation
{
    class TranslationID
    {
        int id;
        public TranslationID(int number, string fallback) { id = number; }
        public string GetTranslatedString() => id switch { 27304 => "V", 27305 => "E", 27307 => "D", _ => "" };
    }
}
namespace FM27Access.Speech
{
    static class Log { public static void Warn(string text) {} }
    static class TextFilters { public static string CleanForDisplay(string text) => text; }
}
namespace FM27Access.Plugin.Server.Features
{
    static class ElementBridge { public static bool IsVisible(VisualElement el) => el.visible; public static bool IsVisibleInHierarchy(VisualElement el) => el.visible; }
}
namespace FM27Access.Plugin.Adapters
{
    static class FormButtonAdapter
    {
        public static VisualElement FindFormTile(VisualElement el) => el;
    }
}
namespace FM27Access.Plugin.Contexts
{
    static class TableContext { public static string ReadColumnLabel(VisualElement el) => "Form"; }
}
namespace FM27Access.Plugin.Server
{
    static class ServerText { public static string DecodeInlineEntityLinks(string text) => text; }
}
class Test
{
    static StreamedObjectList Ratings(params (string index, string value)[] data)
    {
        var root = new IReadOnlyNode();
        foreach (var (index, value) in data)
        {
            var row = root.Add(index);
            if (value != null) row.Add("playerform").Add("MatchRating100", value);
        }
        return new StreamedObjectList { m_itemsContainerKey = root.Key };
    }
    static int Main()
    {
        int failures = 0;
        void Check(string mode, string expected, params VisualElement[] elements)
        {
            var cell = new VisualElement { name = "tile" };
            var source = new VisualElement { name = "HasMatches" };
            cell.hierarchy.Add(source);
            source.hierarchy.AddRange(elements);
            string result = FormRatingsReader.Read(cell);
            bool pass = result == expected;
            Console.WriteLine($"{mode}: {result} pass={pass}");
            if (!pass) failures++;
        }
        Check("normal", "8.6, 6.5, 6.2, 9.6, 8.7",
            Ratings(("3","65"),("2","62"),("4","86"),("0","87"),("1","96")));
        var history = Ratings(Enumerable.Range(0, 30).Select(i => (i.ToString(), (60 + i).ToString())).ToArray());
        var full = FormRatingsReader.ReadOrderedSeries(history);
        if (!full.SequenceEqual(Enumerable.Range(60, 30).Select(v => (int?)v))) failures++;
        Console.WriteLine($"full history: count={full.Count}");
        Check("missing", "8.0, unavailable, 7.0", Ratings(("0","70"),("2","80")));
        Check("gap", "8.0, unavailable, 7.0", Ratings(("0","70"),("1",null),("2","80")));
        Check("unreadable", "8.0, unavailable, 7.0", Ratings(("0","70"),("1","?"),("2","80")));
        Check("duplicate", "couldn't read", Ratings(("0","70"),("0","80")));
        Check("negative", "couldn't read", Ratings(("-1","70"),("0","80")));
        Check("large", "couldn't read", Ratings(("0","70"),("2147483647","80")));
        Check("metadata", "7.0", Ratings(("meta",null),("0","70")));
        Check("empty", "couldn't read", Ratings());
        Check("no-list", "Form");
        var hidden = Ratings(("0","95"));
        hidden.visible = false;
        Check("hidden-first", "7.3", hidden, Ratings(("0","73")));
        Check("hidden-only", "Form", hidden);
        var direct = new IReadOnlyNode();
        direct.Add("MatchRating100", "86");
        Check("realized", "8.6", new BindingRoot { Key = direct.Key });
        Check("hidden-realized", "Form", new BindingRoot { Key = direct.Key, visible = false });
        var missing = new VisualElement { name = "NoMatches" };
        missing.hierarchy.Add(new TextElement());
        Check("no-matches", "None", missing, hidden);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
