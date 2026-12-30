using System;
using FM27Access.Speech;

namespace FM27Access.Plugin.Server;

/// <summary>
/// Stops the surface re-running a compose that has just proved it cannot finish in time.
///
/// A compose walks the whole panel set on the main thread. When that walk outruns the compose
/// timeout the request throws, the page renders the busy state, and the companion — doing exactly
/// what it should — asks again. Nothing between those two attempts is different, so the second walk
/// costs the same main thread as the first and fails the same way. Measured live on a 290-tie cup
/// round: ~11s of main thread per attempt, back to back, with the game frozen throughout and the
/// player's page stuck on "The accessibility mod is busy." forever. The compose was slow; the
/// livelock was this missing memory.
///
/// So: once a compose has failed on time, further composes are refused WITHOUT dispatching until
/// something changes. Two things reopen it —
/// <list type="bullet">
/// <item>a panel load (<see cref="Reset"/>), because the screen the walk choked on is gone; and</item>
/// <item><see cref="CooldownMs"/> elapsing, which allows exactly one more attempt.</item>
/// </list>
/// The cooldown is what keeps this from being a trap: a screen that was slow once (a heavy load, a
/// sim finishing under the walk) gets tried again rather than being written off, and a screen that
/// is genuinely too slow costs one attempt per cooldown instead of one per refresh.
///
/// The player gets the busy page the timeout produced. Openings and the first
/// refusal in each cooldown are recorded for diagnostics.
/// </summary>
internal static class ComposeBreaker
{
    /// <summary>How long a refusal holds before one more attempt is allowed through.</summary>
    internal const long CooldownMs = 15000;

    // Only the short state changes share this gate. The actual compose
    // and its waits on the Unity thread always run outside it.
    private static readonly object Gate = new();
    private static long _generation;
    private static long? _openedMs;
    private static bool _probing;
    private static bool _refusalLogged;

    // An older completion can arrive after a panel switch or another request
    // has already opened the breaker. Only the current generation may settle it.
    internal static bool ShouldAttempt(out long generation)
    {
        bool logRefusal;
        lock (Gate)
        {
            generation = _generation;
            if (!_openedMs.HasValue) return true;
            if (_probing) return false;
            if (Environment.TickCount64 - _openedMs.Value >= CooldownMs)
            {
                _probing = true;
                return true;
            }
            logRefusal = !_refusalLogged;
            _refusalLogged = true;
        }
        if (logRefusal)
            Degrade.Note($"compose refused: the last compose of this screen ran out of time; "
                       + $"retrying in {CooldownMs / 1000}s or on the next screen");
        return false;
    }

    internal static void NoteTimedOut(long generation)
    {
        lock (Gate)
        {
            if (generation != _generation) return;
            _generation++;
            _openedMs = Environment.TickCount64;
            _probing = false;
            _refusalLogged = false;
        }
        Log.Warn($"[ComposeBreaker] compose timed out; refusing further composes for {CooldownMs}ms "
               + "so the retry does not hold the main thread again");
    }

    internal static void NoteSucceeded(long generation)
    {
        lock (Gate)
        {
            if (generation != _generation || !_probing) return;
            Clear();
        }
    }

    // A non-timeout exception must release a probe even if the page could
    // not be composed. Keep the expired cooldown available for the next read.
    internal static void ReleaseProbe(long generation)
    {
        lock (Gate)
        {
            if (generation == _generation && _probing)
            {
                _generation++;
                _probing = false;
            }
        }
    }

    /// <summary>
    /// The screen changed, so whatever the breaker was holding against no longer applies. Called
    /// from the panel-load patch.
    /// </summary>
    internal static void Reset()
    {
        lock (Gate) Clear();
    }

    private static void Clear()
    {
        _generation++;
        _openedMs = null;
        _probing = false;
        _refusalLogged = false;
    }
}
