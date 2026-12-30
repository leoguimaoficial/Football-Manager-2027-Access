using System.Collections.Generic;
using FM27Access.Navigation;
using FM27Access.Speech;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

/// <summary>
/// The position-picker pitch (Create a New Recruitment Focus step 1, the transfer-advert block) read
/// forward into the slot-keyed toggles the HTML grid renders.
///
/// The widget is the same FMTacticsPanel that draws a lineup, but every occupied slot here is a
/// filter toggle rather than a player. Walked flat it emits a run of bare checkboxes labelled with
/// the game's position text alone — a 3-4-2-1 gives three identical "D (C)" and two identical "DM"
/// with nothing to separate them, because the only thing that distinguishes them is where they sit
/// on the pitch. Sighted players read that off the pitch; consolidated into a grid, the row and
/// column headers carry it instead.
///
/// Extraction is live per render. If a visible button cannot be mapped to
/// one position, decline the grid so the original controls remain reachable.
/// </summary>
internal static class PositionPicker
{
    /// <summary>
    /// The pitch's occupied slots as slot code -> toggle adapter ("DCR" -> the "D (C)" checkbox).
    /// Empty when this pitch is not a picker or nothing readable was found.
    /// </summary>
    internal static Dictionary<string, IAccessibleElement> ReadToggles(VisualElement pitch)
    {
        var bySlot = new Dictionary<string, IAccessibleElement>();
        if (!Collect(pitch, bySlot))
        {
            Degrade.Note("position picker: ambiguous or unmapped position, keeping the original controls");
            bySlot.Clear();
        }
        return bySlot;
    }

    private static bool Collect(VisualElement el, Dictionary<string, IAccessibleElement> bySlot)
    {
        if (!ElementBridge.IsVisible(el)) return true;
        if (el.GetIl2CppType().Name == "FMPitchIndicator")
            return AddSlot(el, bySlot);
        for (int i = 0; i < el.hierarchy.childCount; i++)
            if (!Collect(el.hierarchy[i], bySlot)) return false;
        return true;
    }

    // One slot. An unoccupied slot holds no button at all (the formation simply has nobody there),
    // which is an empty cell, not a failure — only a slot that HAS a button we cannot turn into a
    // toggle is worth a note.
    private static bool AddSlot(VisualElement indicator, Dictionary<string, IAccessibleElement> bySlot)
    {
        string slot = indicator.name;
        VisualElement button = null;
        if (!FindPositionButton(indicator, ref button)) return false;
        if (button == null) return true;
        if (string.IsNullOrEmpty(slot) || !PitchNavigation.TryGetCoord(slot, out _, out _)) return false;

        var adapter = ElementBridge.CreateAdapter(button, ElementClassification.Button);
        return adapter != null && bySlot.TryAdd(slot, adapter);
    }

    private static bool FindPositionButton(VisualElement el, ref VisualElement button)
    {
        if (!ElementBridge.IsVisible(el)) return true;
        if (el.GetIl2CppType().Name == "SIButton"
            && Adapters.PitchPositionAdapter.IsPitchPositionButton(el))
        {
            if (button != null) return false;
            button = el;
            return true;
        }
        for (int i = 0; i < el.hierarchy.childCount; i++)
            if (!FindPositionButton(el.hierarchy[i], ref button)) return false;
        return true;
    }
}
