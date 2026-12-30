#nullable enable
using System;
using System.Threading;

namespace FM27Access.Plugin.Server;

internal static class DropdownReadback
{
    // Each observation is dispatched to Unity by the caller. A missing
    // control ends the wait immediately. Only a live mismatch needs a retry.
    internal static bool Confirm(Func<(int Index, string? Caption)> read, int index, string caption,
        out string? current, Func<long>? clock = null, Action<int>? sleep = null)
    {
        clock ??= () => Environment.TickCount64;
        sleep ??= Thread.Sleep;
        long start = clock();
        bool interrupted = false;
        while (true)
        {
            try
            {
                var observed = read();
                current = observed.Caption;
                if (current == null) return false;
                if (observed.Index == index && current == caption) return true;
            }
            catch (Exception ex)
            {
                // A failed observation is not proof that the selection failed.
                // Discard the stale caption and retry only the read.
                current = null;
                if (!interrupted) Speech.Degrade.Note($"dropdown readback interrupted ({ex.GetType().Name})");
                interrupted = true;
                if (ex is TimeoutException or ObjectDisposedException) return false;
            }
            long remaining = 2500 - (clock() - start);
            if (remaining <= 0) return false;
            sleep((int)Math.Min(50, remaining));
        }
    }
}
