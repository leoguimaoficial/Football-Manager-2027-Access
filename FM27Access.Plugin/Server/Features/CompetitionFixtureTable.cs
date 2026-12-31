using FM27Access.Speech;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

/// <summary>The competition fixture list's full-size match rows and their side-specific events.</summary>
internal static class CompetitionFixtureTable
{
    internal static bool IsFixtureList(VisualElement element)
        => element.name == "FixturesObjectList"
            || element.name == "SingleGroupFixtures" && element.parent?.name == "SingleGroup";
    internal const string PendingIdentity = "fixture-pending";

    private sealed record Fixture(
        List<ScreenWalker.RenderItem> Home, List<ScreenWalker.RenderItem> Score,
        List<ScreenWalker.RenderItem> Away, List<ScreenWalker.RenderItem> HomeEvents,
        List<ScreenWalker.RenderItem> AwayEvents, List<ScreenWalker.RenderItem> Status,
        List<ScreenWalker.RenderItem> Options);

    internal static ScreenWalker.NativeFormTableItem TryBuild(VisualElement host,
        Func<VisualElement, List<ScreenWalker.RenderItem>> walk)
    {
        if (!ElementBridge.IsInPanel(host, "CompetitionFixturesTool")) return null;
        try { return Build(host, walk); }
        catch (Exception ex)
        {
            Degrade.Note($"competition fixture table: {ex.Message}");
            return null;
        }
    }

    private static ScreenWalker.NativeFormTableItem Build(VisualElement host,
        Func<VisualElement, List<ScreenWalker.RenderItem>> walk)
    {
        var roots = ListWindowSurface.ReadBindingWindow(host, requireComplete: false);
        if (roots == null || roots.Count == 0) return null;
        var fixtures = new List<Fixture>(roots.Count);
        foreach (var root in roots)
        {
            var fixture = ReadFixture(root, walk);
            if (fixture == null) return null;
            fixtures.Add(fixture);
        }

        bool events = fixtures.Any(row => row.HomeEvents.Count > 0 || row.AwayEvents.Count > 0);
        bool status = fixtures.Any(row => row.Status.Count > 0);
        bool options = fixtures.Any(row => row.Options.Count > 0);
        var headers = new List<string> { "Home", "Score", "Away" };
        if (events) headers.AddRange(new[] { "Home events", "Away events" });
        if (status) headers.Add("Status");
        if (options) headers.Add("Match options");
        var rows = new List<List<List<ScreenWalker.RenderItem>>>(roots.Count);
        foreach (var row in fixtures)
        {
            var cells = new List<List<ScreenWalker.RenderItem>> { row.Home, row.Score, row.Away };
            if (events) { cells.Add(row.HomeEvents); cells.Add(row.AwayEvents); }
            if (status) cells.Add(row.Status);
            if (options) cells.Add(row.Options);
            rows.Add(cells);
        }
        return new() { Headers = headers.ToArray(), Rows = rows, RowHeader = 0 };
    }

    private static Fixture ReadFixture(VisualElement root, Func<VisualElement, List<ScreenWalker.RenderItem>> walk)
    {
        if (ReadReference(root) == null) return null;

        var diggable = SingleDescendant(root, child => child.GetIl2CppType().Name == "DiggableVisualElement", 4);
        var content = diggable == null ? null : Named(diggable, "Content");
        if (content == null) return null;
        var cells = Children(content);
        if (cells.Count != 5 || cells[0].name != "Time" || cells[1].name != "HomeTeamBlock"
            || cells[2].name != "TemplateContainer" || cells[3].name != "AwayTeamBlock"
            || cells[4].name != "MatchBlock") return null;
        var home = ReadSide(cells[1], "BindingRemapper_HomeTeam", walk);
        var away = ReadSide(cells[3], "BindingRemapper_AwayTeam", walk);
        var score = walk(cells[2]);
        if (home == null || away == null || score.Count == 0) return null;
        DeduplicateSameNation(home.Value.Team, away.Value.Team);

        var status = walk(cells[0]);
        var tv = Named(cells[0], "IsOnTV");
        if (tv != null && Named(tv, "game-concepts-tv_small") != null)
            status.Add(new ScreenWalker.NoteItem { Text = "On TV" });
        var options = walk(cells[4]);
        int attendance = score.FindIndex(item => item is ScreenWalker.StopItem
            { Element: Adapters.CheckBoxAdapter checkbox } && IsAttendanceCheckbox(checkbox.BackingElement));
        if (attendance >= 0)
        {
            options.Insert(0, score[attendance]);
            score.RemoveAt(attendance);
        }
        return new(home.Value.Team, score, away.Value.Team, home.Value.Events, away.Value.Events, status, options);
    }

    private static (List<ScreenWalker.RenderItem> Team, List<ScreenWalker.RenderItem> Events)? ReadSide(
        VisualElement side, string remapperName, Func<VisualElement, List<ScreenWalker.RenderItem>> walk)
    {
        var remapper = Named(side, remapperName);
        if (remapper == null) return null;
        var team = walk(remapper);
        if (team.Count == 0) return null;
        int flag = team.FindIndex(IsNationFlag);
        if (flag >= 0)
        {
            var flagItem = team[flag];
            team.RemoveAt(flag);
            team.Add(flagItem);
        }
        var events = new List<ScreenWalker.RenderItem>();
        foreach (var wrapper in Children(side))
        {
            if (wrapper.Pointer == remapper.Pointer) continue;
            // The two visibility gates remain in the tree when a side has no
            // reported events or when the user selects the compact view.
            if (wrapper.TryCast<SI.Bindable.SIVisible>() != null && wrapper.hierarchy.childCount == 1
                && wrapper.hierarchy[0].TryCast<SI.Bindable.SIVisible>() != null
                && !ElementBridge.IsVisible(wrapper.hierarchy[0])) continue;
            var list = SingleDescendant(wrapper, child => child.GetIl2CppType().Name == "StreamedObjectList", 3);
            if (list == null) return null;
            var roots = ListWindowSurface.ReadBindingWindow(list, requireComplete: true);
            if (roots == null) return null;
            if (roots.Count == 0) continue;

            var rows = new List<List<ScreenWalker.RenderItem>>(roots.Count);
            foreach (var root in roots)
            {
                var icon = SingleDescendant(root, child => child.name == "IncidentIcon", 7);
                var label = icon == null ? null : Adapters.SpriteHelper.GetSpriteLabel(icon);
                var parts = walk(root);
                if (label == null || parts.Count == 0) return null;
                int iconPart = parts.FindIndex(item => item is ScreenWalker.StopItem
                    { Element: Adapters.PluginAdapterBase adapter } && adapter.BackingElement.Pointer == icon.Pointer);
                var incident = iconPart < 0 ? new ScreenWalker.NoteItem { Text = label } : parts[iconPart];
                if (iconPart >= 0) parts.RemoveAt(iconPart);
                parts.Insert(0, incident);
                rows.Add(parts);
            }
            events.Add(new ScreenWalker.TextListItem { Rows = rows, Source = list });
        }
        return (team, events);
    }

    internal static bool IsNationFlagButton(VisualElement element)
        => element.hierarchy.childCount == 1 && element.hierarchy[0].name == "NationFlag"
            && element.parent?.parent?.name is "HomeNationFlagArea" or "AwayNationFlagArea"
            && ElementBridge.IsInPanel(element, "CompetitionFixturesTool");

    internal static bool IsAttendanceCheckbox(VisualElement element)
        => element.parent is { name: "CanAttend", parent: { name: "showTime", parent:
            { name: "isPostponed", parent: { name: "hasResult" } } } }
            && ElementBridge.IsInPanel(element, "CompetitionFixturesTool");

    internal static string RowIdentity(VisualElement element)
    {
        // An event may be inside its own virtualised list. Use the outermost
        // realised binding row below the competition list, never its UI index.
        VisualElement row = null;
        for (var ancestor = element; ancestor != null; ancestor = ancestor.parent)
        {
            if (IsFixtureList(ancestor) && row != null && ElementBridge.IsInPanel(ancestor, "CompetitionFixturesTool"))
                return BindingRecords.ReferenceIdentity(ReadReference(row)) ?? PendingIdentity;
            if (ancestor.parent?.name == "View" && ancestor.TryCast<SI.Bindable.BindingRoot>() != null)
                row = ancestor;
        }
        return null;
    }

    // Latest Scores can keep the just-finished round's rows when the
    // date picker moves. Compare the selected GameDate with the actual
    // fixture references before attributing the results to that date.
    internal static string LatestScoresDateNote(VisualElement list, int count)
    {
        if (!ElementBridge.IsInPanel(list, "LatestScoresCard")) return null;
        try
        {
            var card = ScreenWalker.FindAncestorNamed(list, "BindingExpect_LatestScoresCardBodyFixtures");
            var picker = NativeTreeQuery.All<SI.Bindable.SIDropdown>(card)
                .SingleOrDefault(d => d.SelectionValueBinding == "selected_date_dvp" && ElementBridge.IsVisibleInHierarchy(d));
            if (picker == null) return null;
            var selected = BindingRecords.RecordOf(picker.SelectedValue);
            if (selected == null) return null;
            var value = BindingRecords.ReadField(selected, "PropertyValue")?.Get();
            if (value?.GetIl2CppType().FullName != "FM.GamePlugin.GameDate") return null;
            var date = value.Unbox<FM.GamePlugin.GameDate>();
            var groups = ListWindowSurface.ReadBindingWindow(list, requireComplete: true);
            if (groups?.Count != 1) return null;
            var tile = ScreenWalker.FindDescendantNamed(groups[0], "TileBindingExpect");
            var nested = tile == null ? null : SingleDescendant(tile, child => child.GetIl2CppType().Name == "StreamedObjectList", 1);
            if (nested == null) return null;
            var roots = ListWindowSurface.ReadBindingWindow(nested, requireComplete: true);
            if (roots == null || roots.Count != count) return null;
            var registry = SI.Bindable.Reference.Core.PropertyIdentifierSet.Instance;
            int? common = null;
            foreach (var root in roots)
            {
                var reference = ReadReference(root);
                if (reference?.m_id == null) return null;
                int? packed = null;
                for (int i = 0; i < reference.m_id.Count; i++)
                {
                    var pair = reference.m_id[i];
                    if (!registry.HasID(pair.ID) || registry.GetInfo(pair.ID).Name != "FixtureDate") continue;
                    if (packed.HasValue || pair.Value <= 0) return null;
                    packed = pair.Value;
                }
                if (!packed.HasValue || common.HasValue && common != packed) return null;
                common = packed;
            }
            if (common == null || date.m_packedDate == common.Value) return null;
            // A picker value may include a time within the day. Resolve the
            // round's own date and compare calendar days, not packed times.
            var owner = ScreenWalker.FindAncestorNamed(list, "ElementBindingRoot");
            var context = owner == null ? null : BindingRecords.NodeOf(owner);
            var latest = context == null ? null : BindingRecords.FindNode(context, "FixturesLatestResultsDate", 9);
            var dateNode = latest?.Parent?.Parent == null ? null : BindingRecords.FindNode(latest.Parent.Parent, "Date", 0);
            var actualDate = dateNode == null ? null : BindingRecords.ValueOf(dateNode)?.Get();
            if (actualDate?.GetIl2CppType().FullName != "FM.GamePlugin.GameDate") return null;
            var round = actualDate.Unbox<FM.GamePlugin.GameDate>();
            if (round.m_packedDate != common.Value) return null;
            var day = FM.GamePlugin.GameDate.ToDateTime(round).Date;
            if (day.Ticks == FM.GamePlugin.GameDate.ToDateTime(date).Date.Ticks) return null;
            string actual = day.ToString("yyyy-MM-dd");
            bool portuguese = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage)
                .StartsWith("pt", StringComparison.Ordinal);
            return portuguese ? $"Os jogos exibidos são de {actual}. A data selecionada é diferente."
                : $"The fixtures shown are for {actual}. The selected date differs.";
        }
        catch (Exception ex)
        {
            Degrade.Note($"latest scores date: {ex.Message}");
            return null;
        }
    }

    private static FM.UI.FixtureReference ReadReference(VisualElement root)
    {
        var binding = BindingRecords.NodeOf(root);
        var row = binding == null ? null : BindingRecords.FindNode(binding, "row", 0);
        return row == null ? null : BindingRecords.ValueOf(row)?.Get()?.TryCast<FM.UI.FixtureReference>();
    }

    private static bool IsNationFlag(ScreenWalker.RenderItem item)
        => item is ScreenWalker.StopItem { Element: Adapters.ButtonAdapter button }
            && IsNationFlagButton(button.BackingElement);

    private static void DeduplicateSameNation(List<ScreenWalker.RenderItem> home, List<ScreenWalker.RenderItem> away)
    {
        if (home.LastOrDefault() is not ScreenWalker.StopItem { Element: Adapters.ButtonAdapter homeFlag }
            || away.LastOrDefault() is not ScreenWalker.StopItem { Element: Adapters.ButtonAdapter awayFlag }
            || !IsNationFlagButton(homeFlag.BackingElement) || !IsNationFlagButton(awayFlag.BackingElement)) return;
        var destination = NationDestination(homeFlag.BackingElement);
        if (destination == null || destination != NationDestination(awayFlag.BackingElement)) return;
        var name = awayFlag.GetLabel();
        if (name != "Nation") away[^1] = new ScreenWalker.NoteItem { Text = name };
    }

    private static (string Panel, int Nation)? NationDestination(VisualElement element)
    {
        if (!element.enabledInHierarchy || element.TryCast<SI.Bindable.SIButton>() is not { CanSubmit: true } button
            || button.Events?.Count != 1) return null;
        var open = button.Events[0]?.TryCast<SI.Bindable.Events.OpenPanelEventContext>();
        if (string.IsNullOrEmpty(open?.m_asset?.AssetGUID) || open.m_argumentBindings?.Length != 1
            || open.m_argumentBindings[0]?.name != "nation" || open.m_argumentBindings[0]?.path?.m_path != "Nation")
            return null;
        var subsystem = SI.Core.GameSubsystems.Get<SI.Bindable.BindingSubsystem>();
        var key = open.m_sourceKey;
        if (subsystem == null || !subsystem.TryGetNode(ref key, out var source)) return null;
        var nation = BindingRecords.FindNode(source, "Nation", 0);
        var reference = nation == null ? null : BindingRecords.ValueOf(nation)?.Get()?.TryCast<FM.UI.NationReference>();
        return reference == null ? null : (open.m_asset.AssetGUID, reference.CombinedIndexAndType);
    }

    private static List<VisualElement> Children(VisualElement element)
    {
        var children = new List<VisualElement>();
        for (int i = 0; i < element.hierarchy.childCount; i++)
        {
            var child = element.hierarchy[i];
            if (ElementBridge.IsVisible(child)) children.Add(child);
        }
        return children;
    }

    private static VisualElement Named(VisualElement parent, string name)
        => Children(parent).FirstOrDefault(child => child.name == name);

    private static VisualElement SingleDescendant(VisualElement root, Func<VisualElement, bool> match, int depth)
    {
        VisualElement found = null;
        bool ambiguous = false;
        void Visit(VisualElement element, int remaining)
        {
            if (ambiguous) return;
            if (match(element))
            {
                ambiguous = found != null;
                found = element;
            }
            else if (remaining > 0)
                foreach (var child in Children(element)) Visit(child, remaining - 1);
        }
        Visit(root, depth);
        return ambiguous ? null : found;
    }
}
