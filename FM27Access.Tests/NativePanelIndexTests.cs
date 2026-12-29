using FM27Access.Plugin;

namespace FM27Access.Tests;

public class NativePanelIndexTests
{
    [Fact]
    public void FirstEligibleInstanceDeterminesInteractivityButEachPointerKeepsItsLayer()
    {
        var index = new NativePanelIndex();
        index.AddPanel(4, (IntPtr)1, 2, false);
        index.AddPanel(4, (IntPtr)2, 3, true);
        index.AddPanel(4, (IntPtr)3, 4, true);
        index.AddNavigation((IntPtr)1, true);
        index.AddNavigation((IntPtr)2, false);
        index.AddNavigation((IntPtr)3, true);
        Assert.False(index.IsInteractive(4));
        Assert.True(index.IsInLayer((IntPtr)1, 2));
        Assert.True(index.IsInLayer((IntPtr)2, 3));
        Assert.True(index.IsInLayer((IntPtr)3, 4));
        Assert.False(index.IsInLayer((IntPtr)3, 3));
    }

    [Fact]
    public void AHiddenOrUnregisteredPanelDoesNotInheritAnotherPanelsNavigation()
    {
        var index = new NativePanelIndex();
        index.AddPanel(1, (IntPtr)10, 2, false);
        index.AddNavigation((IntPtr)10, true);
        index.AddPanel(2, (IntPtr)20, 3, true);
        index.AddPanel(3, (IntPtr)30, 3, true);
        index.AddNavigation((IntPtr)30, true);
        index.AddNavigation((IntPtr)30, false);
        Assert.False(index.IsInteractive(1));
        Assert.False(index.IsInteractive(2));
        Assert.True(index.IsInteractive(3));
        Assert.False(index.IsInteractive(4));
        Assert.False(index.IsInLayer((IntPtr)99, 0));
    }

    [Fact]
    public void ReplacementInTheNextObservationUsesTheNewPointerAndLayer()
    {
        var old = new NativePanelIndex();
        old.AddPanel(9, (IntPtr)10, 1, true);
        old.AddNavigation((IntPtr)10, true);
        var current = new NativePanelIndex();
        current.AddPanel(9, (IntPtr)11, 2, true);
        Assert.True(old.IsInteractive(9));
        Assert.False(current.IsInteractive(9));
        Assert.False(current.IsInLayer((IntPtr)10, 1));
        Assert.True(current.IsInLayer((IntPtr)11, 2));
    }
}
