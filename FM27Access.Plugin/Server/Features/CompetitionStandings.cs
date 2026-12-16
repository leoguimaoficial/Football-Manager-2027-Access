using System.Globalization;
using FM27Access.Plugin.Contexts;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server.Features;

internal static class CompetitionStandings
{
    internal static bool IsOverviewTable(VisualElement table)
        => table.name == "LeagueTable"
            && ElementBridge.IsInPanel(table, "CompetitionResultsAndTableBlock")
            && ElementBridge.IsInPanel(table, "CompetitionSite");

    // The overview's native row record already owns both goal totals. Read
    // goals against when this row's other cells are harvested on the Unity thread.
    internal static int? ReadGoalsAgainst(VisualElement row)
    {
        var node = BindingRecords.NodeOf(row);
        var binding = node == null ? null : BindingRecords.FindNode(node, "binding", 0);
        var record = binding == null ? null : BindingRecords.RecordOf(BindingRecords.ValueOf(binding));
        if (record == null) return null;

        var fields = BindingRecords.Fields(record);
        if (BindingRecords.TeamOf(BindingRecords.Field(fields, "Team")) == null
            || !fields.ContainsKey("LeagueGoalsFor")) return null;

        var goals = BindingRecords.NumberOf(BindingRecords.Field(fields, "LeagueGoalsAgainst"));
        return goals is double value && value >= 0 && value <= int.MaxValue && value == Math.Truncate(value)
            ? (int)value : null;
    }

    internal static void CompleteOverview(ScreenWalker.TableItem item)
    {
        if (item.Rows is not { Count: > 0 } rows || item.Truncated || item.Footer != null
            || item.FooterPending || !IsOverviewTable(item.Table)) return;

        var table = item.Table.TryCast<SI.Bindable.StreamedTable>();
        var ids = table?.m_columnIDs;
        var nativeHeaders = table?.m_headerLookup;
        if (ids == null || nativeHeaders == null || ids.Count != item.Headers.Count || ids.Contains("goals-against")
            || !nativeHeaders.TryGetValue("goals-for", out var goalsFor) || goalsFor?.m_button == null)
            return;

        int forColumn = item.Headers.FindIndex(h => h.HeaderButton?.Pointer == goalsFor.m_button.Pointer);
        if (forColumn < 0 || rows.Exists(row => row?.GoalsAgainst == null || row.Cells.Count != ids.Count)) return;

        var order = item.DisplayOrder?.ToList() ?? Enumerable.Range(0, item.Headers.Count).ToList();
        int forPosition = order.IndexOf(forColumn);
        if (forPosition < 0) return;

        // Append to the model and move only its display position. All original
        // native sort and cell handles continue to use their actual column indices.
        order.Insert(forPosition + 1, item.Headers.Count);
        string language = DocumentLanguage.FromNative(SI.Translation.TranslationManager.CurrentLanguage);
        string label = language.StartsWith("pt", StringComparison.OrdinalIgnoreCase) ? "Golos sofridos" : "Goals against";
        item.Headers.Add(new TableHeader { Text = label });
        foreach (var row in rows)
        {
            var cell = new TableCell();
            cell.Elements.Add(new TableCellElement { Text = row.GoalsAgainst.Value.ToString(CultureInfo.InvariantCulture) });
            row.Cells.Add(cell);
        }
        item.DisplayOrder = order.ToArray();
    }
}
