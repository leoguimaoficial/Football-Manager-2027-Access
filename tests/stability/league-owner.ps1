$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/league-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Contexts/LeagueTableContext.cs" />
    <Compile Include="../../FM27Access.Speech/Degrade.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Text;
using FM27Access.Plugin.Server;
using FM27Access.Plugin.Contexts;
using SI.Bindable;
using SI.UI;
using UnityEngine.UIElements;
namespace Il2CppSystem
{
    class Object
    {
        static int next;
        protected static Dictionary<IntPtr,Object> objects = new();
        public IntPtr Pointer { get; }
        public Object() { Pointer = new(++next); objects.Add(Pointer, this); }
        protected Object(IntPtr pointer) { Pointer = pointer; }
    }
}
namespace UnityEngine.UIElements
{
    class VisualElement : Il2CppSystem.Object
    {
        public string name;
        public bool visible = true;
        public bool enabledInHierarchy = true;
        public object panel = new();
        public (float width, float height) worldBound = (100, 20);
        public VisualElement parent;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public VisualElement() { }
        public VisualElement(IntPtr pointer) : base(pointer)
        {
            var original = (VisualElement)objects[pointer];
            hierarchy = original.hierarchy;
            name = original.name;
            visible = original.visible;
        }
        public Type GetIl2CppType() => GetType();
        public T Cast<T>() where T : class => this as T;
        public T Add<T>(T item) where T : VisualElement
        {
            item.parent = this;
            hierarchy.Add(item);
            return item;
        }
    }
}
namespace SI.Bindable
{
    class Binder { public bool IsReady { get; set; } = true; }
    class SIText : VisualElement
    {
        public string text;
        public Binder m_binder { get; } = new();
    }
}
namespace SI.UI
{
    class VirtualisedList : VisualElement
    {
        public static int scrolls;
        public class VirtualisedElement
        {
            public int Index { get; init; }
            public VisualElement Content { get; init; }
        }
        public List<VirtualisedElement> active = new();
        public VirtualisedList() { }
        public VirtualisedList(IntPtr pointer) : base(pointer)
            => active = ((VirtualisedList)objects[pointer]).active;
        public int GetActiveCount() => active.Count;
        public VirtualisedElement GetActiveItem(int index) => active[index];
        public void ScrollTo(int index) { scrolls++; }
    }
}
namespace FM27Access.Plugin
{
    enum ElementClassification { Button, Dropdown }
    static class ElementBridge
    {
        public static Adapters.DropdownAdapter CreateAdapter(VisualElement element, ElementClassification kind)
            => new(element);
        public static bool IsVisible(VisualElement element) => element.visible;
        public static bool IsVisibleInHierarchy(VisualElement element)
        {
            for (; element != null; element = element.parent) if (!element.visible) return false;
            return true;
        }
    }
}
namespace FM27Access.Plugin.Adapters
{
    static class StyleSetterClasses { public static string Read(VisualElement element) => null; }
    class DropdownAdapter(VisualElement element)
    {
        public static int activations;
        public bool CanActivate => element.enabledInHierarchy;
        public string GetAnnouncement() => element.name;
        public void Activate() => activations++;
        public int GetSelectedIndex() => element.enabledInHierarchy ? 0 : -1;
    }
}
namespace FM27Access.Speech
{
    static class Log
    {
        public static void Warn(string text) { }
        public static void Info(string text) { }
    }
}
namespace FM27Access.Plugin.Server
{
    static class ServerText
    {
        public static string Clean(string text) => text;
        public static string EscapeText(string text) => text;
    }
    static class MainThreadDispatcher
    {
        public static T Invoke<T>(Func<T> action) => action();
    }
    static class ServerHandles
    {
        public static LeagueRowHandle current;
        public static string RegisterKey(LeagueRowHandle handle, string key)
        {
            current = handle;
            return "row4";
        }
        internal abstract class Handle
        {
            public abstract bool DispatchesAcrossFrames { get; }
            public abstract bool TryValidate(out string error);
            public abstract string Activate();
            public abstract VisualElement ContextMenuElement();
            protected bool ValidateActionOwner(out string error) { error = null; return true; }
            public virtual bool TryGetDropdownAdapter(out Adapters.DropdownAdapter adapter, out string error)
            {
                adapter = null;
                error = "Unavailable";
                return false;
            }
        }
    // Handle
    }
    static class HtmlRenderer
    {
    // Renderer
        public static string Render(VisualElement list, LeagueTableContext.Row row)
        {
            var sb = new StringBuilder();
            RenderLeagueDropdown(sb, list, "leagues", row, "men-rule", "Rule", true);
            return sb.ToString();
        }
    }
}
static class Program
{
    static int failures;
    static void Check(string name, bool pass)
    {
        Console.WriteLine($"{name} pass={pass}");
        if (!pass) failures++;
    }
    static int Main()
    {
        var list = new VisualElement();
        var virtualList = list.Add(new VirtualisedList());
        var shell = new VisualElement();
        var row = shell.Add(new VisualElement { name = "frame league-row" });
        var country = row.Add(new VisualElement { name = "league-nation" }).Add(new SIText { text = "Portugal" });
        var remove = row.Add(new VisualElement { name = "league-remove" })
            .Add(new VisualElement { name = "buttons-controls-pc-default" });
        var rule = row.Add(new VisualElement { name = "league-men" })
            .Add(new VisualElement { name = "dropdown-base-regular-trailing-icon-label" });
        var item = new VirtualisedList.VirtualisedElement { Index = 4, Content = shell };
        virtualList.active.Add(item);
        var context = new LeagueTableContext(list);
        var displayed = context.CountAndReadRow(4).row;
        VisualElement Resolve(string key) => context.RealizeControl(4, key, displayed.Nation, true);
        Check("nation read", displayed.Nation == "Portugal");
        Check("same row", Resolve("remove") == remove && Resolve("men-rule") == rule);
        country.text = "Spain";
        Check("recycled removal", Resolve("remove") == null);
        Check("recycled dropdown", Resolve("men-rule") == null);
        country.text = "Portugal";
        country.m_binder.IsReady = false;
        Check("pending binding", Resolve("remove") == null);
        country.m_binder.IsReady = true;
        country.visible = false;
        Check("hidden nation", Resolve("remove") == null);
        country.visible = true;
        remove.enabledInHierarchy = false;
        Check("disabled remove", Resolve("remove") == null);
        remove.enabledInHierarchy = true;
        rule.visible = false;
        Check("hidden dropdown", Resolve("men-rule") == null);
        rule.visible = true;
        virtualList.active.Add(item);
        Check("ambiguous row", Resolve("remove") == null);
        virtualList.active.RemoveAt(1);
        Check("recovered row", Resolve("remove") == remove && Resolve("men-rule") == rule);
        var hiddenRow = shell.Add(new VisualElement { name = "frame league-row", visible = false });
        shell.hierarchy.Remove(hiddenRow);
        shell.hierarchy.Insert(0, hiddenRow);
        Check("hidden row before live row", Resolve("remove") == remove);
        shell.hierarchy.Remove(hiddenRow);
        var secondary = row.Add(new VisualElement { name = "league-nation" });
        secondary.Add(new SIText { text = "Spain" });
        Check("competing nation", Resolve("remove") == null);
        Check("ambiguous display", string.IsNullOrEmpty(context.CountAndReadRow(4).row?.Nation));
        secondary.visible = false;
        Check("hidden second nation", Resolve("remove") == remove);
        row.hierarchy.Remove(secondary);
        var another = row.Add(new VisualElement { name = "league-remove" });
        another.Add(new VisualElement { name = "buttons-controls-pc-default" });
        Check("competing removal", Resolve("remove") == null);
        another.visible = false;
        Check("hidden extra removal", Resolve("remove") == remove);
        row.hierarchy.Remove(another);
        var duplicate = rule.parent.Add(new VisualElement { name = rule.name });
        Check("competing rule", Resolve("men-rule") == null);
        duplicate.visible = false;
        Check("hidden duplicate rule", Resolve("men-rule") == rule);
        rule.parent.hierarchy.Remove(duplicate);
        var spare = list.Add(new VirtualisedList());
        spare.active.Add(item);
        Check("competing lists", Resolve("remove") == null);
        spare.visible = false;
        Check("hidden extra list", Resolve("remove") == remove);
        list.hierarchy.Remove(spare);
        virtualList.visible = false;
        Check("hidden active list", Resolve("remove") == null);
        virtualList.visible = true;
        virtualList.active.Add(item);
        Check("ambiguous batch", context.SweepReadyRows(0).Count == 0);
        Check("ambiguous single", context.CountAndReadRow(4).row == null);
        virtualList.active.RemoveAt(1);
        var anotherFrame = shell.Add(new VisualElement { name = "frame league-row" });
        Check("duplicate frames", Resolve("remove") == null && context.ReadRow(4) == null);
        shell.hierarchy.Remove(anotherFrame);
        var next = virtualList.active[0];
        var extraItem = new VirtualisedList.VirtualisedElement { Index = 5, Content = shell };
        virtualList.active.Add(extraItem);
        virtualList.active.Add(next);
        var batch = context.SweepReadyRows(0);
        Check("other index retained", batch.Count == 1 && batch[0].Key == 5);
        virtualList.active.RemoveAt(2);
        virtualList.active.RemoveAt(1);
        Check("single recovered", context.ReadRow(4)?.Nation == "Portugal" && Resolve("remove") == remove);
        var html = HtmlRenderer.Render(list, displayed);
        var previous = ServerHandles.current;
        Check("rendered context", html.Contains("data-fm-command-context=\"" + previous.ClientContext + "\""));
        Check("opening guard", previous.ValidateSelectionContext(rule.Pointer) == null);
        country.text = "Spain";
        Check("changed popup owner", previous.ValidateSelectionContext(rule.Pointer) != null);
        var replacement = context.CountAndReadRow(4).row;
        HtmlRenderer.Render(list, replacement);
        Check("changed command context", ServerHandles.current.ClientContext != previous.ClientContext);
        country.text = "Portugal";
        Check("different anchor", previous.ValidateSelectionContext(remove.Pointer) != null);
        var action = new ServerHandles.LeagueRowHandle { List = list, Row = 4, ColumnKey = "remove", Nation = "Portugal" };
        country.text = "Spain";
        VirtualisedList.scrolls = 0;
        action.Activate();
        Check("no other nation removed", FM27Access.Plugin.Adapters.DropdownAdapter.activations == 0);
        Check("one scroll while waiting", VirtualisedList.scrolls == 1);
        country.text = "Portugal";
        action.Activate();
        Check("one valid removal", FM27Access.Plugin.Adapters.DropdownAdapter.activations == 1);
        displayed.Nation = null;
        Check("unknown nation disabled", HtmlRenderer.Render(list, displayed).Contains("disabled"));
        list.visible = false;
        Check("hidden list", !action.TryValidate(out _));
        return failures;
    }
}
'@
foreach ($part in @(
    @{ File = 'ServerHandles'; Start = '    internal sealed class LeagueRowHandle'; Token = '// Handle' },
    @{ File = 'HtmlRenderer'; Start = '    private static string RegisterLeagueHandle'; Token = '// Renderer'; Second = $true }
)) {
    $source = Get-Content -Raw (Join-Path $root ('FM27Access.Plugin/Server/' + $part.File + '.cs'))
    $start = $source.IndexOf($part.Start, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Missing $($part.Start)" }
    $end = $source.IndexOf("`n    }", $start, [StringComparison]::Ordinal)
    if ($part.Second) { $end = $source.IndexOf("`n    }", $end + 6, [StringComparison]::Ordinal) }
    $program = $program.Replace($part.Token, $source.Substring($start, $end + 6 - $start))
}
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
