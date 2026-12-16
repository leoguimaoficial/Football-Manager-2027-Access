using FM27Access.Plugin.Server;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal sealed class CompetitionStatsCategoryAdapter : CheckBoxAdapter
{
    private const string Panel = "CompetitionSitePlayerStatsCard";
    private const string Categories = "CategoriesList";
    private const string CategoryGroup = "SIRadioGroup_PlayerStatsType";

    private CompetitionStatsCategoryAdapter(VisualElement checkbox) : base(checkbox) { }

    internal static CompetitionStatsCategoryAdapter TryCreate(VisualElement checkbox)
        => CategoryLabel(checkbox) != null ? new(checkbox) : null;

    public override string Role => "button";
    public override string GetLabel() => CategoryLabel(Element);
    public override string GetState() => Element.Cast<Toggle>().value ? "expanded" : "collapsed";
    internal override IReadOnlyList<string> FoldedTexts() => Array.Empty<string>();

    // The native checkbox is a disclosure. Its own caption stays the same
    // while the next-action caption and the sibling radio list change.
    private static string CategoryLabel(VisualElement checkbox)
    {
        var header = checkbox?.hierarchy.parent;
        if (header?.GetIl2CppType().Name != "BindingExpect"
            || header.hierarchy.parent?.hierarchy.parent is not { name: "Content" } row
            || FindByName(checkbox, "RIghtFrame") is not { } action
            || FindByName(action, "ExpandText") == null
            || FindByName(checkbox, "LeftFrame") is not { } label
            || !IsCategoryRow(row)) return null;
        return ReadCaption(FindByName(label, "LableText"));
    }

    private static bool IsCategoryRow(VisualElement row)
    {
        for (var ancestor = row.hierarchy.parent; ancestor != null; ancestor = ancestor.hierarchy.parent)
        {
            if (ancestor.GetIl2CppType().Name == "Panel") break;
            if (ancestor.name == Categories && ancestor.GetIl2CppType().Name == "StreamedObjectList")
                return ElementBridge.IsInPanel(ancestor, Panel);
        }
        return false;
    }

    internal static string GroupLabel(VisualElement group)
    {
        var expansion = group.hierarchy.parent;
        var row = expansion?.hierarchy.parent;
        if (group.name != CategoryGroup || expansion?.name != "SIVisible_ContentExpanded"
            || row?.name != "Content") return null;
        for (int i = 0; i < row.hierarchy.childCount; i++)
        {
            var template = row.hierarchy[i];
            if (template.GetIl2CppType().Name != "TemplateContainer") continue;
            var expect = template.hierarchy.childCount == 1 ? template.hierarchy[0] : null;
            var checkbox = expect?.hierarchy.childCount == 1 ? expect.hierarchy[0] : null;
            if (checkbox?.GetIl2CppType().Name == "SICheckBox") return CategoryLabel(checkbox);
        }
        return null;
    }

    internal static bool IsResultsTitle(VisualElement text)
        => text?.hierarchy.parent is { name: "TitleFrame" } title
           && title.hierarchy.parent?.name == "Right"
           && text.GetIl2CppType().Name == "SIText"
           && title.hierarchy.childCount > 0 && title.hierarchy[0].Pointer == text.Pointer
           && ElementBridge.IsInPanel(text, Panel);

    internal static string ResultsTableLabel(VisualElement table)
    {
        if (!IsResultsTable(table)) return null;
        var title = FindByName(table.hierarchy.parent.hierarchy.parent, "TitleFrame");
        var text = title?.hierarchy.childCount > 0 ? title.hierarchy[0] : null;
        return ResultsTitle(text);
    }

    internal static bool IsResultsTable(VisualElement table)
        => table.hierarchy.parent is { name: "TableFrame" } frame
           && frame.hierarchy.parent?.name == "Right" && ElementBridge.IsInPanel(table, Panel);

    internal static string ResultsTitle(VisualElement text)
        => IsResultsTitle(text) ? ReadCaption(text) : null;

    private static string ReadCaption(VisualElement text)
    {
        if (text == null || !ElementBridge.IsVisible(text)) return null;
        var label = ServerText.Clean(text.TryCast<TextElement>()?.text);
        return string.IsNullOrWhiteSpace(label) ? null : label;
    }
}
