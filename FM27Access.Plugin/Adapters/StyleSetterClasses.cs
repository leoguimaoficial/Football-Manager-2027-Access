using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal static class StyleSetterClasses
{
    // FM27 27.2 stores the applied classes on the setter's native core.
    internal static Il2CppSystem.Collections.Generic.List<string> Applied(VisualElement element)
        => element?.TryCast<SI.Bindable.SIStyleSetter>()?.m_core?.m_addedClasses;

    internal static string Read(VisualElement element)
    {
        var classes = Applied(element);
        if (classes == null) return null;
        var values = new List<string>(classes.Count);
        for (int i = 0; i < classes.Count; i++) values.Add(classes[i]);
        return string.Join(" ", values);
    }
}
