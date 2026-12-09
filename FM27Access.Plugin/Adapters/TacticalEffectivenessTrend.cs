using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal static class TacticalEffectivenessTrend
{
    internal static string Append(VisualElement gauge, string value)
    {
        if (!ElementBridge.IsInPanel(gauge, "TacticalEffectivenessCard")) return value;
        for (var child = gauge; child.hierarchy.parent is { } parent; child = parent)
        {
            if (parent.GetIl2CppType().Name == "Panel") break;
            var icon = TrendBesideGauge(child, parent);
            if (icon == null) continue;
            var asset = SpriteHelper.ReadSpriteName(icon);
            string trend = asset switch
            {
                "Union-2_2x" or "Union-2_3x" => "Slight increase",
                "Union-3_2x" or "Union-3_3x" => "Slight decrease",
                "Union-4_2x" or "Union-4_3x"
                    or "decrease-negative_small_2x" or "decrease-negative_small_3x" => "Decrease",
                "increase-positive_small_2x" or "increase-positive_small_3x" => "Increase",
                _ => null,
            };
            return trend == null ? value : value + ", " + trend;
        }
        return value;
    }

    private static VisualElement TrendBesideGauge(VisualElement child, VisualElement parent)
    {
        var children = parent.hierarchy;
        VisualElement slot;
        // The key-factor row ends with adjacent trend and radial components.
        if (children.childCount == 4 && children[3].Pointer == child.Pointer
            && children[1].GetIl2CppType().Name == "SIText"
            && child.GetIl2CppType().Name == "ComponentElement"
            && children[2].GetIl2CppType().Name == "ComponentElement")
            slot = children[2];
        // The section and overall gauges place the trend remapper after the gauge.
        else if (children.childCount is 2 or 4 && children[0].Pointer == child.Pointer
            && parent.GetIl2CppType().Name == "BindingRemapper"
            && children[1].GetIl2CppType().Name == "BindingRemapper")
            slot = children[1];
        else
            return null;

        if (slot.hierarchy.childCount != 1) return null;
        var template = slot.hierarchy[0].TryCast<TemplateContainer>();
        if (template?.templateSource?.name != "TacticalEffectivenessTrendArrow") return null;

        // The native switch realizes a single glyph when the comparison has
        // a change to show. The asset identifies the direction and strength.
        VisualElement element = template;
        for (int i = 0; i < 5 && element.hierarchy.childCount == 1; i++)
            element = element.hierarchy[0];
        return element.GetIl2CppType().Name == "SIImage" && ElementBridge.IsVisibleInHierarchy(element)
            ? element : null;
    }
}
