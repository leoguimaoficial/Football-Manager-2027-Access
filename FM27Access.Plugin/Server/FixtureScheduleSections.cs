using FM27Access.Plugin.Contexts;

namespace FM27Access.Plugin.Server;

// Partition the harvested page for both companion renderers. Native data
// indices, month captions and control handles still belong to the one table.
internal static class FixtureScheduleSections
{
    internal sealed class Section(string key, string title)
    {
        private string _month;
        private readonly Dictionary<int, string> _monthStarts = new();
        internal string Key { get; } = key;
        internal string Title { get; } = title;
        internal List<TableRow> Rows { get; } = new();

        internal void Add(TableRow row, string month)
        {
            Rows.Add(row);
            if (month == _month) return;
            _month = month;
            if (month != null) _monthStarts.Add(row.DataIndex, month);
        }

        internal string MonthStart(TableRow row) => _monthStarts.GetValueOrDefault(row.DataIndex);
    }

    internal static List<Section> Build(ScreenWalker.TableItem table)
    {
        if (table.Rows.Count == 0 || table.FooterPending || table.Footer != null
            || !Adapters.CalendarFixturePresentation.IsTable(table.Table))
            return null;
        string language = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage);
        bool portuguese = language.StartsWith("pt", StringComparison.OrdinalIgnoreCase);
        var played = new Section("played", portuguese ? "Jogos disputados" : "Played fixtures");
        var upcoming = new Section("upcoming", portuguese ? "Próximos jogos" : "Upcoming fixtures");
        string month = null;
        foreach (var row in table.Rows)
        {
            if (row == null) continue;
            // Keep the original table if a native row has no reliable status.
            // A partial read must not report a finished fixture as upcoming.
            if (row.FixturePlayed is not bool hasResult) return null;
            month = row.GroupLabel ?? month;
            (hasResult ? played : upcoming).Add(row, month);
        }
        var sections = new List<Section>(2);
        if (played.Rows.Count > 0) sections.Add(played);
        if (upcoming.Rows.Count > 0) sections.Add(upcoming);
        return sections.Count > 0 ? sections : null;
    }
}
