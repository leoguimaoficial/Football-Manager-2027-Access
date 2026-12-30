using FM27Access.Plugin.Server;

namespace FM27Access.Tests;

public class DropdownReadbackTests
{
    [Theory]
    [InlineData(0, true)]
    [InlineData(150, true)]
    [InlineData(1300, true)]
    [InlineData(2500, true)]
    [InlineData(2550, false)]
    public void WaitsOnlyForTheObservedChange(int readyAt, bool expected)
    {
        long time = 0;
        int reads = 0;
        var confirmed = DropdownReadback.Confirm(() =>
        {
            reads++;
            return time >= readyAt ? (1, "New") : (0, "Old");
        }, 1, "New", out var caption, () => time, delay => time += delay);
        Assert.Equal(expected, confirmed);
        Assert.Equal(Math.Min(readyAt, 2500), time);
        Assert.Equal(time / 50 + 1, reads);
        Assert.Equal(expected ? "New" : "Old", caption);
    }

    [Fact]
    public void RequiresBothSignalsAndStopsOnDetach()
    {
        var samples = new Queue<(int, string?)>(new (int, string?)[] { (1, "Old"), (0, "New"), (-1, null) });
        Assert.False(DropdownReadback.Confirm(samples.Dequeue, 1, "New", out var caption,
            () => 0, _ => { }));
        Assert.Null(caption);
        Assert.Empty(samples);
    }

    [Fact]
    public void InterruptedReadCanRecoverWithoutReplayingTheChoice()
    {
        long time = 0;
        int reads = 0;
        Assert.True(DropdownReadback.Confirm(() =>
        {
            if (++reads == 1) throw new InvalidOperationException("Binding still loading");
            return (1, "New");
        }, 1, "New", out var caption, () => time, delay => time += delay));
        Assert.Equal(2, reads);
        Assert.Equal(50, time);
        Assert.Equal("New", caption);
    }

    [Fact]
    public void RepeatedFailuresDoNotReturnAStaleCaption()
    {
        long time = 0;
        int reads = 0;
        Assert.False(DropdownReadback.Confirm(() =>
        {
            if (++reads == 1) return (0, "Old");
            throw new InvalidOperationException("Binding unavailable");
        }, 1, "New", out var caption, () => time, delay => time += delay));
        Assert.Equal(2500, time);
        Assert.Equal(51, reads);
        Assert.Null(caption);
    }

    [Fact]
    public void CountsTimeSpentInUnity()
    {
        long time = 0;
        Assert.False(DropdownReadback.Confirm(() =>
        {
            time += 2600;
            return (-1, "Query");
        }, -1, "Result", out _, () => time, _ => Assert.Fail("Unexpected extra wait")));
    }
}
