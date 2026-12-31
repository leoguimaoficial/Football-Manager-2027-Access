using FM27Access.Plugin.Contexts;

namespace FM27Access.Tests;

public class FixtureOutcomeReadinessTests
{
    [Fact]
    public void RecycledWinDoesNotSettleBeforeTheDrawBadgeArrives()
    {
        var readiness = new FixtureOutcomeReadiness();
        Assert.False(readiness.IsSettled(7, (IntPtr)1, "Coventry", "Vitória, 0 - 0", 10));
        Assert.False(readiness.IsSettled(7, (IntPtr)1, "Coventry", "Vitória, 0 - 0", 10));
        Assert.False(readiness.IsSettled(7, (IntPtr)1, "Coventry", "Empate, 0 - 0", 11));
        Assert.True(readiness.IsSettled(7, (IntPtr)1, "Coventry", "Empate, 0 - 0", 12));
    }

    [Fact]
    public void IdenticalScoresCannotConfirmAnotherRowOrFixture()
    {
        var readiness = new FixtureOutcomeReadiness();
        Assert.False(readiness.IsSettled(7, (IntPtr)1, "first", "0 - 0", 10));
        Assert.False(readiness.IsSettled(8, (IntPtr)1, "first", "0 - 0", 11));
        Assert.False(readiness.IsSettled(7, (IntPtr)2, "first", "0 - 0", 11));
        Assert.False(readiness.IsSettled(7, (IntPtr)2, "second", "0 - 0", 12));
        Assert.True(readiness.IsSettled(7, (IntPtr)2, "second", "0 - 0", 13));
    }
}
