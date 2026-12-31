using FM27Access.Speech;
using SI.Bindable;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

internal static class AgentOffers
{
    internal const string Pending = "agent-offer-pending";
    private const string PanelName = "RecruitmentAgentOffersCard";
    private const string PlayerList = "player-streamed-object-list";

    // These captions name individual values in each player's card. The generic
    // title-text rule otherwise inserts four heading stops per offered player.
    internal static bool IsFieldCaption(VisualElement element)
    {
        if (element.name is not ("transfer-value-title-text" or "estimated-wage-title-text"
            or "status-title-text" or "knowledge-title-text")) return false;
        return ElementBridge.IsInPanel(element, "FullScreenItem")
            && ElementBridge.IsInPanel(element, PlayerList)
            && ElementBridge.IsInPanel(element, PanelName);
    }

    // The discard event sends player.Person. Match the card's own player link
    // to that binding, since the agent, club and narrative also contain links.
    internal static string ReadDiscard(VisualElement element, out string label)
    {
        label = null;
        if (element?.name != "button-secondary-leading-icon"
            || element.parent?.parent is not { name: "FullScreen" } card
            || card.parent?.name != "FullScreenItem"
            || !ElementBridge.IsInPanel(card, PlayerList)
            || !ElementBridge.IsInPanel(card, PanelName)) return null;
        var events = element.TryCast<SIButton>()?.Events;
        if (events?.Count != 1 || events[0]?.TryCast<FM.GamePlugin.EventToPluginContext>() is not { } command
            || command.m_id != FM.GamePlugin.InteropEventIDs.EventFmxDiscardPlayerFromAgentsOfferedList
            || command.m_dataToSendBinding?.m_path != "player.Person") return null;

        var root = ElementBridge.FindAncestorByTypeName(card, "BindingRoot");
        var node = root == null ? null : BindingRecords.NodeOf(root);
        if (node == null) return Pending;
        var player = BindingRecords.FindNode(node, "Player", 0);
        if (player == null) return Pending;
        var record = BindingRecords.RecordOf(BindingRecords.ValueOf(player));
        if (record == null) return Pending;
        var person = BindingRecords.PersonOf(BindingRecords.ReadField(record, "Person"));
        var identity = BindingRecords.ReferenceIdentity(person);
        if (identity == null) return Pending;

        var templates = NativeTreeQuery.All<VisualElement>(card, "player-name-button-template");
        if (templates.Count != 1) return Pending;
        var names = NativeTreeQuery.All<SIText>(templates[0], "primary-text");
        if (names.Count != 1 || !ElementBridge.IsVisibleInHierarchy(names[0])) return Pending;
        var name = names[0];
        if (name.EmbeddedData?.Count != 1 || !name.IsValidLink(0)) return Pending;
        var linked = BindingRecords.PersonOf(BindingRecords.ReadField(name.EmbeddedData[0], "UIRecord"));
        if (BindingRecords.ReferenceIdentity(linked) != identity) return Pending;
        var caption = TextFilters.CleanForDisplay(name.text);
        if (string.IsNullOrWhiteSpace(caption)) return Pending;
        bool portuguese = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage)
            .StartsWith("pt", StringComparison.Ordinal);
        label = (portuguese ? "Descartar oferta de " : "Discard offer for ") + caption;
        return "agent-offer:" + identity;
    }
}
