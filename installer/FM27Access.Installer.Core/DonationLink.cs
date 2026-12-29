using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text;

namespace FM27Access.Installer;

public static class DonationLink
{
    private const string Url = "https://ko-fi.com/leoguima";

    public static void Open()
    {
        var executable = new StringBuilder(32768);
        uint length = (uint)executable.Capacity;
        const uint associationIsProtocol = 0x1000;
        const uint executablePath = 2;
        int result = AssocQueryString(associationIsProtocol, executablePath, "https", "open", executable, ref length);
        string? browser = result == 0 ? executable.ToString() : null;
        Process.Start(LaunchInfo(browser))?.Dispose();
    }

    public static ProcessStartInfo LaunchInfo(string? browser)
    {
        string? newWindow = Path.GetFileName(browser)?.ToLowerInvariant() switch
        {
            "firefox.exe" => "-new-window",
            "msedge.exe" or "chrome.exe" or "brave.exe" or "vivaldi.exe" or "opera.exe" => "--new-window",
            _ => null
        };
        if (browser is null || newWindow is null || !Path.IsPathFullyQualified(browser))
            return new ProcessStartInfo(Url) { UseShellExecute = true };

        var start = new ProcessStartInfo(browser) { UseShellExecute = false };
        start.ArgumentList.Add(newWindow);
        start.ArgumentList.Add(Url);
        return start;
    }

    [DllImport("shlwapi.dll", CharSet = CharSet.Unicode)]
    private static extern int AssocQueryString(uint flags, uint kind, string association, string verb,
        StringBuilder output, ref uint length);
}
