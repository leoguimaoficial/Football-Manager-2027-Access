using System.Collections.Generic;
using FM27Access.Navigation;

namespace FM27Access.Plugin.Server;

// A calendar can include days from both neighbouring months. Its middle
// date belongs to the displayed month even when the cells are repainting.
internal sealed class DateGridProgress(int year, int month)
{
    internal enum Action { Wait, SetYear, Previous, Next, Select, Unavailable }
    private bool yearSent;
    private int expectedMonthIndex = -1;

    internal Action Observe(IReadOnlyList<int> years, int yearIndex,
        IReadOnlyList<int> months, int monthIndex, int gridYear, int gridMonth, out int targetYearIndex)
    {
        targetYearIndex = -1;
        if (gridYear < 1 || gridMonth < 1 || monthIndex < 0) return Action.Wait;
        if (years.Count > 0)
        {
            if (yearIndex < 0 || yearIndex >= years.Count || years[yearIndex] != gridYear)
                return Action.Wait;
            for (int i = 0; i < years.Count; i++)
                if (years[i] == year) { targetYearIndex = i; break; }
            if (targetYearIndex < 0) return Action.Unavailable;
        }
        if (gridYear != year)
        {
            if (yearSent || targetYearIndex < 0) return Action.Wait;
            yearSent = true;
            return Action.SetYear;
        }
        if (expectedMonthIndex >= 0 && monthIndex != expectedMonthIndex) return Action.Wait;
        if (!DateFieldText.TryGetMonthStepDelta(months, monthIndex, gridMonth, out int offset) || offset != 0)
            return Action.Wait;
        if (!DateFieldText.TryGetMonthStepDelta(months, monthIndex, month, out int delta))
            return Action.Unavailable;
        if (delta == 0) return Action.Select;
        expectedMonthIndex = monthIndex + (delta > 0 ? 1 : -1);
        return delta > 0 ? Action.Next : Action.Previous;
    }
}
