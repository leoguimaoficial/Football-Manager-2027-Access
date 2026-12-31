using System;
using System.Collections.Generic;

namespace FM27Access.Plugin.Contexts;

// One table harvest. A recycled result badge can still carry the previous
// fixture's class after its binder reports ready. Compare the same native
// row and result across frames before admitting it to the page cache.
internal sealed class FixtureOutcomeReadiness
{
    private readonly Dictionary<int, Observation> _observations = new();
    private readonly record struct Observation(IntPtr Row, string Identity, string Result, int Frame);

    public bool IsSettled(int index, IntPtr row, string identity, string result, int frame)
    {
        var current = new Observation(row, identity, result, frame);
        if (!_observations.TryGetValue(index, out var previous)
            || previous.Row != row || previous.Identity != identity || previous.Result != result)
        {
            _observations[index] = current;
            return false;
        }
        return previous.Frame != frame;
    }
}
