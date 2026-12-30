using System.Collections.Generic;
using FM27Access.Navigation;
using FM27Access.Speech;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

/// <summary>
/// Reads the match-stats comparison card into a per-team table. The game lays the card out as a
/// "Title" (the two team names) beside a "Content" of stat rows; each row is a "TextBlock" holding a
/// home value, the stat name, and an away value, plus a graphical comparison bar (hidden via the
/// MatchStatsCard panel profile). Flattened in tree order those values stream out without team
/// attribution, so this recognises the block, reads each row's three texts, and folds them into
/// <see cref="MatchStatsTable"/> rows that <see cref="MatchStatsHtml"/> renders as a semantic table.
/// </summary>
internal static class MatchStatsTableReader
{
    // Below this many parseable stat rows the block is not the comparison table (or is a layout we
    // don't recognise), so detection declines and the generic walk renders it instead.
    private const int MinRows = 3;

    // True for the "Frame" that pairs a team-name "Title" with a "Content" of stat rows. Specific
    // enough that no other Frame on the card qualifies: it must own a "Content" child carrying at
    // least MinRows stat rows.
    public static bool IsStatsTableFrame(VisualElement el)
    {
        var content = FindChild(el, "Content");
        if (content == null) return false;
        return CountStatRows(content) >= MinRows;
    }

    // Reads the table out of a Frame accepted by IsStatsTableFrame. Returns null on any anomaly — a
    // missing Content, or a row whose three texts can't be read cleanly — so the caller falls back to
    // the generic flat render rather than silently dropping a stat. Team names are best-effort: a
    // missing name leaves that column header blank (the rows still tie home/away by column).
    public static MatchStatsTable TryRead(VisualElement frameEl)
    {
        var content = FindChild(frameEl, "Content");
        if (content == null) return null;

        var rows = new List<MatchStatRow>();
        for (int i = 0; i < content.hierarchy.childCount; i++)
        {
            var rowEl = content.hierarchy[i];
            if (!IsVisibleRow(rowEl)) continue;

            if (!TryReadRow(rowEl, out var row))
            {
                Log.Warn($"[MatchStatsTableReader] Unreadable stat row \"{rowEl.name}\"; declining the table.");
                return null;
            }
            rows.Add(row);
        }

        if (rows.Count < MinRows
            || !TryReadTeamName(frameEl, "HomeTeam", out var home)
            || !TryReadTeamName(frameEl, "AwayTeam", out var away)) return null;

        return new MatchStatsTable
        {
            HomeTeam = home,
            AwayTeam = away,
            Rows = rows,
        };
    }

    // A row's TextBlock holds the stat name as a direct text child and the two team values as the
    // non-text wrappers (a switch around a single number, or around a radial-gauge cell of a tally and
    // a percentage). The label is the lone text child; the wrappers are home (first) and away (last).
    private static bool TryReadRow(VisualElement rowEl, out MatchStatRow row)
    {
        row = default;
        var textBlock = FindChild(rowEl, "TextBlock");
        if (textBlock == null) return false;

        string label = null;
        var cells = new List<VisualElement>(2);
        for (int i = 0; i < textBlock.hierarchy.childCount; i++)
        {
            var child = textBlock.hierarchy[i];
            if (!ElementBridge.IsVisible(child)) continue;
            if (child.TryCast<TextElement>() != null)
            {
                var text = ReadText(child);
                if (string.IsNullOrWhiteSpace(text)) continue;
                if (label != null) return false;
                label = text;
            }
            else
            {
                cells.Add(child);
            }
        }

        if (string.IsNullOrEmpty(label) || cells.Count != 2) return false;

        if (!TryCollectTexts(cells[0], out var homeTexts)
            || !TryCollectTexts(cells[1], out var awayTexts)) return false;
        var home = MatchStatsHtml.FoldCell(homeTexts);
        var away = MatchStatsHtml.FoldCell(awayTexts);
        if (home.Length == 0 || away.Length == 0) return false;
        row = new MatchStatRow(label, home, away);
        return true;
    }

    // True for a "<Stat>Row" container holding a "TextBlock". The progress-bar block is hidden by the
    // panel profile but still present in the game tree; the TextBlock is the stable marker.
    private static bool IsVisibleRow(VisualElement el)
    {
        var name = el.name;
        return ElementBridge.IsVisible(el) && !string.IsNullOrEmpty(name)
            && name.EndsWith("Row");
    }

    private static int CountStatRows(VisualElement content)
    {
        int n = 0;
        for (int i = 0; i < content.hierarchy.childCount; i++)
        {
            var row = content.hierarchy[i];
            if (IsVisibleRow(row) && FindChild(row, "TextBlock") != null) n++;
        }
        return n;
    }

    // The team name lives on the first text leaf under a "HomeTeam"/"AwayTeam" element in the frame's
    // team-header block. The header container is named differently per tab ("Title" on Key Stats,
    // "TitleBlock" on Advanced Stats), so search the frame directly rather than a fixed container name;
    // Preserve a missing heading, but never attribute a value to an arbitrary duplicate.
    private static bool TryReadTeamName(VisualElement frame, string teamElementName, out string name)
    {
        name = "";
        VisualElement team = null;
        if (!FindTeam(frame, teamElementName, 7, ref team)) return false;
        if (team == null) return true;
        if (!TryCollectTexts(team, out var texts)) return false;
        if (texts.Count > 0) name = TextFilters.CleanForDisplay(texts[0]);
        return true;
    }

    // All text leaves under an element, in document order. Bounded depth: the comparison cells and
    // team-name blocks are shallow (a few levels), so a small cap keeps the walk cheap and safe.
    private static bool TryCollectTexts(VisualElement el, out List<string> texts)
    {
        texts = new List<string>(2);
        return CollectTextsRec(el, texts, 6);
    }

    private static bool CollectTextsRec(VisualElement el, List<string> texts, int depth)
    {
        if (!ElementBridge.IsVisible(el)) return true;
        if (depth < 0) return false;
        if (el.TryCast<TextElement>() != null)
        {
            var t = ReadText(el);
            if (!string.IsNullOrEmpty(t)) texts.Add(t);
        }
        for (int i = 0; i < el.hierarchy.childCount; i++)
            if (!CollectTextsRec(el.hierarchy[i], texts, depth - 1)) return false;
        return true;
    }

    private static string ReadText(VisualElement el) => el.Cast<TextElement>().text;

    private static VisualElement FindChild(VisualElement parent, string name)
    {
        VisualElement match = null;
        for (int i = 0; i < parent.hierarchy.childCount; i++)
        {
            var child = parent.hierarchy[i];
            if (child.name != name || !ElementBridge.IsVisible(child)) continue;
            if (match != null) return null;
            match = child;
        }
        return match;
    }

    private static bool FindTeam(VisualElement el, string name, int depth, ref VisualElement team)
    {
        if (depth < 0) return true;
        for (int i = 0; i < el.hierarchy.childCount; i++)
        {
            var child = el.hierarchy[i];
            if (!ElementBridge.IsVisible(child)) continue;
            if (child.name == name)
            {
                if (team != null) return false;
                team = child;
            }
            else if (!FindTeam(child, name, depth - 1, ref team)) return false;
        }
        return true;
    }
}

internal sealed class MatchStatsTable
{
    public string HomeTeam;
    public string AwayTeam;
    public List<MatchStatRow> Rows;
}
