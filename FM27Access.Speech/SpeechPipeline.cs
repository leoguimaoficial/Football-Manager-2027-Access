namespace FM27Access.Speech;

public static class SpeechPipeline
{
    private static readonly List<Func<string, string>> _filters = new();

    // Dedup state
    private static string _lastText = "";
    private static long _lastTimestamp;
    private const long DedupWindowMs = 50;

    internal static Action<string, bool> SpeakAction = SpeechEngine.Speak;
    internal static Func<long> TimeSource = () => Environment.TickCount64;

    // Optional tap on every string the mod actually speaks (post-filter, post-dedup), set by
    // the dev driver's SpeechLog so an agent that cannot hear the TTS can read back what was
    // said. Null in normal play.
    public static Action<string> Observer;

    public static void SpeakInterrupt(string text) => Speak(text, interrupt: true);

    public static void SpeakQueued(string text) => Speak(text, interrupt: false);

    private static void Speak(string text, bool interrupt)
    {
        var filtered = ApplyFilters(text);
        if (string.IsNullOrEmpty(filtered)) return;
        var now = TimeSource();
        var elapsed = now - _lastTimestamp;
        if (filtered == _lastText && elapsed >= 0 && elapsed < DedupWindowMs)
        {
            Log.Debug($"Dedup suppressed: \"{filtered}\"");
            return;
        }

        // A failed backend call must not hide the player's next explicit
        // request or be recorded as speech that reached the backend.
        Log.Debug($"{(interrupt ? nameof(SpeakInterrupt) : nameof(SpeakQueued))}: \"{filtered}\"");
        SpeakAction(filtered, interrupt);
        _lastText = filtered;
        _lastTimestamp = now;
        Observer?.Invoke(filtered);
    }

    public static void RegisterFilter(Func<string, string> filter)
    {
        _filters.Add(filter);
    }

    internal static void ClearFilters()
    {
        _filters.Clear();
    }

    internal static string ApplyFilters(string text)
    {
        foreach (var filter in _filters)
            text = filter(text);
        return text;
    }

}
