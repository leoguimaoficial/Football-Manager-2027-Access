namespace FM27Access.Installer.Tests;

public sealed class DonationLinkTests
{
    [Theory]
    [InlineData("msedge.exe", "--new-window")]
    [InlineData("chrome.exe", "--new-window")]
    [InlineData("brave.exe", "--new-window")]
    [InlineData("vivaldi.exe", "--new-window")]
    [InlineData("opera.exe", "--new-window")]
    [InlineData("Firefox.exe", "-new-window")]
    public void RequestsNewWindowWithOnlyTheDonationPage(string executable, string flag)
    {
        string path = Path.GetFullPath(Path.Combine("Program Files", executable));
        var start = DonationLink.LaunchInfo(path);
        Assert.False(start.UseShellExecute);
        Assert.Equal(path, start.FileName);
        Assert.Equal(new[] { flag, "https://ko-fi.com/leoguima" }, start.ArgumentList);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("chrome.exe")]
    [InlineData("other.exe")]
    public void UsesDefaultHttpsHandlerWithoutGuessingBrowserArguments(string? browser)
    {
        var start = DonationLink.LaunchInfo(browser);
        Assert.True(start.UseShellExecute);
        Assert.Equal("https://ko-fi.com/leoguima", start.FileName);
        Assert.Empty(start.ArgumentList);
    }
}
