$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/team-form-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/TeamFormReader.cs" />
    <Compile Include="../../FM27Access.Navigation/TeamFormHtml.cs" />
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
    class VisualElement
    {
        public string name;
        public bool visible = true;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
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
    static class ElementBridge { public static bool IsVisibleInHierarchy(VisualElement el) => el.visible; }
}
class Test
{
    static StreamedObjectList Results(params (string index, string value)[] data)
    {
        var root = new IReadOnlyNode();
        foreach (var (index, value) in data)
        {
            var row = root.Add(index);
            if (value != null) row.Add("teamform", value);
        }
        return new StreamedObjectList { m_itemsContainerKey = root.Key };
    }
    static int Main()
    {
        int failures = 0;
        void Check(string mode, string expected, params VisualElement[] elements)
        {
            var cell = new VisualElement();
            cell.hierarchy.AddRange(elements);
            string result = TeamFormReader.Read(cell);
            bool pass = result == expected;
            Console.WriteLine($"{mode}: {result} pass={pass}");
            if (!pass) failures++;
        }
        Check("normal", "2V, D, 2E", Results(("4","3"),("1","2"),("2","0"),("0","1"),("3","3")));
        Check("gap", "V, unavailable, V", Results(("0","3"),("1",null),("2","3")));
        Check("missing", "V, unavailable, V", Results(("0","3"),("2","3")));
        Check("unknown", "V, unavailable, V", Results(("0","3"),("1","9"),("2","3")));
        var ambiguous = Results(("0","3"),("1","3"),("2","3"));
        ambiguous.m_itemsContainerKey.Node.Children[1].Add("teamform","0");
        Check("ambiguous-value", "V, unavailable, V", ambiguous);
        Check("duplicate", "unavailable", Results(("0","3"),("0","3")));
        Check("negative", "unavailable", Results(("-1","3"),("0","0")));
        Check("large", "unavailable", Results(("0","3"),("2147483647","3")));
        Check("metadata", "V", Results(("meta",null),("0","3")));
        Check("empty", null, Results());
        Check("single", "E", Results(("0","1")));
        var named = new VisualElement { name = "form" };
        var hidden = Results(("0","3"));
        hidden.visible = false;
        named.hierarchy.Add(hidden);
        named.hierarchy.Add(Results(("0","0")));
        Check("hidden", "D", named);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
