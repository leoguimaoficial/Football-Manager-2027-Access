using FM27Access.Plugin.Adapters;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

// The menu's SelectedIndex stays at -1. A player change replaces the person
// bound to the original position. Read that position, not the recycled menu
// row, the player's display name or the still unchanged substitution allowance.
internal sealed class MatchPlayerChange
{
    private readonly VisualElement _slot;
    internal bool Quick { get; }
    private readonly string _original;
    private string _target;
    private bool _readInterrupted;

    private MatchPlayerChange(VisualElement slot, bool quick)
    {
        _slot = slot;
        Quick = quick;
        _original = ReadSlot();
    }

    internal static MatchPlayerChange ForPicker(DropdownAdapter picker)
    {
        var element = picker.BackingElement;
        if (element.name != "dropdown-base-no-background" || !ElementBridge.IsInPanel(element, "MatchTactics"))
            return null;
        for (var parent = element.hierarchy.parent; parent != null; parent = parent.hierarchy.parent)
        {
            if (parent.name != "parent-anchor" || ScreenWalker.FindDescendantNamed(parent, "playerValidSwitch") == null)
                continue;
            for (var slot = parent; slot != null; slot = slot.hierarchy.parent)
                if (BindingRecords.NodeOf(slot) != null) return new MatchPlayerChange(slot, false);
        }
        return null;
    }

    internal static MatchPlayerChange ForCard(DropdownAdapter card)
        => new(MatchSquadReadout.FindRowRoot(card.BackingElement), true);

    internal static string CardIdentity(VisualElement card)
        => PersonIdentity(MatchSquadReadout.FindRowRoot(card), "Person");

    internal static string PersonIdentity(VisualElement root, string field)
    {
        var node = root == null ? null : BindingRecords.NodeOf(root);
        if (node == null) return null;
        if (root.name == "BindingRoot_SquadOverviewPlayerBlock")
            node = BindingRecords.FindNode(node, "playerInfo", 0)
                ?? BindingRecords.FindNode(node, "playerinfo", 0);
        var person = node == null ? null : BindingRecords.FindNode(node, field, 2);
        return person == null ? null : BindingRecords.ReferenceIdentity(
            BindingRecords.PersonOf(BindingRecords.ValueOf(person)));
    }

    private string ReadSlot()
    {
        if (_slot?.panel == null || !ElementBridge.IsVisibleInHierarchy(_slot)) return null;
        return PersonIdentity(_slot, Quick ? "Person" : "Player");
    }

    internal bool Prepare(DropdownAdapter picker, int index, string label, out bool player)
    {
        _target = picker.PlayerChoiceIdentity(index, label, out bool command);
        player = _target != null;
        if (!player) return !Quick && command;
        return _original != null && ReadSlot() == _original && _target != _original;
    }

    // A refusal dialog (for example, no substitutions left) replaces the
    // match controls. Stop observing the previous screen as soon as it opens.
    internal bool Observe(out bool applied)
    {
        applied = false;
        try
        {
            applied = _target != null && ReadSlot() == _target;
            return applied || _slot?.panel == null
                || FM27PanelCatalog.GetForegroundPanel()?.name == "GenericModalDialog";
        }
        catch (System.Exception ex)
        {
            // A transient binding read can fail while the new player is loading.
            // Keep observing within the existing budget without replaying the choice.
            if (!_readInterrupted)
                Speech.Degrade.Note($"player change read interrupted ({ex.GetType().Name})");
            _readInterrupted = true;
            return false;
        }
    }
}
