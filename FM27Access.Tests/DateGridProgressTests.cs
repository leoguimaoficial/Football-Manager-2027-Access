using FM27Access.Plugin.Server;
using Action = FM27Access.Plugin.Server.DateGridProgress.Action;

namespace FM27Access.Tests;

public class DateGridProgressTests
{
    [Fact]
    public void WaitsForBothMonthIndexAndBoundGridAfterEachClick()
    {
        var progress = new DateGridProgress(2026, 12);
        Action Read(int index, int month) =>
            progress.Observe([2026], 0, [8, 10, 12], index, 2026, month, out _);

        Assert.Equal(Action.Wait, Read(-1, 8));
        Assert.Equal(Action.Next, Read(0, 8));
        for (int i = 0; i < 80; i++) Assert.Equal(Action.Wait, Read(0, 8));
        Assert.Equal(Action.Wait, Read(1, 8));
        Assert.Equal(Action.Wait, Read(0, 10));
        Assert.Equal(Action.Next, Read(1, 10));
        Assert.Equal(Action.Wait, Read(1, 10));
        Assert.Equal(Action.Select, Read(2, 12));
    }

    [Fact]
    public void YearChangeWaitsForRefilteredMonths()
    {
        var progress = new DateGridProgress(2027, 1);
        Action Read(int index, int year, int month, int[] months) =>
            progress.Observe([2026, 2027], index, months, 0, year, month, out _);

        Assert.Equal(Action.SetYear, progress.Observe([2026, 2027], 0, [11, 12], 0, 2026, 11, out int target));
        Assert.Equal(1, target);
        Assert.Equal(Action.Wait, Read(0, 2026, 11, [11, 12]));
        Assert.Equal(Action.Wait, Read(1, 2026, 11, [1, 2]));
        Assert.Equal(Action.Wait, Read(1, 2027, 1, [11, 12]));
        Assert.Equal(Action.Select, Read(1, 2027, 1, [1, 2]));
    }

    [Fact]
    public void UnconstrainedMonthsUseCalendarPositions()
    {
        var progress = new DateGridProgress(2026, 2);
        Assert.Equal(Action.Previous, progress.Observe([], -1, [], 2, 2026, 3, out _));
        Assert.Equal(Action.Wait, progress.Observe([], -1, [], 2, 2026, 3, out _));
        Assert.Equal(Action.Select, progress.Observe([], -1, [], 1, 2026, 2, out _));
    }

    [Fact]
    public void RejectsUnavailableYearOrMonth()
    {
        Assert.Equal(Action.Unavailable, new DateGridProgress(2027, 9)
            .Observe([2026], 0, [8, 10], 0, 2026, 8, out _));
        Assert.Equal(Action.Unavailable, new DateGridProgress(2026, 9)
            .Observe([2026], 0, [8, 10], 0, 2026, 8, out _));
    }
}
