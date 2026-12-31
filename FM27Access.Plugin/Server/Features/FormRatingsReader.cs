using System;
using System.Collections.Generic;
using FM27Access.Navigation;
using FM27Access.Speech;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server.Features;

/// <summary>
/// Reads a roster table's form cell — the game's pip tile — into display text for the HTML
/// surface: the last up-to-5 match ratings, most recent first, numbers only.
///
/// The cell's button holds <c>tile states-player-form-small</c> → a <c>HasMatches</c> switch
/// whose active branch is either <c>MatchRating</c> (a virtualised list of up to 5 pips, each an
/// AsyncBindingRoot whose Tooltip carries a BindingRoot) or <c>NoMatches</c> (the game's own
/// localized empty-state text). Each data-bearing pip's binding node has a <c>MatchRating100</c>
/// child (rating × 10). Pip document order is oldest-first — proven by aligning goalkeepers'
/// per-pip conceded counts against dated season results — so the formatter reverses it.
///
/// Everything is read live from the binding subsystem at model-build time; nothing is cached.
/// The visual pips are colour-only and unreadable as text, which is why this goes to the data.
/// </summary>
internal static class FormRatingsReader
{
    private const string RatingNode = "MatchRating100";
    private const string PlayerFormNode = "playerform";

    // The pip list's items-container binding key (protected on StreamedObjectList). The model
    // route reads the pips straight off this container's node children, so it works even when
    // the row was realized moments ago and the per-pip AsyncBindingRoots have not bound yet —
    // which is exactly the state table rows are in during a cell sweep.
    private static readonly System.Reflection.PropertyInfo ItemsContainerKeyProp =
        typeof(SI.Bindable.StreamedObjectList).GetProperty("m_itemsContainerKey",
            System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic
            | System.Reflection.BindingFlags.Instance);

    /// <summary>
    /// The cell's ratings text or its available native caption. A visible ratings branch
    /// that cannot be read still returns a gap marker.
    /// </summary>
    internal static string Read(VisualElement stopElement)
    {
        var tile = FindTile(stopElement);
        if (tile == null) return null;

        try
        {
            return ReadTile(tile, stopElement);
        }
        catch (Exception e)
        {
            return Degrade.Read($"[FormRatings] tile read threw {e.GetType().Name}: {e.Message}");
        }
    }

    // The tile is a direct child of the cell's button (the same shape FormButtonAdapter.IsFormButton
    // keys on). Direct children only: this runs for every button stop of every table cell, and a
    // subtree search here would be a per-cell cost on the mod's hottest path.
    private static VisualElement FindTile(VisualElement stopElement)
    {
        if (stopElement == null) return null;
        try
        {
            return Adapters.FormButtonAdapter.FindFormTile(stopElement);
        }
        catch { return null; }
    }

    private static string ReadTile(VisualElement tile, VisualElement button)
    {
        VisualElement hasMatches = null;
        VisualElement noMatches = null;
        if (!FindUnique(tile, el => el.name == "HasMatches", 3, ref hasMatches) || hasMatches == null
            || !FindUnique(hasMatches, el => el.name == "NoMatches", 2, ref noMatches))
            return Degrade.Read("[FormRatings] missing or ambiguous form switch.");

        if (!TryReadSeries(hasMatches, out var ratings, out bool hasList))
            return Degrade.Read("[FormRatings] incomplete or ambiguous rating series.");
        if (noMatches != null)
        {
            if (hasList || ratings.Count > 0)
                return Degrade.Read("[FormRatings] conflicting empty and populated form branches.");
            string empty = FirstTextIn(noMatches, 0);
            // An actual player with no appearances can have a dash as the
            // entire native caption. Keep the value and name its report.
            if (empty == "-" && Contexts.TableContext.ReadColumnLabel(button) is { Length: > 0 } column)
                return column + ", " + empty;
            return string.IsNullOrEmpty(empty)
                ? Degrade.Read("[FormRatings] NoMatches branch active but its text would not read.")
                : empty;
        }
        if (ratings.Count > 0) return FormRatingsHtml.Format(ratings);

        // An unfilled tactics slot has no visible form display. Its button
        // can still open the Form report. Keep the actual column caption as
        // the action's name.
        if (!hasList) return Contexts.TableContext.ReadColumnLabel(button);
        return Degrade.Read("[FormRatings] tile active but no pip ratings resolved.");
    }

    // The full form-history graph uses the same playerform/MatchRating100
    // bindings as the inherited five-pip cell. Keep native order here; only
    // the roster-cell formatter reverses it for its familiar recent-first text.
    internal static List<int?> ReadOrderedSeries(VisualElement source)
    {
        return TryReadSeries(source, out var ratings, out _) ? ratings : new List<int?>();
    }

    private static bool TryReadSeries(VisualElement source, out List<int?> ratings, out bool hasList)
    {
        ratings = new List<int?>();
        hasList = false;
        VisualElement list = null;
        try
        {
            if (!FindUnique(source, el => el.GetIl2CppType().Name == "StreamedObjectList", 6, ref list))
                return false;
            hasList = list != null;
            if (hasList && !TryReadModel(list, ratings)) return false;
            if (ratings.Count > 0) return true;

            int budget = 0;
            return CollectPipRatings(source, ratings, ref budget, 0);
        }
        catch (Exception e)
        {
            Degrade.Note($"[FormRatings] rating series read threw {e.GetType().Name}.");
            return false;
        }
    }

    // An unbound list can still expose realized pips. Once a model is available,
    // a malformed chronology must never be replaced by a partial realized window.
    private static bool TryReadModel(VisualElement listEl, List<int?> ratings)
    {
        if (ItemsContainerKeyProp == null) return true;

        SI.Bindable.BindingSubsystem bindings;
        SI.Bindable.IReadOnlyNode container;
        try
        {
            var typed = listEl.Cast<SI.Bindable.StreamedObjectList>();
            if (ItemsContainerKeyProp.GetValue(typed) is not SI.Bindable.Bindings.Key key) return true;
            bindings = SI.Core.GameSubsystems.Get<SI.Bindable.BindingSubsystem>();
            if (bindings == null || !bindings.TryGetNode(ref key, out container)) return true;
        }
        catch (Exception e)
        {
            Degrade.Note($"[FormRatings] pip container read threw {e.GetType().Name}.");
            return false;
        }

        var items = new SortedDictionary<int, int?>();
        bool hasRating = false;
        try
        {
            foreach (var item in container.Children)
            {
                bool isRating = TryRatingFromNode(bindings, item, out int? rating);
                hasRating |= isRating;

                if (!int.TryParse(item.Name, System.Globalization.NumberStyles.Integer,
                        System.Globalization.CultureInfo.InvariantCulture, out int order))
                {
                    if (!isRating) continue;
                    Degrade.Note($"[FormRatings] pip item name \"{item.Name}\" is not a chronological index; model order untrustworthy.");
                    return false;
                }
                if (order < 0 || items.ContainsKey(order))
                {
                    Degrade.Note($"[FormRatings] invalid or repeated chronological index {order}.");
                    return false;
                }
                items.Add(order, rating);
            }
        }
        catch (Exception e)
        {
            Degrade.Note($"[FormRatings] pip container walk threw {e.GetType().Name}.");
            return false;
        }
        if (!hasRating) return false;

        // The full history may exceed the five-pip tile. Keep its actual
        // indices and decline sparse outliers before allocating any gaps.
        if (items.Keys.Last() - items.Count >= 5)
        {
            Degrade.Note("[FormRatings] sparse chronological index outside the observed series.");
            return false;
        }
        foreach (var item in items)
        {
            while (ratings.Count < item.Key) ratings.Add(null);
            ratings.Add(item.Value);
        }
        return true;
    }

    private static bool FindUnique(VisualElement el, Func<VisualElement, bool> matches,
        int depth, ref VisualElement result)
    {
        if (el == null || depth < 0 || !ElementBridge.IsVisible(el)) return true;
        if (matches(el))
        {
            if (result != null) return false;
            result = el;
            return true;
        }
        if (depth == 0) return true;
        for (int i = 0; i < el.hierarchy.childCount; i++)
            if (!FindUnique(el.hierarchy[i], matches, depth - 1, ref result)) return false;
        return true;
    }

    // Every data-bearing pip BindingRoot under the tile, in document order (oldest first). A
    // BindingRoot with no node, or whose node has no MatchRating100 child, is the visual layer
    // and is skipped; a root whose MatchRating100 child exists but will not read holds its slot
    // as null so the gap lands in the right chronological position.
    private static bool CollectPipRatings(VisualElement el, List<int?> ratings, ref int budget, int depth)
    {
        if (el == null || !ElementBridge.IsVisible(el)) return true;
        if (depth > 20 || budget++ > 600) return false;

        var root = el.TryCast<SI.Bindable.BindingRoot>();
        if (root != null && TryReadPip(root, out int? rating))
        {
            ratings.Add(rating);
            return true;
        }

        for (int i = 0; i < el.hierarchy.childCount; i++)
            if (!CollectPipRatings(el.hierarchy[i], ratings, ref budget, depth + 1)) return false;
        return true;
    }

    // True when this BindingRoot is a data-bearing pip (its node carries a rating).
    // rating is null when the rating node exists but its value would not read.
    private static bool TryReadPip(SI.Bindable.BindingRoot root, out int? rating)
    {
        rating = null;
        try
        {
            var bindings = SI.Core.GameSubsystems.Get<SI.Bindable.BindingSubsystem>();
            if (bindings == null) return false;
            var key = root.Key;
            if (!bindings.TryGetNode(ref key, out var node)) return false;
            return TryRatingFromNode(bindings, node, out rating);
        }
        catch (Exception e)
        {
            Degrade.Note($"[FormRatings] pip binding read threw {e.GetType().Name}.");
            return false;
        }
    }

    // A pip's rating off its node. The MatchRating100 leaf lives one level down, under the
    // node's "playerform" child (the per-match record's node); the direct-child check stays as
    // cheap insurance against the game flattening that nesting. True when a rating node was
    // found at either level; rating stays null when it was found but would not read.
    private static bool TryRatingFromNode(SI.Bindable.BindingSubsystem bindings, SI.Bindable.IReadOnlyNode node, out int? rating)
    {
        rating = null;
        SI.Bindable.IReadOnlyNode match = null;
        foreach (var child in node.Children)
        {
            if (child.Name == RatingNode)
            {
                if (match != null) return true;
                match = child;
            }
            if (child.Name != PlayerFormNode) continue;
            foreach (var sub in child.Children)
            {
                if (sub.Name != RatingNode) continue;
                if (match != null) return true;
                match = sub;
            }
        }
        if (match == null) return false;
        rating = RatingValue(bindings, match);
        return true;
    }

    private static int? RatingValue(SI.Bindable.BindingSubsystem bindings, SI.Bindable.IReadOnlyNode ratingNode)
    {
        var key = ratingNode.Key;
        var value = bindings.Get(ref key);
        var typed = value?.TryCast<SI.Core.TypedValue>();
        string raw = null;
        try { raw = typed?.AsString(); } catch { }
        if (int.TryParse(raw, System.Globalization.NumberStyles.Integer,
                System.Globalization.CultureInfo.InvariantCulture, out int parsed))
            return parsed;
        Degrade.Note($"[FormRatings] pip MatchRating100 would not read (raw=\"{raw}\").");
        return null;
    }


    private static string FirstTextIn(VisualElement el, int depth)
    {
        if (el == null || depth > 6 || !ElementBridge.IsVisible(el)) return null;
        try
        {
            var text = el.TryCast<TextElement>();
            if (text != null)
            {
                string raw = text.text;
                if (!string.IsNullOrWhiteSpace(raw))
                    return TextFilters.CleanForDisplay(ServerText.DecodeInlineEntityLinks(raw.Trim()));
            }
            int count = el.hierarchy.childCount;
            for (int i = 0; i < count; i++)
            {
                var found = FirstTextIn(el.hierarchy[i], depth + 1);
                if (found != null) return found;
            }
        }
        catch { return null; }
        return null;
    }
}
