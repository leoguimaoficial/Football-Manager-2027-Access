using System;
using System.Collections.Generic;
using System.Threading;
using FM27Access.Navigation;
using FM27Access.Plugin.Adapters;

namespace FM27Access.Plugin.Server;

/// <summary>
/// Server-side date application: the HTML surface's port of the speech DatePickerHandler's
/// apply phase. The HTML side has no year/month/day wizard — the calendar widget picks the whole
/// target date — so this is only the application machinery: validate the date, open the popup,
/// drive the year dropdown, step the month, click the day, confirm, then verify what the game
/// actually shows so the result is never a lie.
///
/// Like DropdownSessionManager, all game-object access runs on the main thread via
/// MainThreadDispatcher.Invoke; the request thread orchestrates the multi-frame waits with
/// sleeps between Invokes, standing in for the speech handler's frame counting. One apply runs
/// to completion per request and always leaves the popup closed.
/// </summary>
internal static class DateSelectorSession
{
    private const int VisibleTimeoutMs = 1000; // speech handler: 30 frames
    private const int FrameMs = 16;
    private const int DaySettleMs = 60;        // day grid press registers
    private const int ValueTimeoutMs = 2500;

    internal static string PrepareCalendar(string id, out DateSelectorAdapter adapter, out bool opened, out Func<string> validation, string expectedScreen = null, string expectedContext = null)
    {
        DateSelectorAdapter resolved = null;
        bool needsOpen = false;
        Func<string> guard = null;
        bool retry;
        long started = Environment.TickCount64;
        string error;
        do
        {
            retry = false;
            error = MainThreadDispatcher.Invoke<string>(() =>
        {
                var stale=ServerHandles.ValidateScreen(expectedScreen);if(stale!=null)return stale;
                resolved = ServerHandles.ResolveDateHandle(id, out var err, expectedContext);
                if (resolved == null)
            {
                    retry = ServerHandles.DispatchesAcrossFrames(id) && err == "That condition date is no longer available. Refresh.";
                    return err;
                }
                guard = ServerHandles.CaptureConditionValidation(id);
                needsOpen = resolved.NeedsCalendarInitialization;
                if (needsOpen) resolved.ShowPopup();
                return null;
            });
            if (!retry || Environment.TickCount64 - started >= 400) break;
            Thread.Sleep(FrameMs);
        } while (true);
        adapter = resolved;
        opened = needsOpen;
        validation = guard;
        if (error != null || !needsOpen) return error;
        bool ready = WaitFor(() =>
        {
            error = ServerHandles.ValidateScreen(expectedScreen) ?? guard?.Invoke();
            return error != null || (resolved.IsPopupVisible() && !resolved.NeedsCalendarInitialization
                && resolved.TryGetCalendarView(out _, out _, out _));
        }, VisibleTimeoutMs);
        return ready ? error : "The date picker did not open.";
    }

    internal static void ClosePreparedCalendar(DateSelectorAdapter adapter, string expectedScreen = null, Func<string> validation = null)
    {
        if (adapter == null) return;
        MainThreadDispatcher.Invoke<object>(() =>
        {
            if (ServerHandles.ValidateScreen(expectedScreen) == null && validation?.Invoke() == null && adapter.IsPopupVisible()) adapter.HidePopup();
            return null;
        });
    }

    public static string Apply(string id, string typed, string expectedScreen = null, string expectedContext = null)
    {
        if (!DateFieldText.TryParseDmy(typed, out int year, out int month, out int day))
            return "That date is not valid.";

        // Calendar validity first (pure): rejects Sept 31 and friends before any game access, and
        // guarantees the date the availability check builds an Il2CppSystem.DateTime from is real.
        if (!DateFieldText.IsRealCalendarDate(year, month, day))
            return "That date does not exist.";

        DateSelectorAdapter adapter = null;
        Func<string> conditionGuard = null, valueGuard = null;
        string ValidateOwner()
        {
            // A virtualized condition has its own non-scrolling row guard.
            // For ordinary fields re-resolve the handle without accepting
            // another widget that has reused the same screen id.
            if (conditionGuard != null) return conditionGuard();
            var current = ServerHandles.ResolveDateHandle(id, out var error, expectedContext);
            if (current == null) return error;
            return current.BackingElement.Pointer == adapter.BackingElement.Pointer
                ? null : "That date field changed. Refresh the screen.";
        }
        try
        {
            bool retry;
            long started = Environment.TickCount64;
            string err;
            do
            {
                retry = false;
                err = MainThreadDispatcher.Invoke<string>(() =>
            {
                    var stale=ServerHandles.ValidateScreen(expectedScreen);if(stale!=null)return stale;
                    adapter = ServerHandles.ResolveDateHandle(id, out var e, expectedContext);
                    if (adapter == null)
                {
                        retry = ServerHandles.DispatchesAcrossFrames(id) && e == "That condition date is no longer available. Refresh.";
                        return e;
                    }
                    conditionGuard = ServerHandles.CaptureConditionValidation(id);
                    valueGuard = ServerHandles.CaptureConditionValueValidation(id);
                    bool hadPopup = DropdownSessionManager.HasOpenSession;
                    DropdownSessionManager.CloseCurrentOnMainThread();
                    if (hadPopup)
                    {
                        var changed = ServerHandles.ValidateScreen(expectedScreen) ?? ValidateOwner();
                        if (changed != null) return changed;
                    }
                    // Reject a controller-disabled month/year up front, with no popup flicker. This is
                    // a pre-check for a crisp message, not the correctness gate (the post-apply verify
                    // is): if it throws, warn and proceed so the verify still decides truthfully.
                    try
                {
                        if (!adapter.IsDateEnabled(year, month, day))
                            return "That date is not available.";
                    }
                    catch (Exception ex)
                {
                        Speech.Log.Warn($"[DateField] IsDateEnabled threw, proceeding to apply: {ex.GetType().Name}");
                    }
                    adapter.ShowPopup();
                    return null;
                });
                if (!retry || Environment.TickCount64 - started >= 400) break;
                Thread.Sleep(FrameMs);
            } while (true);
            if (err != null) return err;

            var progress = new DateGridProgress(year, month);
            bool selected = WaitFor(() =>
            {
                err = ServerHandles.ValidateScreen(expectedScreen) ?? ValidateOwner();
                if (err != null) return true;
                if (!adapter.IsPopupVisible()) return false;
                switch (adapter.ObserveGrid(progress, out int yearIndex))
                {
                    case DateGridProgress.Action.SetYear: adapter.SetYearDropdown(yearIndex); break;
                    case DateGridProgress.Action.Next: adapter.ClickNextMonth(); break;
                    case DateGridProgress.Action.Previous: adapter.ClickPreviousMonth(); break;
                    case DateGridProgress.Action.Select:
                        if (!adapter.SelectDate(year, month, day)) err = "That date is not available.";
                        return true;
                    case DateGridProgress.Action.Unavailable:
                        err = "That date is not available.";
                        return true;
                }
                return false;
            }, ValueTimeoutMs);
            if (!selected) err = "The date picker did not reach that month.";
            if (err != null) return FailAndClose(adapter, err, expectedScreen, ValidateOwner);
            Thread.Sleep(DaySettleMs);

            err = MainThreadDispatcher.Invoke<string>(() =>
            {
                var stale = ServerHandles.ValidateScreen(expectedScreen) ?? ValidateOwner();
                if (stale != null) return stale;
                if (!adapter.IsPopupVisible()) return "The date picker closed before confirmation.";
                if (!adapter.IsDateEnabled(year, month, day)) return "That date is not available.";
                try { adapter.ClickConfirm(); }
                catch (Exception ex)
                {
                    // The picker can commit and close before the callback throws.
                    // The original field's selected date still decides the result.
                    ServerText.LogBackground("date confirmation interrupted: " + ex.Message);
                }
                return null;
            });
            if (err != null) return FailAndClose(adapter, err, expectedScreen, ValidateOwner);
            string result = null;
            bool interrupted = false;
            WaitFor(() =>
            {
                if (ServerHandles.ValidateScreen(expectedScreen) != null)
                {
                    result = "The screen changed before the date change could be confirmed. Check the current game state.";
                    return true;
                }
                var changed = ValidateOwner() ?? valueGuard?.Invoke();
                if (changed != null)
                {
                    result = changed;
                    return true;
                }
                try
                {
                    if (adapter.IsPopupVisible() || adapter.IsUnset ||
                        !adapter.TryGetSelectedDateTime(out int gd, out int gm, out int gy) ||
                        gd != day || gm != month || gy != year) return false;
                }
                catch (Exception ex)
                {
                    if (!interrupted) ServerText.LogBackground("date readback interrupted: " + ex.GetType().Name);
                    interrupted = true;
                    return false;
                }
                string label = null;
                try { label = adapter.GetLabel(); }
                catch (Exception ex) { ServerText.LogBackground("date label unavailable: " + ex.GetType().Name); }
                result = "Set to " + (string.IsNullOrWhiteSpace(label) ? DateFieldText.ToDmy(year, month, day) : label);
                return true;
            }, ValueTimeoutMs);
            return result ?? FailAndClose(adapter, "The date change could not be confirmed. Check the current field before trying again.",
                expectedScreen, ValidateOwner);
        }
        catch (Exception ex)
        {
            return FailAndClose(adapter, ServerText.Failure("Date change failed.", ex), expectedScreen, ValidateOwner);
        }
    }

    private static string FailAndClose(DateSelectorAdapter adapter, string message, string expectedScreen, Func<string> validation = null)
    {
        try
        {
            MainThreadDispatcher.Invoke<object>(() =>
            {
                if (adapter != null && ServerHandles.ValidateScreen(expectedScreen) == null && validation?.Invoke() == null && adapter.IsPopupVisible()) adapter.ClickCancel();
                return null;
            });
        }
        catch (Exception ex) { ServerText.LogBackground("date close after failure failed: " + ex.Message); }
        return message;
    }

    private static bool WaitFor(Func<bool> conditionOnMainThread, int timeoutMs)
    {
        // Wall-clock, not sleep-count: each Invoke costs a frame on top of the sleep, so charging
        // only the sleep stretched the nominal timeout to ~2x or worse (see DropdownSession.WaitFor).
        long start = Environment.TickCount64;
        while (true)
        {
            if (MainThreadDispatcher.Invoke(conditionOnMainThread)) return true;
            if (Environment.TickCount64 - start >= timeoutMs) return false;
            Thread.Sleep(FrameMs);
        }
    }
}
