$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/status-flags-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/StatusFlagsReader.cs" />
    <Compile Include="../../FM27Access.Navigation/StatusFlagsHtml.cs" />
    <Compile Include="../../FM27Access.Speech/Degrade.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using SI.Bindable;
using SI.Core;
using FM27Access.Plugin.Server.Features;
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        static int serial;
        public int Pointer = ++serial;
        public bool visible = true;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; public VisualElement parent; }
        public void Add(VisualElement child) { child.hierarchy.parent = this; hierarchy.Add(child); }
        public T Cast<T>() where T:class => this as T;
        public T TryCast<T>() where T:class => this as T;
        public Type GetIl2CppType() => GetType();
    }
}
namespace Il2CppSystem
{
    class Object { public T TryCast<T>() where T:class => this as T; }
}
namespace Il2CppSystem.Collections.Generic
{
    class List<T> : System.Collections.Generic.List<T> {}
}
namespace SI.Core
{
    class TypedValue : Il2CppSystem.Object
    {
        public string Text;
        public Il2CppSystem.Object Record;
        public Il2CppSystem.Object Get() => Record;
        public string AsString() => Text;
    }
    class Record : Il2CppSystem.Object
    {
        public Dictionary<string, TypedValue> fields = new();
        public Dictionary<string, TypedValue>.Enumerator GetEnumerator() => fields.GetEnumerator();
    }
    static class GameSubsystems { public static T Get<T>() where T:new() => new T(); }
}
namespace SI.Bindable.Reference.Core
{
    class PropertyIdentifierSet
    {
        public static PropertyIdentifierSet Instance = new();
        public record Property(string Name);
        public Property GetInfo(string key) => new(key);
    }
}
namespace SI.Bindable
{
    class ExpandingList : VisualElement
    {
        public string RowParamName = "statusflag";
        public VisualElement m_alwaysVisibleElement {get;set;}
        public Il2CppSystem.Collections.Generic.List<TypedValue> m_items {get;set;} = new();
    }
    class BindingRoot : VisualElement { public Node Key = new(); }
    class Node
    {
        public string Name;
        public List<Node> Children = new();
        public TypedValue Value;
        public Node Key => this;
    }
    class BindingSubsystem
    {
        public bool TryGetNode(ref Node key, out Node node) { node = key; return node != null; }
        public TypedValue Get(ref Node key) => key.Value;
    }
    class SIText : VisualElement { public string text = "Inj"; }
}
namespace FM27Access.Plugin.Server
{
    static class ElementBridge { public static bool IsVisible(VisualElement el) => el.visible; }
    static class ServerText { public static string DecodeInlineEntityLinks(string text) => text; }
}
namespace FM27Access.Speech
{
    static class TextFilters { public static string CleanForDisplay(string text) => text; }
    static class Log { public static void Warn(string text) {} public static void Info(string text) {} }
}
class Test
{
    static TypedValue Flag(string full)
    {
        var record = new Record();
        record.fields["StatusTitleFull"] = new TypedValue { Text = full };
        record.fields["StatusTitleShort"] = new TypedValue { Text = full };
        record.fields["StatusReason"] = new TypedValue { Text = full };
        return new TypedValue { Record = record };
    }
    static int Main()
    {
        int failures = 0;
        foreach (var test in new[] {"normal", "empty-overflow", "empty", "other-widget", "missing-root",
            "missing-visible", "missing-binding", "broken-overflow", "detached", "hidden-root",
            "foreign-primary", "foreign-sibling", "nested-stop", "hidden-text", "hidden-widget",
            "duplicate-flag", "duplicate-root", "hidden-sibling", "hidden-primary", "duplicate-no-overflow"})
        {
            var cell = new VisualElement();
            var widget = new ExpandingList();
            cell.Add(widget);
            var badge = new VisualElement();
            widget.Add(badge);
            var binding = new BindingRoot();
            badge.Add(binding);
            widget.m_alwaysVisibleElement = badge;
            binding.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Injured") });
            widget.m_items.Add(Flag("Fitness Test"));
            if (test == "empty-overflow") widget.m_items.Add(Flag(""));
            if (test == "other-widget") widget.RowParamName = "other";
            if (test == "missing-visible") widget.m_alwaysVisibleElement = null;
            if (test == "missing-root" || test == "empty") badge.hierarchy.Clear();
            if (test == "empty") widget.m_items.Clear();
            if (test == "missing-binding") { binding.Key.Children.Clear(); badge.Add(new SIText()); }
            if (test == "broken-overflow") widget.m_items.Add(null);
            if (test == "detached") cell = new VisualElement();
            if (test == "hidden-root") binding.visible = false;
            if (test == "foreign-primary")
            {
                var foreign = new BindingRoot();
                foreign.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Suspended") });
                widget.m_alwaysVisibleElement = foreign;
            }
            if (test == "foreign-sibling")
            {
                var foreign = new BindingRoot();
                foreign.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Suspended") });
                widget.Add(foreign);
                widget.m_alwaysVisibleElement = foreign;
            }
            if (test == "nested-stop") badge = binding;
            if (test == "hidden-text")
            {
                badge.hierarchy.Clear();
                widget.m_items.Clear();
                badge.Add(new SIText { visible = false });
            }
            if (test == "hidden-widget") widget.visible = false;
            if (test == "duplicate-no-overflow") widget.m_items.Clear();
            if (test is "duplicate-flag" or "duplicate-no-overflow")
                binding.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Suspended") });
            if (test == "duplicate-root")
            {
                var other = new BindingRoot();
                other.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Suspended") });
                badge.Add(other);
            }
            if (test == "hidden-sibling")
            {
                var other = new BindingRoot { visible = false };
                other.Key.Children.Add(new Node { Name = "StatusFlag", Value = Flag("Suspended") });
                badge.Add(other);
            }
            if (test == "hidden-primary") badge.visible = false;
            var flags = StatusFlagsReader.Read(cell, badge, out bool unreadable);
            bool pass = test switch {
                "normal" or "empty-overflow" or "nested-stop" or "hidden-sibling" => !unreadable && flags?.Count == 2
                    && flags[0].Full == "Injured" && flags[1].Full == "Fitness Test",
                "empty" or "other-widget" or "detached" or "hidden-text" => flags == null && !unreadable,
                _ => flags == null && unreadable
            };
            Console.WriteLine($"{test}: flags={flags?.Count} unavailable={unreadable} pass={pass}");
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
