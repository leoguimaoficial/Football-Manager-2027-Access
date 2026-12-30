using FM27Access.Plugin.Server;

namespace FM27Access.Tests;

public class SearchFilterProgressTests
{
    [Fact]
    public void WaitsForNewChoicesEvenWhenTheResultCountIsUnchanged()
    {
        var progress = new SearchFilterProgress("Lisboa", 1, false);
        Assert.False(progress.Ready("Harare", 2, false));
        Assert.False(progress.Ready("Lisboa", 1, false));
        Assert.False(progress.Ready("Lisboa", 2, true));
        Assert.False(progress.Ready("Lisboa", IntPtr.Zero, false));
        Assert.True(progress.Ready("Lisboa", 2, false));
        Assert.Equal((IntPtr)2, progress.Choices);
        Assert.True(progress.WindowReady(2, 1, 1));
    }

    [Fact]
    public void ReopeningAcceptsOnlyTheCurrentQuery()
    {
        var progress = new SearchFilterProgress("Porto", 1, true);
        Assert.False(progress.Ready("Port", 1, false));
        Assert.True(progress.Ready("Porto", 1, false));
    }

    [Fact]
    public void WaitsForAStableVirtualizedWindow()
    {
        var progress = new SearchFilterProgress("Port", 1, false);
        Assert.False(progress.WindowReady(2, 146, 0));
        Assert.False(progress.WindowReady(2, 146, 2));
        Assert.False(progress.WindowReady(2, 146, 8));
        Assert.False(progress.WindowReady(3, 146, 8));
        Assert.True(progress.WindowReady(3, 146, 8));
        Assert.False(progress.WindowReady(3, 1, 8));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(9)]
    public void AWindowInterruptedByAnInvalidFrameNeedsTwoFreshReads(int invalidCount)
    {
        var progress = new SearchFilterProgress("Port", 1, false);
        Assert.False(progress.WindowReady(2, 8, 2));
        Assert.False(progress.WindowReady(2, 8, invalidCount));
        Assert.False(progress.WindowReady(2, 8, 2));
        Assert.True(progress.WindowReady(2, 8, 2));
    }

    [Fact]
    public void AChangingTotalOrPendingQueryInvalidatesThePreviousWindow()
    {
        var progress = new SearchFilterProgress("Port", 1, false);
        Assert.True(progress.Ready("Port", 2, false));
        Assert.False(progress.WindowReady(2, 146, 2));
        Assert.False(progress.WindowReady(2, 120, 2));
        Assert.False(progress.Ready("Port", 2, true));
        Assert.True(progress.Ready("Port", 2, false));
        Assert.False(progress.WindowReady(2, 120, 2));
        Assert.True(progress.WindowReady(2, 120, 2));
        Assert.True(progress.WindowReady(2, 1, 1));
    }
}
