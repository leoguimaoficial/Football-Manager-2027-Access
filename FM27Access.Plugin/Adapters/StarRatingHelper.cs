using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal static class StarRatingHelper
{
    internal static string ReadStarLabel(VisualElement starRatingElement)
    {
        var starRating = starRatingElement.TryCast<FM.UI.FMStarRatingTemp>();
        int minValue = starRating.m_minValue;
        int maxValue = starRating.m_maxValue;

        if (minValue == maxValue)
            return FormatStars(minValue);

        return $"{FormatStars(minValue)} to {FormatStars(maxValue)}";
    }

    /// <summary>
    /// Star label for a widget whose rating may not have bound yet. Returns false (with no label)
    /// when the widget is unbound — m_minValue/m_maxValue sit at -1 until their binding resolves —
    /// so a caller never emits a misleading "0 stars" for a rating that has simply not loaded.
    /// </summary>
    internal static bool TryReadStarLabel(VisualElement starRatingElement, out string label)
    {
        label = null;
        var starRating = starRatingElement.TryCast<FM.UI.FMStarRatingTemp>();
        if (starRating == null) return false;

        int minValue = starRating.m_minValue;
        int maxValue = starRating.m_maxValue;
        if (minValue < 0 || maxValue < 0) return false;

        label = minValue == maxValue
            ? FormatStars(minValue)
            : $"{FormatStars(minValue)} to {FormatStars(maxValue)}";
        return true;
    }

    internal static string FormatStars(int value)
    {
        int full = value / 2;
        int half = value % 2;

        if (full == 0 && half == 0)
            return "0 stars";
        if (full == 0 && half == 1)
            return "half a star";
        if (half == 1)
            return $"{full} and a half stars";
        if (full == 1)
            return "1 star";
        return $"{full} stars";
    }

    internal static VisualElement FindDescendantByType(VisualElement root, string typeName)
    {
        for (int i = 0; i < root.hierarchy.childCount; i++)
        {
            var child = root.hierarchy[i];
            if (child.GetIl2CppType().Name == typeName)
                return child;
            var found = FindDescendantByType(child, typeName);
            if (found != null)
                return found;
        }
        return null;
    }
}
