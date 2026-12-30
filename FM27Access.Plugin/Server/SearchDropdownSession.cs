using System;
using System.Collections.Generic;
using System.Threading;
using FM27Access.Navigation;
using FM27Access.Plugin.Adapters;

namespace FM27Access.Plugin.Server;

/// <summary>
/// Server-side searchable-dropdown interaction: the HTML surface's port of the speech
/// SearchDropdownHandler minus the keyboard layer. One session at a time, sharing the
/// single-session invariant with DropdownSessionManager (its CloseCurrentOnMainThread tears
/// this down too, so any /activate, /nav, /body, or a new dropdown closes an open search popup).
///
/// Like DropdownSessionManager, all game-object access runs on the main thread via
/// MainThreadDispatcher.Invoke; the request thread orchestrates the multi-frame waits (popup
/// visibility, filter re-bind) with sleeps between Invokes, standing in for the speech handler's
/// frame counting. The HTML widget is an ARIA editable combobox: the user types (debounced
/// as-you-type), each filter sets the game's search text and reads the rendered filtered window
/// back, and a pick confirms by the index into that window.
///
/// Endpoint contract with the client: Open returns "" on success (an error message otherwise);
/// Filter returns an &lt;li&gt; listbox fragment or plain status text; Select/Close return status.
/// </summary>
internal static class SearchDropdownSession
{
    private const int FrameMs = 16;
    private const int VisibleTimeoutMs = 1000; // speech handler: 30 frames
    private const int PopupSettleMs = 120;     // legacy SIDropdown only
    private const int FilterTimeoutMs = 2500;
    private const int FilterSettleMs = 120;    // text set -> binding re-filters -> rows rebind
    private const int FilterRetries = 4;       // an empty read may be "not rendered yet"
    private const int FilterRetryMs = 50;
    private const string ClosedMessage = "No search is open. Refresh the screen.";

    // Main-thread-owned, like DropdownSessionManager._levels;
    // request-thread null checks are serialized by DropdownSessionManager.SessionGate, which
    // every entry point here holds too (the two session types close each other on open, so
    // their orchestrations must not interleave).
    private static SearchableDropdownAdapter _adapter;
    internal static bool HasOpenSession => _adapter != null;
    private static List<string> _choices = new();
    private static SearchFilterProgress _lastFilter;
    private static IntPtr _filterOwner;

    // Handle id the live session was opened for. An id-carrying action against a session owned
    // by a different control is refused (acting by index would hit the wrong dropdown); id-less
    // dev-driver calls act on whatever is open.
    private static string _ownerId;
    private static string _screen;

    private static string ValidateOwner(string owner)
    {
        if (string.IsNullOrEmpty(owner)) return null;
        if (_adapter == null) return ClosedMessage;
        return owner == _ownerId ? null : "Stale search state. Close and reopen the search.";
    }

    public static string Open(string id, string expectedScreen = null)
    {
        lock (DropdownSessionManager.SessionGate)
        try
        {
            bool nativeFilter = false;
            string err = MainThreadDispatcher.Invoke<string>(() =>
            {
                var stale = ServerHandles.ValidateScreen(expectedScreen);
                if (stale != null) return stale;
                // Closes any open dropdown AND any prior search session (cross-wired into
                // DropdownSessionManager.CloseCurrentOnMainThread), so the game is never left
                // with two popups.
                DropdownSessionManager.CloseCurrentOnMainThread();
                var adapter = ServerHandles.ResolveSearchDropdownHandle(id, out var e);
                if (adapter == null) return e;
                adapter.ShowPopup();
                _adapter = adapter;
                nativeFilter = adapter.HasNativeFilter;
                if (_filterOwner != adapter.BackingElement.Pointer) _lastFilter = null;
                _choices = new List<string>();
                _ownerId = id;
                _screen = expectedScreen;
                return null;
            });
            if (err != null) return err;

            if (!WaitFor(() => _adapter.IsPopupVisible(), VisibleTimeoutMs))
                return FailAndClose("The dropdown did not open.");

            // The session is ready; the client follows immediately with a filter. Empty body =
            // success, so the client never has to parse a success message.
            if (!nativeFilter) Thread.Sleep(PopupSettleMs);
            return "";
        }
        catch (Exception ex) { return FailAndClose("Error: " + ex.Message); }
    }

    public static string Filter(string query, string owner = null)
    {
        lock (DropdownSessionManager.SessionGate)
        try
        {
            string stale = ValidateOwner(owner);
            if (stale != null) return stale;
            var (active, progress) = MainThreadDispatcher.Invoke(() =>
            {
                // A render can close the session between the request thread's
                // ownership check and any later main-thread slice.
                if (_adapter == null) return (false, (SearchFilterProgress)null);
                _choices.Clear();
                var last = _lastFilter;
                _lastFilter = null;
                if (!string.IsNullOrEmpty(query) && _adapter.HasNativeFilter)
                    return (true, _adapter.BeginFilter(query, last));
                _adapter.SetSearchText(query);
                return (true, (SearchFilterProgress)null);
            });
            if (!active) return ClosedMessage;
            List<string> choices = null;
            if (progress != null)
            {
                if (!WaitFor(() =>
                {
                    choices = _adapter.ReadNativeFilter(progress);
                    if (choices == null) return false;
                    _choices = choices;
                    _lastFilter = progress;
                    _filterOwner = _adapter.BackingElement.Pointer;
                    return true;
                }, FilterTimeoutMs) || choices == null)
                    return FailAndClose("The search results could not be confirmed. Try again.");
            }
            else
            {
                Thread.Sleep(FilterSettleMs);
                for (int attempt = 0; attempt < FilterRetries; attempt++)
                {
                    choices = MainThreadDispatcher.Invoke(() => _adapter?.ReadFilteredChoices());
                    if (choices == null) return ClosedMessage;
                    if (choices.Count > 0) break;
                    Thread.Sleep(FilterRetryMs);
                }
            }

            // The native snapshot is complete. Formatting its managed strings
            // needs no additional Unity frame.
            if (progress == null && !MainThreadDispatcher.Invoke(() =>
            {
                if (_adapter == null) return false;
                _choices = choices;
                return true;
            })) return ClosedMessage;
            if (choices.Count == 0)
            {
                return string.IsNullOrEmpty(query)
                    ? "Type to search."
                    : "No results for " + DropdownHtml.StripRichText(query) + ".";
            }
            return DropdownHtml.BuildSearchListbox(choices);
        }
        catch (Exception ex) { return FailAndClose("Error: " + ex.Message); }
    }

    public static string Select(int index, string owner = null)
    {
        lock (DropdownSessionManager.SessionGate)
        try
        {
            string stale = ValidateOwner(owner);
            if (stale != null) return stale;
            SearchableDropdownAdapter selected = null;
            string screen = null, before = null;
            bool interrupted = false;
            string label = MainThreadDispatcher.Invoke(() =>
            {
                if (_adapter == null) return (string)null;
                if (index < 0 || index >= _choices.Count) return (string)null;
                screen = _screen;
                if (ServerHandles.ValidateScreen(screen) != null)
                {
                    CloseOnMainThread();
                    return null;
                }
                string l = _choices[index];
                if (_lastFilter != null && !_adapter.MatchesFilterChoice(_lastFilter, index, l))
                {
                    _lastFilter = null;
                    CloseOnMainThread();
                    return null;
                }
                _lastFilter = null;
                selected = _adapter;
                before = selected.ReadSelectionText();
                try { selected.ConfirmSelection(index); }
                catch (Exception ex)
                {
                    // The selection can land before a callback or popup close throws.
                    interrupted = true;
                    Log("selection interrupted: " + ex.GetType().Name);
                    CloseOnMainThread();
                    return l;
                }
                _adapter = null;
                _choices = new List<string>();
                _ownerId = null;
                _screen = null;
                return l;
            });
            if (label == null) return "That option is no longer available. Refresh the screen.";

            // Editable comboboxes expose the chosen text with SelectedIndex -1.
            string caption = DropdownHtml.StripRichText(label);
            // Typed text that already matched the label cannot prove a failed callback committed.
            if ((interrupted && (before == null || before == caption)) || !DropdownReadback.Confirm(
                () => MainThreadDispatcher.Invoke(() => (-1, ServerHandles.ValidateScreen(screen) == null
                    ? selected.ReadSelectionText() : null)),
                -1, caption, out _))
                return "The dropdown selection could not be confirmed.";
            Log("select: " + label);
            return caption + " selected";
        }
        catch (Exception ex) { return FailAndClose("Error: " + ex.Message); }
    }

    public static string Close(string owner = null)
    {
        lock (DropdownSessionManager.SessionGate)
        try
        {
            // A close aimed at a superseded session must not tear down its replacement; the
            // caller's popup already closed when the replacement opened.
            if (!string.IsNullOrEmpty(owner) && _adapter != null && owner != _ownerId)
                return "Search closed.";
            return MainThreadDispatcher.Invoke(() =>
            {
                CloseOnMainThread();
                return "Search closed.";
            });
        }
        catch (Exception ex) { return ServerText.Failure("Closing the list failed.", ex); }
    }

    /// <summary>
    /// Close any active search session. MUST be called on the main thread (inside Invoke).
    /// Called from DropdownSessionManager.CloseCurrentOnMainThread so the two session types
    /// share one teardown chokepoint and the game is never left with an orphaned search popup.
    /// </summary>
    public static void CloseOnMainThread()
    {
        if (_adapter == null) return;
        try { _adapter.HideDropdown(); }
        catch (Exception ex) { Speech.Log.Warn($"[SearchDropdownSession] Hide on close failed: {ex.Message}"); }
        _adapter = null;
        _choices = new List<string>();
        _ownerId = null;
        _screen = null;
    }

    private static bool WaitFor(Func<bool> conditionOnMainThread, int timeoutMs)
    {
        // Wall-clock, not sleep-count: each Invoke costs a frame on top of the sleep, so charging
        // only the sleep stretched the nominal timeout to ~2x or worse (see DropdownSession.WaitFor).
        long start = Environment.TickCount64;
        while (true)
        {
            // Closing during a wait is terminal, even when the original
            // visibility or filter deadline still has time left.
            var ready = MainThreadDispatcher.Invoke(() => _adapter == null ? (bool?)null : conditionOnMainThread());
            if (!ready.HasValue) return false;
            if (ready.Value) return true;
            if (Environment.TickCount64 - start >= timeoutMs) return false;
            Thread.Sleep(FrameMs);
        }
    }

    private static string FailAndClose(string message)
    {
        try
        {
            MainThreadDispatcher.Invoke<object>(() => { CloseOnMainThread(); return null; });
        }
        catch (Exception ex) { Log("close after failure also failed: " + ex.Message); }
        Log(message);
        return message;
    }

    // Direct, not marshalled: see the note on DropdownSession.Log. Logging from inside a dispatched
    // action would otherwise block for the whole Invoke timeout and then lose the message.
    private static void Log(string msg) => Speech.Log.Info("[SearchDropdownSession] " + msg);
}
