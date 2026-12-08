using FM27Access.Plugin.Adapters;
using SI.Bindable;
using UnityEngine.UIElements;
using Panel = SI.Bindable.Panel;

namespace FM27Access.Plugin.Server;

internal static class ShuffleDraftSurface
{
    private const string Header = "ShuffleDraftHeaderPanel";
    private const string Position = "ShuffleDraft_DraftPositionPanel";
    private const string Round = "ShuffleDraft_DraftPanel";
    private const string Setup = "FantasyDraftCompetitionSetupPanel";
    private const string Redraft = "FantasyDraft_RedraftSettings";
    private const string CustomPools = "FantasyDraftCustomPoolsPanel";
    private const string ClubCreation = "FantasyDraftCreateAClubScreen";
    private const string Lobby = "FantasyDraftLobbyScreen";
    private const string Summary = "ShuffleDraft_DraftSummaryPanel";
    private const string ReturnOrRemove = "ShuffleDraft_ReturnOrRemovePlayersPanel";

    // Read the title from its own native slot. In the lobby and the draft
    // round, the body and its localized title are mounted in separate panels.
    internal static VisualElement TitleElement(VisualElement root) => root?.name switch
    {
        "FantasyDraftHomeScreen" => FirstCaption(Find(root, "Header")),
        Position => Find(Find(root, "HeaderContainer"), "Title", 1),
        Setup => Find(root, "CompFormatTitle"),
        "FantasyDraft_AdvancedSettings" => FirstCaption(Find(root, "notifications-modal-large-default-default")),
        Redraft => Find(Find(root, "HeaderContainer"), "title"),
        "FantasyDraft_PoolPresetsCard" => Find(Find(root, "Header"), "title"),
        CustomPools => Find(Find(root, "navigation-browser_tab-label-default"), "text"),
        ClubCreation => FirstCaption(Find(root, "ClubCreation")),
        "ShuffleDraft_DraftingHelpPanel" or "ShuffleDraft_RedraftHelpPanel" or "ShuffleDraftProgressPanel"
            => FirstCaption(root),
        "ShuffleDraft_PlayerReportPanel" => Find(Find(root, "report-player-banner", 40), "SIText-PlayerName"),
        "InviteFriendsDialog" => OnlineLobbySurface.InviteTitleElement(root),
        _ => null,
    };

    internal static string Title(Panel panel)
    {
        var local = Caption(TitleElement(panel));
        if (local != null) return local;
        if (panel.name == "ShuffleDraft_LivePicksOverlayPanel")
            return IsPortuguese() ? "Escolhas da ronda" : "Round picks";
        if (panel.name is not (Lobby or Round or Summary or ReturnOrRemove) || panel.parent?.name != "MenuBody") return null;
        string title = null;
        foreach (var layer in FM27PanelCatalog.GetNativeLayers(PanelManager.Instance))
            foreach (var open in layer.Open)
                if (open.name == Header && open.parent?.name == "MenuTitle" && open.IsVisible && open.IsActive)
                {
                    if (title != null) return null;
                    title = Caption(Find(Find(open, "DraftTextsArea"), "Title"));
                }
        return title;
    }

    internal static string TransitionSignature(Panel panel)
    {
        if (panel.name != Round) return null;
        var transition = Find(panel, "PlayingTransitionAnimationSwitch", 3);
        if (transition == null) return null;
        // The animated pitch can stay in this panel past the normal settle
        // window. Track when the native choice grid becomes visible again.
        return Find(transition, "GridSafeArea", 1) != null ? "choices" : "animation";
    }

    internal readonly record struct ChoiceState(IntPtr Owner, string RoundCaption, bool Ready);

    internal static ChoiceState? ReadChoiceState(IReadOnlyList<InteractivePanels.PanelView> panels)
    {
        VisualElement round = null;
        string roundCaption = null;
        foreach (var view in panels)
        {
            if (view.Panel is not Panel panel) continue;
            if (panel.name == Round) round = panel;
            else if (panel.name == Header && panel.parent?.name == "MenuTitle")
                roundCaption = Caption(Find(Find(panel, "DraftTextsArea"), "Subtitle", 1));
        }
        if (round == null) return null;
        var transition = Find(round, "PlayingTransitionAnimationSwitch", 3);
        var grid = Find(transition, "GridSafeArea", 1);
        if (grid == null) return new ChoiceState(round.Pointer, roundCaption, false);

        // The grid can already be mounted while the online round is waiting
        // for its tile buttons. Observe an existing usable pick in that grid.
        foreach (var slot in NativeTreeQuery.All<VisualElement>(grid, "DraftPlayerButton"))
        {
            if (slot.hierarchy.childCount == 0 || slot.hierarchy[0].TryCast<SIButton>() is not { } pick
                || !pick.enabledInHierarchy || !ElementBridge.IsVisibleInHierarchy(pick)) continue;
            if (pick.CanSubmit || NativeButtonCommand.HasBoundCommand(pick))
                return new ChoiceState(round.Pointer, roundCaption, true);
        }
        return new ChoiceState(round.Pointer, roundCaption, false);
    }

    internal static string GroupTableName(VisualElement table)
    {
        var leagueGroup = table?.parent;
        if (leagueGroup?.name != "LeagueGroup" || PanelOf(table)?.name != "ShuffleDraftMatchCenter"
            || Ancestor(table, "3_Groups") == null) return null;
        return Caption(Find(leagueGroup.parent, "GroupNameLabel", 1));
    }

    internal static string DropdownLabel(VisualElement element)
    {
        if (element.name is not ("dropdown-secondary-trailing-icon" or "RedraftReturnsDropdown"
            or "RedraftRemovesDropdown" or "dropdown-base-regular-leading-icon-trailing-icon-label-secondary"
            or "inputs-combobox-default-default" or "dropdown-base-regular-trailing-icon" or "ViewDropdown")) return null;
        var owner = PanelOf(element)?.name;
        if (owner == Summary && Ancestor(element, "ShuffleDraft_DraftSummarySquad") != null)
        {
            if (element.name == "ViewDropdown" && element.parent?.parent?.name == "TableViewDropdown")
                return IsPortuguese() ? "Vista do plantel" : "Squad view";
            if (element.name == "dropdown-base-regular-trailing-icon" && Ancestor(element, "Header") != null)
                return IsPortuguese() ? "Clube do draft" : "Draft club";
        }
        if (owner == Setup)
        {
            var field = Ancestor(element, "DraftLimitDropdown") != null ? "DraftLimit"
                : Ancestor(element, "RedraftDropdown") != null ? "RedraftSettings" : null;
            return field == null ? null : Caption(FirstCaption(Ancestor(element, field)));
        }
        if (owner == Redraft && element.name is ("RedraftReturnsDropdown" or "RedraftRemovesDropdown")
            && element.parent?.GetIl2CppType().Name == "ComponentElement"
            && Ancestor(element, "OptionsContainer") is { } options)
        {
            var row = Caption(FirstCaption(element.parent));
            var column = Caption(Find(options, element.name == "RedraftReturnsDropdown" ? "ReturnText" : "Removetext"));
            return Join(row, column);
        }
        if (owner != CustomPools) return null;
        if (element.name == "inputs-combobox-default-default")
        {
            var reputation = Caption(Find(Ancestor(element, "ReputationContainer"), "ReputationText"));
            if (reputation == null) return null;
            if (Ancestor(element, "reputation-comparator-combobox") != null)
                return Join(reputation, IsPortuguese() ? "Comparação" : "Comparison");
            if (Ancestor(element, "reputation-band-combobox") != null)
                return Join(reputation, IsPortuguese() ? "Nível" : "Level");
        }
        var filter = Ancestor(element, "NationalityHeaderContainer") ?? Ancestor(element, "BasedInHeaderContainer");
        if (filter != null) return Caption(FirstCaption(filter));
        return Caption(Find(Ancestor(element, "DivisionsContainer"), "DivisionsText"));
    }

    internal static string RadioLabel(VisualElement group)
    {
        if (IsCompetitionFormatGroup(group)) return Caption(TitleElement(PanelOf(group)));
        if (group.parent?.name == "TeamType" && PanelOf(group)?.name == Setup)
            return Caption(FirstCaption(group.parent));
        return null;
    }

    internal static bool IsCompetitionFormatGroup(VisualElement group) =>
        group.name == "CompetitionFormatRadioGroup" && PanelOf(group)?.name == Setup;

    internal static string LoadingFormats => IsPortuguese() ? "A carregar os formatos da competição" : "Loading competition formats";

    internal static bool IsRequiredClubField(VisualElement element) => element.name == "EditBox"
        && PanelOf(element)?.name == ClubCreation
        && (Ancestor(element, "ClubName") != null || Ancestor(element, "Stadium") != null);

    internal static string ButtonLabel(VisualElement button)
    {
        var invite = OnlineLobbySurface.InviteButtonLabel(button);
        if (invite != null) return invite;
        var parent = button.parent;
        // The same shortlist operation is a named button in list rows and a
        // named wrapper in tiles. The native switch owns the add/remove state.
        var action = string.IsNullOrEmpty(button.name) ? parent?.name : button.name;
        if (action is "AddToShortlistButton" or "RemoveFromShortlistButton" or "DraftPlayerButton" or "CellButton"
            or "ReturnButton" or "RemovePlayerButton"
            || (button.name == "button-primary-leading-icon" && parent?.name == "button"
                && parent.parent?.name == "BindableSwitchElement-IsPlayerEnabled"))
        {
            var owner = PanelOf(button)?.name;
            if (owner == ReturnOrRemove)
            {
                if (action is not ("ReturnButton" or "RemovePlayerButton" or "CellButton")) return null;
            }
            else if (owner != Round || action is "ReturnButton" or "RemovePlayerButton") return null;
            var tile = Ancestor(button, "TopHalf")?.parent;
            if (action == "CellButton" && tile == null) return null;
            var row = ElementBridge.FindAncestorByTypeName(button, "Cell")?.parent;
            var player = tile == null
                ? Caption(Find(Find(row, "player-name-button-template"), "primary-text"))
                : Caption(Find(tile, "Name"));
            bool portuguese = IsPortuguese();
            string label = action switch
            {
                "AddToShortlistButton" => portuguese ? "Adicionar aos favoritos" : "Add to favourites",
                "RemoveFromShortlistButton" => portuguese ? "Remover dos favoritos" : "Remove from favourites",
                "CellButton" => portuguese ? "Abrir perfil" : "Open player profile",
                "ReturnButton" => portuguese ? "Devolver ao draft" : "Return to draft",
                "RemovePlayerButton" => portuguese ? "Remover da competição" : "Remove from competition",
                _ => portuguese ? "Escolher jogador" : "Draft player",
            };
            return player == null ? label : Join(label, player);
        }
        if ((button.name == "PauseButton" || parent?.name == "UsersButton") && PanelOf(button)?.name == Header)
        {
            if (button.name == "PauseButton")
                return IsPortuguese() ? "Pausar ou retomar o Draft" : "Pause or resume draft";
            if (parent?.name == "UsersButton" && Caption(Find(button, "label", 1)) is { } count)
                return Join(IsPortuguese() ? "Treinadores ligados" : "Connected managers", count);
        }
        if (string.IsNullOrEmpty(button.name) && Find(button, "LogoArea", 1) != null && PanelOf(button)?.name == Header)
            return IsPortuguese() ? "Início do Draft" : "Draft home";
        if (button.name == "button" && parent?.name == "AiManagerOrDisconnectedVisible"
            && parent.parent?.name == "IsAdminVisible" && PanelOf(button)?.name == Lobby)
        {
            var row = ElementBridge.FindAncestorByTypeName(button, "Cell")?.parent;
            var manager = Caption(Find(row, "primary-text"));
            var label = IsPortuguese() ? "Remover treinador" : "Remove manager";
            return manager == null ? label : Join(label, manager);
        }
        bool swatch = parent?.name is "PrimaryColor" or "SecondaryColor" or "TertiaryColor";
        if ((!swatch && button.name is not ("prev" or "next" or "ShuffleButton")) || PanelOf(button)?.name != ClubCreation) return null;
        if (button.name is ("prev" or "next") && parent?.GetIl2CppType().Name == "SIInputStepper")
        {
            var crest = Ancestor(button, "ClubCrest");
            var part = crest == null ? Caption(Find(Ancestor(button, "KitDetails"), "HeadingText")) : Caption(FirstCaption(crest));
            var count = Caption(FirstCaption(Find(parent, "Frame", 1)));
            if (part == null || count == null) return null;
            var direction = IsPortuguese()
                ? button.name == "prev" ? "Estilo anterior" : "Próximo estilo"
                : button.name == "prev" ? "Previous style" : "Next style";
            return Join(Join(KitCaption(button), part) ?? part, Join(direction, count));
        }
        if (button.name == "ShuffleButton" && KitCaption(button) is { } kit)
            return Join(kit, IsPortuguese() ? "Sortear equipamento" : "Randomise kit");
        if (swatch && string.IsNullOrEmpty(button.name) && parent.hierarchy.childCount == 1
            && button.hierarchy.childCount == 1 && button.hierarchy[0].GetIl2CppType().Name == "SIImage"
            && Caption(Find(Ancestor(button, "KitDetails"), "HeadingText")) is { } garment)
        {
            var slot = parent.name == "PrimaryColor" ? "1" : parent.name == "SecondaryColor" ? "2" : "3";
            var colours = Caption(FirstCaption(Ancestor(button, "ColorSelection")));
            var context = Join(KitCaption(button), garment);
            if (colours != null && context != null)
            {
                var colour = button.hierarchy[0].resolvedStyle.backgroundColor;
                var label = Join(context, colours + " " + slot);
                return colour.a > 0 ? Join(label, FM27ColourSurface.Hex(colour)) : label;
            }
        }
        return null;
    }

    private static string KitCaption(VisualElement button) => Caption(Find(Ancestor(button, "HomeKits")
        ?? Ancestor(button, "AwayKits"), "KitHeader"));

    private static bool IsPortuguese() =>
        DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage).StartsWith("pt", StringComparison.Ordinal);

    private static string Join(string first, string second) => first == null || second == null ? null : first + ", " + second;

    private static VisualElement PanelOf(VisualElement element) => ElementBridge.FindAncestorByTypeName(element, "Panel");

    private static VisualElement Ancestor(VisualElement element, string name)
    {
        for (var parent = element.parent; parent != null; parent = parent.parent)
        {
            if (parent.name == name) return parent;
            if (parent is Panel) break;
        }
        return null;
    }

    private static string Caption(VisualElement element) => element != null && ElementBridge.IsVisibleInHierarchy(element)
        && element.TryCast<SIText>() is { } text && !string.IsNullOrWhiteSpace(text.text)
        ? ServerText.Clean(text.text) : null;

    private static VisualElement FirstCaption(VisualElement root, int depth = 8)
    {
        if (root == null || depth < 0 || !ElementBridge.IsVisible(root)) return null;
        if (root.TryCast<SIText>() is { } text && !string.IsNullOrWhiteSpace(text.text)) return root;
        if (root.GetIl2CppType().Name is "SIButton" or "SIDropdown") return null;
        for (int i = 0; i < root.hierarchy.childCount; i++)
            if (FirstCaption(root.hierarchy[i], depth - 1) is { } caption) return caption;
        return null;
    }

    private static VisualElement Find(VisualElement root, string name, int depth = 14)
    {
        if (root == null || depth < 0 || !ElementBridge.IsVisible(root)) return null;
        if (root.name == name) return root;
        for (int i = 0; i < root.hierarchy.childCount; i++)
            if (Find(root.hierarchy[i], name, depth - 1) is { } match) return match;
        return null;
    }
}
