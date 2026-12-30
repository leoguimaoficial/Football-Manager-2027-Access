using System;

namespace FM27Access.Plugin.Server;

// FM27 replaces the choices collection even when the new query has the
// same number of matches. The old rows can survive the text change.
internal sealed class SearchFilterProgress(string query, IntPtr previousChoices, bool reopening)
{
    private (IntPtr Choices, int Total, int Active) previousWindow;
    internal string Query => query;
    internal IntPtr Choices { get; private set; }

    internal bool Ready(string text, IntPtr choices, bool pending)
    {
        if (text != query || pending || choices == IntPtr.Zero || (!reopening && choices == previousChoices))
        {
            ResetWindow();
            return false;
        }
        Choices = choices;
        return true;
    }

    internal void ResetWindow() => previousWindow = default;

    // A virtualized list can grow from two to eight active rows as layout
    // catches up. A complete result needs no extra frame.
    internal bool WindowReady(IntPtr choices, int total, int active)
    {
        if (active <= 0 || active > total)
        {
            ResetWindow();
            return false;
        }
        var current = (choices, total, active);
        bool complete = active == total || previousWindow == current;
        previousWindow = current;
        return complete;
    }
}
