using FM27Access.Plugin.Contexts;
using FM27Access.Plugin.Adapters;
using SI.Bindable;
using UnityEngine.UIElements;
using Panel = SI.Bindable.Panel;

namespace FM27Access.Plugin.Server;

internal static class OnlineLobbySurface
{
    private const string CareerGuestStatus = "OnlineManagerAndGameStatusFullscreen";

    private static bool IsPortuguese => DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage)
        .StartsWith("pt", StringComparison.Ordinal);

    internal static VisualElement TitleElement(VisualElement panel)
    {
        if (panel == null) return null;
        if (IsJoinPasswordDialog(panel))
            return UniqueTitle(NativeTreeQuery.All<VisualElement>(panel, "title-frame"), "title");
        if (panel.name == CareerGuestStatus)
            return UniqueTitle(NativeTreeQuery.All<VisualElement>(panel, "dashboard-focus-header-default"), "text");
        if (panel.name == "MatchSyncingPanel")
        {
            var body = NativeTreeQuery.All<VisualElement>(panel, "body")
                .Where(part => part.parent?.name == "notifications-modal-dialog-default-default");
            return UniqueTitle(body, "title");
        }
        if (panel.name is not ("OnlineStartOrJoinReport" or "OnlineLobbyBrowser" or "NewOnlineGamePreferences"))
            return null;

        var labels = NativeTreeQuery.All<VisualElement>(panel, "reports-header-navigation-default-type-menu-header")
            .SelectMany(header => NativeTreeQuery.All<VisualElement>(header, "navigation-browser_tab-label-default"));
        return UniqueTitle(labels, "text");
    }

    private static SIText UniqueTitle(IEnumerable<VisualElement> containers, string name)
    {
        SIText title = null;
        foreach (var container in containers)
        {
            for (int i = 0; i < container.hierarchy.childCount; i++)
            {
                var child = container.hierarchy[i];
                if (child.name != name || child.TryCast<SIText>() is not { } text
                    || !ElementBridge.IsVisibleInHierarchy(text) || string.IsNullOrWhiteSpace(text.text)) continue;
                if (title != null) return null;
                title = text;
            }
        }
        return title;
    }

    internal static bool IsJoinPasswordDialog(VisualElement panel)
        => panel?.name == "JoinOnlineLobbyEnterPasswordDialog";

    internal static SIButton CancelButton(Panel panel)
    {
        var wrapper = panel?.name switch
        {
            "JoinOnlineLobbyEnterPasswordDialog" or "JoinOnlineLobbyCard" => "button-secondary-label-0",
            "EditManagerPasswordDialog" => "cancelbutton",
            _ => null,
        };
        if (wrapper == null) return null;
        SIButton cancel = null;
        foreach (var button in NativeTreeQuery.All<SIButton>(panel, "button-secondary-label"))
        {
            if (button.parent?.name != wrapper || button.parent.parent?.name != "notifications-modal-dialog-actions-default"
                || !ElementBridge.IsVisibleInHierarchy(button) || !button.enabledInHierarchy
                || !button.CanSubmit && !NativeButtonCommand.HasBoundCommand(button)) continue;
            if (cancel != null) return null;
            cancel = button;
        }
        return cancel;
    }

    internal static SIText SpeedValue(VisualElement slider)
    {
        if (slider.name != "slider") return null;
        var valueRow = slider.parent?.parent?.parent;
        var settingsRow = valueRow?.parent;
        if (settingsRow?.name != "setting_line-type-slider_with_text"
            || settingsRow.parent?.name is not ("SlowestMatchSpeedSetting" or "SlowestSpeedBetweenHighlightsSetting"))
            return null;
        return DirectCaption(valueRow, "text");
    }

    internal static string PendingManagersLabel(VisualElement element)
    {
        if (!string.IsNullOrEmpty(element.name) || element.parent?.parent is not { } pending
            || pending.name != "managersnotcontinued" || pending.GetIl2CppType().Name != "SIVisible"
            || OnlyChild(element, "VisualElement", "contentpadding") is not { } content
            || DirectCaption(content, "") is not { } caption
            || !int.TryParse(caption.text, out int count) || count < 1
            || element.TryCast<SIButton>() is not { } button) return null;

        var state = IsPortuguese
            ? count + (count == 1 ? " treinador por continuar" : " treinadores por continuar")
            : count + (count == 1 ? " manager yet to continue" : " managers yet to continue");
        var title = NativeButtonCommand.Label(button);
        return string.IsNullOrWhiteSpace(title) ? state : title + ", " + state;
    }

    private static SIText DirectCaption(VisualElement parent, string name)
    {
        if (parent == null) return null;
        for (int i = 0; i < parent.hierarchy.childCount; i++)
        {
            var child = parent.hierarchy[i];
            if (child.name == name && child.TryCast<SIText>() is { } text
                && ElementBridge.IsVisibleInHierarchy(text) && !string.IsNullOrWhiteSpace(text.text))
                return text;
        }
        return null;
    }

    internal static bool IsServerTable(VisualElement table)
        => table.name == "LobbyListTable" && table.parent?.name == "servers"
            && ElementBridge.IsInPanel(table, "OnlineLobbyBrowser");

    internal static VisualElement ServerSearchStatus(VisualElement servers)
    {
        if (servers.hierarchy.childCount < 2 || !ElementBridge.IsInPanel(servers, "OnlineLobbyBrowser"))
            return null;
        var display = servers.hierarchy[0];
        return display.GetIl2CppType().Name == "BindableSwitchElement" && display.hierarchy.childCount == 2
            && display.hierarchy[0].name == "SearchingText" && display.hierarchy[1].name == "CountText"
            && servers.hierarchy[1].name == "LobbyListTable" ? display : null;
    }

    internal readonly record struct SearchState(IntPtr Owner, bool Searching, int Rows);

    internal static SearchState? ReadSearchState(IReadOnlyList<InteractivePanels.PanelView> panels,
        SearchState? previous = null)
    {
        VisualElement servers = null;
        foreach (var entry in panels)
        {
            if (entry.Panel is not Panel panel || panel.name != "OnlineLobbyBrowser") continue;
            foreach (var group in NativeTreeQuery.All<VisualElement>(panel, "servers"))
            {
                if (!ElementBridge.IsVisibleInHierarchy(group)) continue;
                if (servers != null) return null;
                servers = group;
            }
        }
        if (servers == null || ServerSearchStatus(servers) is not { } display) return null;
        var results = servers.hierarchy[1];
        bool hasResults = ElementBridge.IsVisibleInHierarchy(results);
        if (SearchCaption(display, out bool searching) == null || (!searching && !hasResults))
        {
            // An in-between switch must not erase the last observation from
            // this owner, or the eventual ready transition will be missed.
            return previous?.Owner == display.Pointer ? previous : null;
        }
        int rows = hasResults ? new TableContext(results, cache: null).RowCount() : 0;
        return new SearchState(display.Pointer, searching, rows);
    }

    private static string SearchCaption(VisualElement display, out bool searching)
    {
        searching = false;
        if (display.hierarchy.childCount != 2) return null;
        var pending = display.hierarchy[0];
        var ready = display.hierarchy[1];
        if (pending.name != "SearchingText" || ready.name != "CountText") return null;
        searching = ElementBridge.IsVisibleInHierarchy(pending);
        if (searching == ElementBridge.IsVisibleInHierarchy(ready)) return null;
        var text = (searching ? pending : ready).TryCast<SIText>()?.text;
        return string.IsNullOrWhiteSpace(text) ? null : text;
    }

    // Keep one live source while the native switch hides/reveals its labels.
    // A search can settle after the ordinary post-command body refresh.
    internal sealed class SearchStatus(VisualElement display) : PluginAdapterBase(display)
    {
        public override string Role => "text";
        public override bool CanActivate => false;
        public override string GetLabel() => SearchCaption(Element, out _) ?? "";
        public override string GetAnnouncement() => GetLabel();
        public override string GetState() => "";
        public override void Activate() => throw new NotSupportedException();
    }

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

    internal static bool IsCareerManagerTable(VisualElement table)
        => table.name == "table" && table.parent?.parent?.name == "OnlineManagerOptionsTable"
            && (ElementBridge.IsInPanel(table, "OnlineManagerAndGameStatus")
                || ElementBridge.IsInPanel(table, CareerGuestStatus));

    internal static void DescribeManager(IReadOnlyList<VisualElement> cells, TableRow row, bool draft)
    {
        // Both online tables use these platform and account cells. The Draft
        // table has a trailing readiness column and its offline variant has
        // a different row template.
        if (cells.Count != (draft ? 11 : 10) || cells[0].GetIl2CppType().Name != "SelectionCell"
            || OnlyChild(cells[1], "BindingExpect") is not { } platformBinding
            || OnlyChild(platformBinding, "SIAspectRatioFitter") is not { } platformFrame
            || OnlyChild(platformFrame, "SIImage") is not { } platformIcon) return;

        if (ElementBridge.IsVisibleInHierarchy(platformIcon))
        {
            var sprite = SpriteHelper.ReadSpriteName(platformIcon);
            var platform = sprite switch
            {
                string id when id.StartsWith("steam-light-medium_", StringComparison.Ordinal) => "Steam",
                string id when id.StartsWith("xbox-light-medium_", StringComparison.Ordinal) => "Xbox",
                _ => null,
            };
            if (platform != null) row.Cells[1].Elements.Add(new TableCellElement { Text = platform });
        }

        var user = CellCaption(row.Cells[3]);
        var manager = CellCaption(row.Cells[2]);
        var name = !string.IsNullOrWhiteSpace(user) ? user : manager;
        if (string.IsNullOrWhiteSpace(name)) return;
        row.SelectionLabel = name;
        NameSelector(row.Cells[0], name);
        if (!draft) QualifyActions(row.Cells[7], name);

        QualifyActions(row.Cells[8], ManagerPasswordTitle + ", " + name);
        var admin = row.Cells[9].Elements;
        if (admin.Count == 1 && admin[0].IsToggle)
        {
            var control = admin[0];
            control.ToggleLabel = name + ", " + (IsPortuguese ? "Administrador" : "Administrator");
            admin[0] = control;
        }
    }

    private static void QualifyActions(TableCell cell, string context)
    {
        for (int i = 0; i < cell.Elements.Count; i++)
        {
            var action = cell.Elements[i];
            if (!action.CanActivate || string.IsNullOrWhiteSpace(action.Text)) continue;
            action.Text += ", " + context;
            cell.Elements[i] = action;
        }
    }

    internal static bool IsManagerPasswordDialog(VisualElement panel) => panel?.name == "EditManagerPasswordDialog";

    internal static string ManagerPasswordTitle => IsPortuguese ? "Senha do treinador" : "Manager password";

    internal static VisualElement InviteTitleElement(VisualElement panel)
    {
        if (panel?.name != "InviteFriendsDialog") return null;
        VisualElement title = null;
        foreach (var template in NativeTreeQuery.All<VisualElement>(panel, "notifications-modal-dialog-default-default"))
        {
            if (template.hierarchy.childCount == 0) continue;
            var candidate = template.hierarchy[0];
            if (candidate.name != "text" || candidate.TryCast<SIText>() == null
                || !ElementBridge.IsVisibleInHierarchy(candidate)) continue;
            if (title != null) return null;
            title = candidate;
        }
        return title;
    }

    internal static string InviteButtonLabel(VisualElement button)
    {
        if (button.name != "button-primary-leading-icon-label"
            || button.parent?.name != "button-primary-leading-icon-label-0"
            || !ElementBridge.IsInPanel(button, "InviteFriendsDialog")) return null;
        var row = button.parent?.parent?.parent?.parent?.parent;
        if (row?.name != "TextRowMapper" || row.hierarchy.childCount == 0 || button.hierarchy.childCount == 0)
            return null;
        var account = row.hierarchy[0].TryCast<SIText>();
        var caption = button.hierarchy[button.hierarchy.childCount - 1].TryCast<SIText>();
        if (account == null || caption == null || !ElementBridge.IsVisibleInHierarchy(account)
            || !ElementBridge.IsVisibleInHierarchy(caption)) return null;
        var name = account.text;
        var action = caption.text;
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
