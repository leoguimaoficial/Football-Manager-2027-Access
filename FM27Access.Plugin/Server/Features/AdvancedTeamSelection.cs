using FM27Access.Plugin.Contexts;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

internal static class AdvancedTeamSelection
{
    private const string PanelName = "GameCreationAdvancedSetupChooseTeamScreen";

    internal static bool IsTeamTable(VisualElement table)
    {
        if (!string.IsNullOrEmpty(table.name)) return false;
        for (var parent = table.parent; parent != null; parent = parent.parent)
        {
            if (parent.name == "Table") return ElementBridge.IsInPanel(parent, PanelName);
            if (parent.name == "TabsContent" || parent is SI.Bindable.Panel) break;
        }
        return false;
    }

    internal static void DescribeTeam(IReadOnlyList<VisualElement> cells, TableRow row)
    {
        // Club and senior nation lists lead with the selector and the team
        // identity. The final column contains the expectation or ranking.
        if (cells.Count != 3 || cells[0].GetIl2CppType().Name != "SelectionCell"
            || row.Cells[0].Elements.Count != 1 || row.Cells[1].Elements.Count != 1) return;
        var selector = row.Cells[0].Elements[0];
        var name = row.Cells[1].Elements[0].Text;
        if ((!selector.IsRadio && !selector.IsSelectionDisclosure) || string.IsNullOrWhiteSpace(name)) return;
        selector.ToggleLabel = name;
        row.Cells[0].Elements[0] = selector;
        row.SelectionLabel = name;
    }

    internal static string NationRandomLabel(VisualElement button)
    {
        if (button.name != "buttons-button-base-default" || button.parent?.parent?.name != "RandomButton"
            || button.hierarchy.childCount != 1 || button.hierarchy[0].name != "game-concepts-random"
            || !ElementBridge.IsInPanel(button, PanelName)) return null;
        var language = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage);
        return language.StartsWith("pt", StringComparison.Ordinal) ? "Nação aleatória" : "Random nation";
    }
}
