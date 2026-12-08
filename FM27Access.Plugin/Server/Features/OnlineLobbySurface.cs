using FM27Access.Plugin.Contexts;
using FM27Access.Plugin.Adapters;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

internal static class OnlineLobbySurface
{
    private static bool IsPortuguese => DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage)
        .StartsWith("pt", StringComparison.Ordinal);

    internal static bool IsServerTable(VisualElement table)
        => table.name == "LobbyListTable" && table.parent?.name == "servers"
            && ElementBridge.IsInPanel(table, "OnlineLobbyBrowser");

    internal static void DescribeServer(IReadOnlyList<VisualElement> cells, TableRow row)
    {
        // Selection, lock, mode, server, host, connections, managers, nations.
        // Read the lock from the icon slot and the name from this realized row.
        if (cells.Count != 8 || cells[0].GetIl2CppType().Name != "SelectionCell"
            || OnlyChild(cells[1], "BindingExpect") is not { } lockBinding
            || OnlyChild(lockBinding, "VisualElement", "data_display-table-cell-default-default") is not { } lockCell
            || OnlyChild(lockCell, "SIVisible") is not { } lockSlot
            || OnlyChild(cells[3], "BindingExpect") is not { } nameBinding
            || OnlyChild(nameBinding, "SIVisible") is not { } nameSlot
            || OnlyChild(nameSlot, "SIText") == null) return;

        bool hasPassword = ElementBridge.IsVisible(lockSlot);
        if (!hasPassword || OnlyChild(lockSlot, "VisualElement", "ui-concepts-padlock-closed_small") is { } icon
            && ElementBridge.IsVisible(icon))
        {
            var state = hasPassword
                ? (IsPortuguese ? "Com palavra-passe" : "Password required")
                : (IsPortuguese ? "Sem palavra-passe" : "No password required");
            row.Cells[1].Elements.Add(new TableCellElement { Text = state });
        }

        var server = CellCaption(row.Cells[3]);
        var host = CellCaption(row.Cells[4]);
        if (!string.IsNullOrWhiteSpace(server))
            NameSelector(row.Cells[0], string.IsNullOrWhiteSpace(host) ? server : server + ", " + host);
    }

    internal static bool IsDraftManagerTable(VisualElement table)
        => table.name == "table" && ElementBridge.IsInPanel(table, "FantasyDraftLobbyScreen");

    internal static void DescribeDraftManager(IReadOnlyList<VisualElement> cells, TableRow row)
    {
        // The online lobby has a platform and an account name before the club.
        // The offline lobby uses its own smaller table.
        if (cells.Count != 11 || cells[0].GetIl2CppType().Name != "SelectionCell"
            || OnlyChild(cells[1], "BindingExpect") is not { } platformBinding
            || OnlyChild(platformBinding, "SIAspectRatioFitter") is not { } platformFrame
            || OnlyChild(platformFrame, "SIImage") is not { } platformIcon) return;

        if (SpriteHelper.ReadSpriteName(platformIcon)?.StartsWith("steam-light-medium_", StringComparison.Ordinal) == true)
            row.Cells[1].Elements.Add(new TableCellElement { Text = "Steam" });

        var user = CellCaption(row.Cells[3]);
        var manager = CellCaption(row.Cells[2]);
        var name = !string.IsNullOrWhiteSpace(user) ? user : manager;
        if (string.IsNullOrWhiteSpace(name)) return;
        NameSelector(row.Cells[0], name);

        var password = row.Cells[8].Elements;
        if (password.Count == 1 && password[0].CanActivate)
        {
            var action = password[0];
            action.Text = action.Text + ", " + ManagerPasswordTitle + ", " + name;
            password[0] = action;
        }
        var admin = row.Cells[9].Elements;
        if (admin.Count == 1 && admin[0].IsToggle)
        {
            var control = admin[0];
            control.ToggleLabel = name + ", " + (IsPortuguese ? "Administrador" : "Administrator");
            admin[0] = control;
        }
    }

    internal static bool IsManagerPasswordDialog(VisualElement panel) => panel?.name == "EditManagerPasswordDialog";

    internal static string ManagerPasswordTitle => IsPortuguese ? "Senha do treinador" : "Manager password";

    internal static VisualElement InviteTitleElement(VisualElement panel)
    {
        if (panel?.name != "InviteFriendsDialog") return null;
        var template = NativeTreeQuery.All<VisualElement>(panel, "notifications-modal-dialog-default-default")
            .FirstOrDefault();
        if (template == null || template.hierarchy.childCount == 0) return null;
        var title = template.hierarchy[0];
        return title.name == "text" && title.TryCast<SI.Bindable.SIText>() != null ? title : null;
    }

    internal static string InviteButtonLabel(VisualElement button)
    {
        if (button.name != "button-primary-leading-icon-label"
            || button.parent?.name != "button-primary-leading-icon-label-0"
            || !ElementBridge.IsInPanel(button, "InviteFriendsDialog")) return null;
        var row = button.parent?.parent?.parent?.parent?.parent;
        if (row?.name != "TextRowMapper" || row.hierarchy.childCount == 0 || button.hierarchy.childCount == 0)
            return null;
        var name = row.hierarchy[0].TryCast<SI.Bindable.SIText>()?.text;
        var action = button.hierarchy[button.hierarchy.childCount - 1].TryCast<SI.Bindable.SIText>()?.text;
        return string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(action)
            ? null : ServerText.Clean(action) + ", " + ServerText.Clean(name);
    }

    private static string CellCaption(TableCell cell)
        => cell.Elements.Find(element => !string.IsNullOrWhiteSpace(element.Text)).Text;

    private static void NameSelector(TableCell cell, string name)
    {
        if (cell.Elements.Count != 1) return;
        var selector = cell.Elements[0];
        if (!selector.IsSelectionDisclosure && !selector.IsRadio) return;
        selector.ToggleLabel = name;
        cell.Elements[0] = selector;
    }

    private static VisualElement OnlyChild(VisualElement parent, string type, string name = null)
    {
        if (parent.hierarchy.childCount != 1) return null;
        var child = parent.hierarchy[0];
        return child.GetIl2CppType().Name == type && (name == null || child.name == name) ? child : null;
    }
}
