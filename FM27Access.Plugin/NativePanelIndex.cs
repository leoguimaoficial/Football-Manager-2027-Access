using System;
using System.Collections.Generic;

namespace FM27Access.Plugin;

// One observation of the game's open layers and navigation order. A panel ID
// can occur more than once. Its first eligible instance decides interactivity,
// while layer membership belongs to the exact native object.
internal sealed class NativePanelIndex
{
    private readonly Dictionary<IntPtr, int> _layers = new();
    private readonly Dictionary<uint, IntPtr> _eligible = new();
    private readonly Dictionary<IntPtr, bool> _interactive = new();

    internal void AddPanel(uint id, IntPtr pointer, int layer, bool eligible)
    {
        _layers.TryAdd(pointer, layer);
        if (eligible) _eligible.TryAdd(id, pointer);
    }

    internal void AddNavigation(IntPtr pointer, bool atFront)
        => _interactive.TryAdd(pointer, atFront);

    internal bool IsInteractive(uint id)
        => _eligible.TryGetValue(id, out var pointer)
            && _interactive.TryGetValue(pointer, out var interactive) && interactive;

    internal bool IsInLayer(IntPtr pointer, int layer)
        => _layers.TryGetValue(pointer, out int actual) && actual == layer;
}
