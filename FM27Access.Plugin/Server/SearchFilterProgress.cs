using System;

namespace FM27Access.Plugin.Server;

// FM27 replaces the choices collection even when the new query has the
// same number of matches. The old rows can survive the text change.
internal sealed class SearchFilterProgress(string query, IntPtr previousChoices, bool reopening)
{
    private int previousCount;
    private IntPtr observedChoices;
    internal string Query => query;
    internal IntPtr Choices { get; private set; }

    internal bool Ready(string text, IntPtr choices, bool pending)
    {
        if (text != query || pending || choices == IntPtr.Zero || (!reopening && choices == previousChoices))
            return false;
        Choices = choices;
        return true;
    }

    // A virtualized list can grow from two to eight active rows as layout
    // catches up. A complete result needs no extra frame.
    internal bool WindowReady(IntPtr choices, int total, int active)
    {
        if (active <= 0 || active > total) return false;
        bool complete = active == total || (observedChoices == choices && previousCount == active);
        previousCount = active;
        observedChoices = choices;
        return complete;
    }
}
