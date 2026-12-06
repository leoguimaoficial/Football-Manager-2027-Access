using SI.Bindable;
using SI.Bindable.Reference.Core;
using UnityEngine.UIElements;
using FM27Access.Plugin.Server;
using Panel = SI.Bindable.Panel;

namespace FM27Access.Plugin.Adapters;

/// <summary>
/// The player profile's Transfer tab mixes one report with commands already
/// available through the same player's native Actions menu.
/// </summary>
internal sealed class TransferReportButtonAdapter : ButtonAdapter
{
    private const uint TransferStatusPanelId = 2702149120;
    private const string TransferStatusTabId = "4e92c72ee28a583469674458c2a78141";
    private const uint AskAgentActionId = 1415861840;
    private const uint HireIntermediaryActionId = 1517175660;
    private const uint TransferRoomActionId = 1164992875;
    private readonly SIDropdown _dropdown;
    private readonly IntPtr _profile;
    private readonly double _player;

    private TransferReportButtonAdapter(SIDropdown dropdown, Panel profile, double player) : base(dropdown)
    {
        _dropdown = dropdown;
        _profile = profile.Pointer;
        _player = player;
    }

    internal static TransferReportButtonAdapter TryCreate(VisualElement element)
    {
        if (element.name != "SecondaryTabDropdownButton" || !ElementBridge.IsInPanel(element, "OverviewTitleBar")
            || element.TryCast<SIDropdown>() is not { } dropdown) return null;
        var profile = FM27PanelCatalog.GetForegroundPanel();
        return CanReplaceDropdown(dropdown, profile, out var player)
            ? new TransferReportButtonAdapter(dropdown, profile, player) : null;
    }

    protected override bool SplitsLabel => false;
    public override string GetLabel() => ReadReport(_dropdown, out _) ?? base.GetLabel();
    public override string GetAnnouncement() => GetLabel() + ", button"
        + (Element.enabledInHierarchy ? "" : ", disabled");

    public override void Activate()
    {
        var profile = FM27PanelCatalog.GetForegroundPanel();
        if (profile?.Pointer != _profile || !Element.enabledInHierarchy
            || !CanReplaceDropdown(_dropdown, profile, out var player) || player != _player)
            throw new InvalidOperationException("The player's transfer options changed. Refresh the profile.");
        if (!new DropdownAdapter(Element).ConfirmSelection(0))
            throw new InvalidOperationException("The transfer status report did not open.");
    }

    private static bool CanReplaceDropdown(SIDropdown dropdown, Panel profile, out double player)
    {
        player = 0;
        if (profile?.PanelID?.name is not ("PlayerReport" or "TransferStatus")
            || dropdown.m_choices?.Count is < 2 or > 4) return false;
        try
        {
            if (ReadReport(dropdown, out player) == null) return false;
            for (int i = 1; i < dropdown.m_choices.Count; i++)
            {
                var choice = ReadChoice(dropdown, i, out _);
                if (BindingRecords.FlagOf(ReadProperty(choice, "IsActionEntry")) != true
                    || BindingRecords.NumberOf(ReadProperty(choice, "PanelID")) != 0) return false;
                var action = ReadProperty(choice, "ActionEntry")?.Get()?.TryCast<DynamicReference>();
                // Keep unfamiliar or nested commands, and any layout that
                // doesn't have the native Actions trigger for this profile.
                if (BindingRecords.NumberOf(ReadProperty(action, "ID")) is not
                    (AskAgentActionId or HireIntermediaryActionId or TransferRoomActionId)
                    || BindingRecords.ListOf(ReadProperty(action, "ChildList"))?.Count != 0) return false;
            }
            foreach (var trigger in NativeTreeQuery.All<FM.UI.PluginContextMenuBindings>(profile))
                if (trigger.parent?.name == "FrameActions" && trigger.IsScopeValid
                    && trigger.enabledInHierarchy && ElementBridge.IsVisibleInHierarchy(trigger)
                    && ContextMenuButtonAdapter.IsStandaloneMenuButton(trigger)) return true;
        }
        catch (Exception ex)
        {
            Speech.Log.Warn($"[PlayerTransfer] Native transfer tab read failed: {ex.GetType().Name}: {ex.Message}");
        }
        return false;
    }

    private static string ReadReport(SIDropdown dropdown, out double player)
    {
        player = 0;
        var choice = ReadChoice(dropdown, 0, out var row);
        if (row == null || BindingRecords.NumberOf(ReadProperty(choice, "PanelID")) != TransferStatusPanelId
            || BindingRecords.TextOf(ReadProperty(choice, "Value")) != TransferStatusTabId
            || BindingRecords.FlagOf(ReadProperty(choice, "IsActionEntry")) != false
            || BindingRecords.NumberOf(ReadProperty(choice, "ObjectUniqueID")) is not double id || id <= 0)
            return null;
        player = id;
        var caption = BindingRecords.TextOf(BindingRecords.Field(row, "DisplayValue"));
        return string.IsNullOrWhiteSpace(caption) ? null : caption;
    }

    private static DynamicReference ReadChoice(SIDropdown dropdown, int index,
        out System.Collections.Generic.Dictionary<string, SI.Core.TypedValue> row)
    {
        row = null;
        var choices = dropdown.m_choices;
        if (choices == null || index >= choices.Count) return null;
        var entry = BindingRecords.RecordOf(choices[index]);
        if (entry == null) return null;
        var fields = BindingRecords.Fields(entry);
        if (BindingRecords.ListOf(BindingRecords.Field(fields, "ChildList"))?.Count != 0
            || BindingRecords.FlagOf(BindingRecords.Field(fields, "Disabled")) != false) return null;
        var rowRecord = BindingRecords.RecordOf(BindingRecords.Field(fields, "RowData"));
        if (rowRecord == null) return null;
        row = BindingRecords.Fields(rowRecord);
        return BindingRecords.Field(row, "PropertyValue")?.Get()?.TryCast<DynamicReference>();
    }

    private static SI.Core.TypedValue ReadProperty(DynamicReference reference, string name)
    {
        if (reference == null) return null;
        var registry = PropertyIdentifierSet.Instance;
        foreach (var key in reference.Keys)
            if (registry.HasID(key) && registry.GetInfo(key).Name == name) return reference[key];
        return null;
    }
}
