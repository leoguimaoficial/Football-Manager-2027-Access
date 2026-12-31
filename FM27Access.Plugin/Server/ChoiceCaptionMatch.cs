#nullable enable
using System;
using System.Collections.Generic;

namespace FM27Access.Plugin.Server;

// Compare official native strings only. A duplicate is ambiguous even when one
// row happens to occupy the stale cached index; never guess a replacement.
internal static class ChoiceCaptionMatch
{
    internal static string? ResultView(IReadOnlyList<string?> choices, int index, double? selected,
        double? bound, bool basic, bool detailed, string? face)
    {
        if (choices.Count != 2 || index is < 0 or > 1 || selected != index || bound != index
            || basic == detailed || basic != (index == 0) || string.IsNullOrWhiteSpace(face)
            || string.IsNullOrWhiteSpace(choices[index]) || choices[0] == choices[1]) return null;
        return choices[index];
    }

    internal static int NavigationCursor(int current, string? face, IReadOnlyList<string?> choices,
        IReadOnlyList<bool> folders)
    {
        if (current < 0 || current >= folders.Count || choices.Count != folders.Count || !folders[current])
            return current;
        int match = Unique(face, choices);
        return match >= 0 && !folders[match] ? match : current;
    }

    internal static int Unique(string? current, IReadOnlyList<string?> choices)
    {
        if (string.IsNullOrEmpty(current)) return -1;
        int found = -1;
        for (int i = 0; i < choices.Count; i++)
        {
            if (!string.Equals(current, choices[i], StringComparison.Ordinal)) continue;
            if (found >= 0) return -1;
            found = i;
        }
        return found;
    }
}
