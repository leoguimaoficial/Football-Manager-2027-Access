using UnityEngine.UIElements;

namespace FM27Access.Plugin.Adapters;

internal class TextAdapter : PluginAdapterBase
{
    public TextAdapter(VisualElement element) : base(element) { }

    public override string Role => "text";
    public override bool CanActivate => false;

    public override string GetLabel()
    {
        var text = Element.Cast<TextElement>().text;
        // FM27 prints only (+N) beside its native bookmark strip. Keep the
        // actual count and explain its owner instead of reading an orphan token.
        if (IsBookmarkOverflow) return "Additional native bookmarks: " + text;
        if (CalendarFixturePresentation.DetailText(Element, text) is { } fixture) return fixture;
        // Referee totals in the news preview have only a coloured icon
        // beside each native number. Keep the counts live on both surfaces.
        if (Element.parent is { name: "RefereeInfo" } referee && referee.hierarchy.childCount == 5
            && !string.IsNullOrWhiteSpace(text) && referee.hierarchy[0].name == "RefereeName")
        {
            if (Element.name == "YellowCards" && referee.hierarchy[1].name == "YellowCardIcon"
                && referee.hierarchy[2].Pointer == Element.Pointer) return "Yellow cards: " + text;
            if (Element.name == "RedCards" && referee.hierarchy[3].name == "RedCardIcon"
                && referee.hierarchy[4].Pointer == Element.Pointer) return "Red cards: " + text;
        }
        if (string.IsNullOrWhiteSpace(text) || !string.IsNullOrEmpty(Element.name)) return text;
        var highlight = PlayerAttributeHighlights.ComparisonHighlight(Element);
        return highlight == null ? text : $"{text}, {highlight}";
    }

    private bool IsBookmarkOverflow => Element.name == "BookmarksText"
        && Element.hierarchy.parent?.hierarchy.parent?.name == "Bookmarks";

    public override string GetDescription() => IsBookmarkOverflow
        ? "The game has more selected bookmarks than fit in its shortcut bar. The game bookmarks control opens the native favorites and bookmark bar. Edit bookmarks manages the companion's separate Ctrl shortcuts."
        : base.GetDescription();
    public override string GetState() => "";

    public override void Activate() =>
        throw new NotSupportedException("Text elements cannot be activated.");

    public override string GetAnnouncement() => GetLabel();
}
