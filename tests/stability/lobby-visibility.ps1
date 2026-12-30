$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/online-lobby-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/OnlineLobbySurface.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/DocumentLanguage.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using SI.Bindable;
using UnityEngine.UIElements;

namespace UnityEngine.UIElements
{
    class VisualElement
    {
        static int next;
        public IntPtr Pointer { get; } = new(++next);
        public string name;
        public bool visible = true;
        public bool enabledInHierarchy = true;
        public VisualElement parent;
        public Tree hierarchy = new();
        public class Tree : List<VisualElement> { public int childCount => Count; }
        public Type GetIl2CppType() => GetType();
        public T TryCast<T>() where T : class => this as T;
        public T Add<T>(T child) where T : VisualElement
        {
            child.parent = this;
            hierarchy.Add(child);
            return child;
        }
    }
    class BindableSwitchElement : VisualElement { }
}
namespace SI.Bindable
{
    class Panel : VisualElement { }
    class SIButton : VisualElement { public bool CanSubmit => true; }
    class SIText : VisualElement { public string text; }
}
namespace SI.Translation
{
    static class TranslationManager { public static string CurrentLanguage = "English"; }
}
namespace FM27Access.Plugin.Adapters
{
    static class NativeButtonCommand
    {
        public static bool HasBoundCommand(SIButton button) => false;
        public static string Label(SIButton button) => null;
    }
    static class SpriteHelper { public static string ReadSpriteName(VisualElement element) => null; }
    abstract class PluginAdapterBase(VisualElement element)
    {
        protected VisualElement Element => element;
        public abstract string Role { get; }
        public abstract bool CanActivate { get; }
        public abstract string GetLabel();
        public abstract string GetAnnouncement();
        public abstract string GetState();
        public abstract void Activate();
    }
}
namespace FM27Access.Plugin.Contexts
{
    class TableContext(VisualElement element, object cache)
    {
        public int RowCount() => element.hierarchy.childCount + (cache == null ? 0 : 1);
    }
    class TableRow { public List<TableCell> Cells = new(); public string SelectionLabel; }
    class TableCell { public List<TableCellElement> Elements = new(); }
    struct TableCellElement
    {
        public string Text { get; set; }
        public string ToggleLabel { get; set; }
        public bool IsToggle { get; set; }
        public bool IsRadio { get; set; }
        public bool IsSelectionDisclosure { get; set; }
        public bool CanActivate { get; set; }
    }
}
namespace FM27Access.Plugin
{
    static class ElementBridge
    {
        public static bool IsVisible(VisualElement element) => element.visible;
        public static bool IsVisibleInHierarchy(VisualElement element)
        {
            for (; element != null; element = element.parent) if (!element.visible) return false;
            return true;
        }
        public static bool IsInPanel(VisualElement element, string name)
        {
            for (; element != null; element = element.parent)
                if (element is Panel) return element.name == name;
            return false;
        }
    }
    static class NativeTreeQuery
    {
        public static IEnumerable<T> All<T>(VisualElement root, string name) where T : VisualElement
        {
            if (root is T item && root.name == name) yield return item;
            foreach (var child in root.hierarchy)
                foreach (var match in All<T>(child, name)) yield return match;
        }
    }
}
namespace FM27Access.Plugin.Server
{
    static class ServerText { public static string Clean(string text) => text.Trim(); }
    static class InteractivePanels { public record PanelView(Panel Panel); }
}
static class Program
{
    static int failures;
    static void Check(string name, bool pass)
    {
        Console.WriteLine($"{name} pass={pass}");
        if (!pass) failures++;
    }
    static VisualElement Servers(Panel panel, bool visible, int rows)
    {
        var group = panel.Add(new VisualElement { name = "servers", visible = visible });
        var display = group.Add(new BindableSwitchElement());
        display.Add(new SIText { name = "SearchingText", text = "Searching", visible = rows == 0 });
        display.Add(new SIText { name = "CountText", text = "Ready", visible = rows != 0 });
        var table = group.Add(new VisualElement { name = "LobbyListTable" });
        for (int i = 0; i < rows; i++) table.Add(new VisualElement());
        return group;
    }
    static int Main()
    {
        var panel = new Panel { name = "OnlineLobbyBrowser" };
        var hidden = Servers(panel, false, 0);
        var live = Servers(panel, true, 3);
        var views = new[] { new InteractivePanels.PanelView(panel) };
        var current = OnlineLobbySurface.ReadSearchState(views);
        Check("live group", current?.Owner == live.hierarchy[0].Pointer && current?.Rows == 3);
        live.visible = false;
        Check("hidden groups", OnlineLobbySurface.ReadSearchState(views) == null);
        live.visible = true;
        hidden.visible = true;
        Check("ambiguous groups", OnlineLobbySurface.ReadSearchState(views) == null);
        live.visible = false;
        Check("searching", OnlineLobbySurface.ReadSearchState(views)?.Searching == true);
        var nextPanel = new Panel { name = "OnlineLobbyBrowser" };
        var replacement = Servers(nextPanel, true, 5);
        var two = new[] { views[0], new InteractivePanels.PanelView(nextPanel) };
        Check("two visible browsers", OnlineLobbySurface.ReadSearchState(two) == null);
        panel.visible = false;
        Check("hidden old browser", OnlineLobbySurface.ReadSearchState(two)?.Owner == replacement.hierarchy[0].Pointer);
        var dialog = new Panel { name = "InviteFriendsDialog" };
        var template = dialog.Add(new VisualElement { name = "notifications-modal-dialog-default-default" });
        var title = template.Add(new SIText { name = "text", text = "Invite friends" });
        Check("visible title", OnlineLobbySurface.InviteTitleElement(dialog) == title);
        template.visible = false;
        Check("hidden title", OnlineLobbySurface.InviteTitleElement(dialog) == null);
        var active = dialog.Add(new VisualElement { name = template.name });
        var newTitle = active.Add(new SIText { name = "text", text = "Select friends" });
        Check("replacement title", OnlineLobbySurface.InviteTitleElement(dialog) == newTitle);
        template.visible = true;
        Check("ambiguous titles", OnlineLobbySurface.InviteTitleElement(dialog) == null);
        var row = dialog.Add(new VisualElement { name = "TextRowMapper" });
        var account = row.Add(new SIText { text = "Ana" });
        var parent = row;
        for (int n = 0; n < 3; n++) parent = parent.Add(new VisualElement());
        var button = parent.Add(new VisualElement { name = "button-primary-leading-icon-label-0" })
            .Add(new SIButton { name = "button-primary-leading-icon-label" });
        var caption = button.Add(new SIText { text = "Invite" });
        Check("visible invitation", OnlineLobbySurface.InviteButtonLabel(button) == "Invite, Ana");
        account.visible = false;
        Check("hidden account", OnlineLobbySurface.InviteButtonLabel(button) == null);
        account.visible = true;
        caption.visible = false;
        Check("hidden caption", OnlineLobbySurface.InviteButtonLabel(button) == null);
        caption.visible = true;
        row.visible = false;
        Check("hidden row", OnlineLobbySurface.InviteButtonLabel(button) == null);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
