using FM27Access.Plugin.Server;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal static class PlayerAttributeHighlights
{
    internal static string PickerLabel(VisualElement checkbox)
    {
        var style = checkbox.hierarchy.parent;
        if (style?.name != "highlight" || checkbox.name != "CheckboxDefault"
            || !ElementBridge.IsInPanel(checkbox, "PlayerSearchConditionFiltersCard")) return null;

        var caption = NativeText(checkbox, "text", 1);
        if (caption == null) return null;

        for (var up = style.hierarchy.parent; up != null; up = up.hierarchy.parent)
        {
            if (up.name != "attributes-list" || up.GetIl2CppType().Name != "VisualElement") continue;
            var legend = SyntheticTables.FindDescendantNamed(up.hierarchy.parent, "highlighted-role-key-visible", 1);
            var highlight = ReadHighlight(style, legend);
            return highlight == null ? caption : $"{caption}, {highlight}";
        }
        return caption;
    }

    internal static string ComparisonHighlight(VisualElement label)
    {
        var cell = label.hierarchy.parent?.hierarchy.parent;
        var style = cell?.hierarchy.parent;
        if (style?.name != "AttributeHighlightStyleSetter" || style.hierarchy.childCount != 4
            || style.hierarchy[0].Pointer != cell.Pointer
            || !ElementBridge.IsInPanel(style, "OnThePitchComparisonCard")) return null;

        for (var up = style.hierarchy.parent; up != null; up = up.hierarchy.parent)
        {
            if (up.GetIl2CppType().Name != "StreamedTable") continue;
            var group = up.hierarchy.parent?.hierarchy.parent;
            var legend = group == null ? null : SyntheticTables.FindDescendantNamed(group, "HighlightKeySwitch", 0);
            return ReadHighlight(style, legend);
        }
        return null;
    }

    private static string ReadHighlight(VisualElement style, VisualElement legend)
    {
        if (legend == null || !ElementBridge.IsVisibleInHierarchy(legend)) return null;
        var classes = StyleSetterClasses.Applied(style);
        if (classes == null) return null;
        foreach (string applied in classes)
        {
            string frameName = applied switch
            {
                "attributes-row-number-key" => "KeyFrame",
                "attributes-row-number-preference" => "PreferredFrame",
                _ => null,
            };
            if (frameName == null) continue;
            var frame = SyntheticTables.FindDescendantNamed(legend, frameName, 5);
            return NativeText(frame, "text", 1);
        }
        return null;
    }

    private static string NativeText(VisualElement owner, string name, int depth)
    {
        if (owner == null) return null;
        var element = SyntheticTables.FindDescendantNamed(owner, name, depth);
        if (element == null || !ElementBridge.IsVisibleInHierarchy(element)) return null;
        var text = ServerText.Clean(element.TryCast<SI.Bindable.SIText>()?.text);
        return string.IsNullOrWhiteSpace(text) ? null : text;
    }
}
