using FM27Access.Plugin.Contexts;
using FM27Access.Plugin.Server;

namespace FM27Access.Tests;

public sealed class NativeBindingReadinessTests
{
    [Theory]
    [InlineData(0f, 0f, true)]
    [InlineData(15f, 76f, true)]
    [InlineData(100f, 100f, true)]
    [InlineData(-1f, -1f, false)]
    [InlineData(50f, 49f, false)]
    [InlineData(0f, 101f, false)]
    [InlineData(float.NaN, 50f, false)]
    [InlineData(10f, float.PositiveInfinity, false)]
    public void EffectivenessRequiresACompleteNativeRange(float low, float high, bool ready)
        => Assert.Equal(ready, NativeBindingReadiness.ValidTacticalRange(low, high));

    [Theory]
    [InlineData(true, true, -1, 18, false, true)]
    [InlineData(true, true, 8, 18, true, false)]
    [InlineData(true, true, 0, 0, true, false)]
    [InlineData(true, false, 0, 0, true, true)]
    [InlineData(false, false, -1, -1, false, false)]
    [InlineData(true, true, -1, -1, false, false)]
    public void StarReadinessDistinguishesLateScaleFromNativeZero(
        bool bound, bool ready, int mapped, int raw, bool scaleLoaded, bool pending)
    {
        Assert.Equal(pending, NativeBindingReadiness.StarValuePending(bound, ready, mapped, raw, scaleLoaded));
    }

    [Fact]
    public void EmptyOptionalFooterDoesNotMakeACompletePagePermanentlyProvisional()
    {
        var readiness = new NativeBindingReadiness(0, 0);
        Assert.Equal(1, readiness.PendingRowCells); // Preserve the FM26 body-row contract.
        Assert.False(readiness.OptionalContentPending);
        Assert.True(new ComposedShape("page1-of2", 100, readiness.OptionalContentPending)
            .CanSuppress("page1-of2", 110, 1000));
    }

    [Theory]
    [InlineData(1, 1)]
    [InlineData(3, 1)]
    [InlineData(3, 3)]
    public void LateRealFooterBindingsRetainCompletenessRecovery(int observed, int pending)
    {
        var readiness = new NativeBindingReadiness(observed, pending);
        Assert.True(readiness.OptionalContentPending);
        Assert.Equal(pending, readiness.PendingRowCells);
        Assert.False(new ComposedShape("same-final-native-shape", 100, readiness.OptionalContentPending)
            .CanSuppress("same-final-native-shape", 110, 1000));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(4)]
    public void BoundEmptyValuesAreNotMissingRowsOrPendingFooters(int observed)
    {
        var readiness = new NativeBindingReadiness(observed, 0);
        Assert.Equal(0, readiness.PendingRowCells);
        Assert.False(readiness.OptionalContentPending);
    }

    [Fact]
    public void StructuralBaselineAdoptionNeverCertifiesPartialDelivery()
    {
        var receipt = new ComposedShape("post-harvest-native-window", 100, true);
        Assert.True(receipt.MatchesNativeShape("post-harvest-native-window", 110, 1000));
        Assert.False(receipt.CanSuppress("post-harvest-native-window", 110, 1000));
        Assert.True(receipt.HasMarker); // The existing bounded marker retry still owns recovery.
    }

    [Fact]
    public void AChangedOrExpiredNativeShapeCannotBeAdopted()
    {
        var receipt = new ComposedShape("old-window", 100, true);
        Assert.False(receipt.MatchesNativeShape("new-window", 110, 1000));
        Assert.False(receipt.MatchesNativeShape("old-window", 1101, 1000));
    }
}
