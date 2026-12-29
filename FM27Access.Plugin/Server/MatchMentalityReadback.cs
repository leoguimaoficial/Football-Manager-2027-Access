using SI.Bindable;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

// The match header hides its entire strip when the game queues a tactical
// change. The dropdown loses its binding key and index, but retains the
// selected record. Verify that record on the very same match and switch.
internal sealed class MatchMentalityReadback
{
    private readonly VisualElement _switch;
    private readonly VisualElement _root;
    private readonly string _match;

    private MatchMentalityReadback(VisualElement owner, VisualElement root, string match)
    {
        _switch = owner;
        _root = root;
        _match = match;
    }

    internal static MatchMentalityReadback Capture(SIDropdown dropdown, int index, string caption)
    {
        if (dropdown.name != "mentality" || dropdown.SelectionValueBinding != "match.tactic.mentalitydropdown"
            || !ElementBridge.IsInPanel(dropdown, "OverviewHeader")
            || Selected(dropdown) != (index, caption)) return null;
        var owner = dropdown.parent;
        while (owner != null && owner.name != "PendingChangesSwitch") owner = owner.parent;
        if (owner == null || !ElementBridge.IsVisibleInHierarchy(owner)) return null;
        var root = owner.parent;
        while (root != null && root.name != "BindingRoot") root = root.parent;
        if (root == null) return null;
        var match = MatchNode(root);
        string identity = Identity(match);
        return identity == null ? null : new MatchMentalityReadback(owner, root, identity);
    }

    internal (int Index, string Caption) Read(SIDropdown dropdown)
    {
        if (dropdown.panel == null || !ElementBridge.IsVisibleInHierarchy(_switch)
            || ScreenWalker.FindDescendantNamed(_switch, "mentality")?.Pointer != dropdown.Pointer
            || ScreenWalker.FindDescendantNamed(_switch, "PendingChanges") is not { } pending
            || !ElementBridge.IsVisibleInHierarchy(pending)
            || ElementBridge.IsVisibleInHierarchy(dropdown)) return (-1, null);
        var match = MatchNode(_root);
        if (Identity(match) != _match) return (-1, null);
        var flag = BindingRecords.FindNode(match, "MatchTeamHasPendingChanges", 0);
        return flag != null && BindingRecords.FlagOf(BindingRecords.ValueOf(flag)) == true
            ? Selected(dropdown) : (-1, null);
    }

    private static IReadOnlyNode MatchNode(VisualElement root)
    {
        var node = BindingRecords.NodeOf(root);
        // The strip's own Match is nested under the header's binding
        // context. A separate competition-only Match sits at the root.
        return node == null ? null : BindingRecords.FindNode(node, "Match", 2);
    }

    private static string Identity(IReadOnlyNode match)
        => match == null ? null : BindingRecords.ReferenceIdentity(
            BindingRecords.ValueOf(match)?.Get()?.TryCast<SI.Interop.InteropReference>());

    private static (int Index, string Caption) Selected(SIDropdown dropdown)
    {
        var record = BindingRecords.RecordOf(dropdown.SelectedValue);
        if (record == null) return (-1, null);
        var fields = BindingRecords.Fields(record);
        var number = BindingRecords.NumberOf(BindingRecords.Field(fields, "PropertyValue"));
        var caption = BindingRecords.TextOf(BindingRecords.Field(fields, "DisplayValue"));
        // The native mentality values are one-based. Require both the exact
        // ordinal and the localized caption, just as on the visible strip.
        return number is >= 1 and <= 7 && number.Value == (int)number.Value
            ? ((int)number.Value - 1, caption) : (-1, null);
    }
}
