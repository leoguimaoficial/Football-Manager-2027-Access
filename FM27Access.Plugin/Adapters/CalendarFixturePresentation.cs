using FM27Access.Navigation;
using FM27Access.Plugin.Server;
using SI.Bindable;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

// Calendar's current fixture list uses ordinary streamed cells. Read the
// supplemental information from the same native slots that draw it.
internal static class CalendarFixturePresentation
{
    internal static bool IsTable(VisualElement table)
        => table?.name == "FixturesTable" && table.parent?.name == "Fixtures";

    internal static bool IsTeamSwitcher(VisualElement element)
    {
        if (element == null) return false;
        var blocker = element.name == "ControllerNavigationBlocker"
            ? element
            : element.parent?.parent?.parent;
        return blocker?.name == "ControllerNavigationBlocker"
            && blocker.parent?.parent?.parent?.name == "QuickFlicksVisible"
            && (ElementBridge.IsInPanel(blocker, "CalendarTool")
                || ElementBridge.IsInPanel(blocker, "CalendarToolFixturesTab")
                || ElementBridge.IsInPanel(blocker, "CalendarFixturesToolSubtab")
                || ElementBridge.IsInPanel(blocker, "FixturesAIClubTool"));
    }

    internal static string TeamSwitcherLabel(VisualElement element)
    {
        if (!IsTeamSwitcher(element)) return null;
        var events = element.TryCast<SIButton>()?.Events;
        if (events?.Count != 1 || events[0]?.TryCast<FM.UI.OpenPanelOrPanelEventContext>() is not { } open) return null;
        var lang = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage);
        bool portuguese = lang.StartsWith("pt", StringComparison.Ordinal);
        return (element.name, open.m_binding.m_path) switch
        {
            ("QuickFlickUp", "previoussibling.IsHuman") => portuguese ? "Equipa anterior" : "Previous team",
            ("QuickFlickDown", "nextsibling.IsHuman") => portuguese ? "Equipa seguinte" : "Next team",
            _ => null,
        };
    }

    internal static string TableCaption(VisualElement table)
    {
        if (!IsTable(table)) return null;
        var component = table.parent?.parent?.parent;
        if (component?.hierarchy.childCount != 2) return null;
        var header = component.hierarchy[0];
        var captions = header.hierarchy.childCount == 3 ? header.hierarchy[2] : null;
        return captions?.hierarchy.childCount == 2
            ? ReadText(captions.hierarchy[1].TryCast<SIText>())
            : null;
    }

    internal static string RowMonth(VisualElement row)
    {
        var month = VisibleChild(row.parent, "ShowMonth");
        return ReadText(VisibleChild(month, "Month")?.TryCast<SIText>());
    }

    internal static bool? HasPlayed(VisualElement table, IReadOnlyList<VisualElement> cells)
    {
        var columns = table.TryCast<StreamedTable>()?.m_columnIDs;
        if (columns == null || columns.Count != cells.Count) return null;
        int result = columns.IndexOf("result");
        if (result < 0 || cells[result].hierarchy.childCount != 1) return null;
        var content = cells[result].hierarchy[0];
        if (content.hierarchy.childCount != 1
            || content.hierarchy[0].TryCast<SIVisible>() is not { } hasResult
            || hasResult.m_binder is not { IsReady: true }) return null;
        // The first unplayed fixture in a virtual row may never have cloned
        // the contents of the hidden result slot.
        if (hasResult.hierarchy.childCount != 0
            && (hasResult.hierarchy.childCount != 1
                || hasResult.hierarchy[0].name != "SIEnabledIsNotDuringMatch")) return null;
        // The result slot remains mounted when a row is recycled. Its native
        // condition, rather than the score or the presence of a button, tells
        // us whether this fixture has been played.
        return hasResult.m_value;
    }

    internal static string SelectionLabel(VisualElement toggle)
    {
        var cell = toggle.parent?.parent;
        var row = cell?.parent;
        if (row?.name != "Cells" || cell.GetIl2CppType().Name != "SelectionCell") return null;
        var columns = FindTable(row)?.TryCast<StreamedTable>()?.m_columnIDs;
        if (columns == null || columns.Count != row.hierarchy.childCount || columns.Count < 5
            || columns[0] != "selection-column" || columns[2] != "date" || columns[4] != "opposition"
            || row.hierarchy[0].Pointer != cell.Pointer) return null;

        var date = SingleText(row.hierarchy[2]);
        var opposition = SingleText(row.hierarchy[4]);
        return date != null && opposition != null ? $"{opposition}, {date}" : null;
    }

    internal static string ResultButtonLabel(VisualElement button)
    {
        var badge = VisibleChild(button, "IconStyleSetter");
        if (badge == null || FindTable(button) == null) return null;
        return WithOutcome(ReadText(VisibleChild(button, "primary-text")?.TryCast<SIText>()), badge);
    }

    internal static string DetailText(VisualElement text, string value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;
        if (text.name == "Attendance" && text.parent?.parent?.name == "AttendanceVisible"
            && InFixtureGrid(text, "HasData"))
            return WithNativeLabel(43782, value);
        if (string.IsNullOrEmpty(text.name)
            && VisibleChild(text.parent, "result") is { } badge
            && InFixtureGrid(text, "PreviousMeetings"))
            return WithOutcome(value, badge);
        return null;
    }

    internal static VisualElement BroadcastIcon(VisualElement cell)
    {
        if (cell?.hierarchy.childCount != 1) return null;
        var component = cell.hierarchy[0];
        if (component.hierarchy.childCount != 2
            || component.hierarchy[1].name != "TVRightsInfo" || FindTable(cell) == null) return null;

        // A recycled cell can still carry the old icon. The visibility
        // switch and its settled binder own whether this match is on TV.
        var template = component.hierarchy[0];
        if (template.hierarchy.childCount != 1) return null;
        var expect = template.hierarchy[0];
        if (expect.hierarchy.childCount != 1
            || expect.hierarchy[0].TryCast<SIVisible>() is not { } visible
            || !ElementBridge.IsVisibleInHierarchy(visible) || visible.m_binder is { IsReady: false }
            || visible.hierarchy.childCount != 1) return null;
        var icon = visible.hierarchy[0];
        return ElementBridge.IsVisible(icon)
            && SpriteHelper.ReadSpriteName(icon)?.StartsWith("tv_small_", StringComparison.Ordinal) == true
            ? icon
            : null;
    }

    internal static bool? ResultBadgePending(VisualElement badge)
    {
        if (FindTable(badge) == null || badge.TryCast<SIStyleSetter>()?.m_core is not { } core) return null;
        if (core.m_binder is { IsReady: false }) return true;
        // The style function can apply its class after the binder reports
        // ready. The score text and its visible button establish a played
        // cell, so the shared row reader can wait for that last native value.
        var score = ReadText(VisibleChild(badge.parent, "primary-text")?.TryCast<SIText>());
        return !string.IsNullOrWhiteSpace(score) && OutcomeId(core) == 0;
    }

    private static string WithOutcome(string score, VisualElement badge)
    {
        if (string.IsNullOrWhiteSpace(score)
            || badge.TryCast<SIStyleSetter>()?.m_core is not { } core
            || core.m_binder is { IsReady: false }) return null;

        // Native localized result nouns. The badge supplies the outcome
        // from this club's perspective, including penalty shootouts.
        var id = OutcomeId(core);
        return id == 0 ? null : WithNativeLabel(id, score);
    }

    private static string WithNativeLabel(int id, string value)
    {
        var label = ServerText.Clean(new SI.Translation.TranslationID(id, string.Empty).GetTranslatedString());
        return string.IsNullOrWhiteSpace(label) ? null : $"{label}, {value}";
    }

    private static int OutcomeId(SIStyleSetterCore core)
    {
        var id = 0;
        var classes = core.m_addedClasses;
        if (classes == null) return 0;
        for (int i = 0; i < classes.Count; i++)
        {
            var style = classes[i];
            int outcomeId = style switch
            {
                "game-concepts-win_small" => 42692,
                "game-concepts-draw_small" => 42687,
                "game-concepts-defeat_small" => 42689,
                _ => 0,
            };
            if (outcomeId == 0) continue;
            if (id != 0 && id != outcomeId) return 0;
            id = outcomeId;
        }
        return id;
    }

    private static VisualElement FindTable(VisualElement element)
    {
        for (var parent = element.parent; parent != null; parent = parent.parent)
        {
            if (IsTable(parent)) return parent;
            if (parent.GetIl2CppType().Name == "StreamedTable") break;
        }
        return null;
    }

    private static bool InFixtureGrid(VisualElement element, string slot)
    {
        bool inSlot = false;
        for (var parent = element.parent; parent != null; parent = parent.parent)
        {
            if (parent.name == slot) inSlot = true;
            if (parent.name is "CalendarToolFixturesGridCompositionSet" or "CalendarToolFixturesTab" or "FixturesAIClubTool")
                return inSlot;
        }
        return false;
    }

    private static VisualElement VisibleChild(VisualElement parent, string name)
    {
        if (parent == null) return null;
        for (int i = 0; i < parent.hierarchy.childCount; i++)
        {
            var child = parent.hierarchy[i];
            if (child.name == name && ElementBridge.IsVisible(child)) return child;
        }
        return null;
    }

    private static string ReadText(SIText text)
        => text != null && ElementBridge.IsVisibleInHierarchy(text) && text.m_binder is not { IsReady: false }
            ? ServerText.Clean(text.text)
            : null;

    private static string SingleText(VisualElement cell)
    {
        string caption = null;
        foreach (var text in NativeTreeQuery.All<SIText>(cell))
        {
            var value = ReadText(text);
            if (string.IsNullOrWhiteSpace(value)) continue;
            if (caption != null) return null;
            caption = value;
        }
        return caption;
    }
}
