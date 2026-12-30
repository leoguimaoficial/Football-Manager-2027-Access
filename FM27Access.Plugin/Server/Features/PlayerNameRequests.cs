using System;
using System.Collections.Generic;
using FM27Access.Speech;

namespace FM27Access.Plugin.Server;

/// <summary>
/// Names for database entities a screen holds only as references (player scatters and flag links),
/// asked of the game's own binding system: <c>SI.Bindable.BindingUtils.Request</c> with the path
/// <c>"Name"</c> on the person, the same property request a template makes when it shows a name.
///
/// Verified live 2026-10-04: the request is one-shot and asynchronous — it parks a temporary node
/// under the given parent, the value arrives on the callback about a second later as the game's
/// entity link, and the game removes the node itself (its key is dead afterwards, so it is never
/// read or removed here). Repeated requests left no nodes behind.
///
/// Accuracy: a name is kept only under the record reference its own link names
/// (<see cref="EntityLinkName"/>), and a row asks for the name of its own person's reference, so a
/// name can only ever reach the player it belongs to. No reference, no name.
///
/// Lifetime: names live for the current native panel-set/root-binding scope and language, shared
/// by simultaneous cards. A different native scope drops the set and requests fresh answers;
/// one card cannot invalidate another card's pending names. A request is made at most once per
/// player per scope; one that has not answered
/// after <see cref="AnswerTimeoutMs"/> leaves that row unnamed and is logged once. The callback is a static readonly field: the game holds a raw pointer to
/// it (feedback_il2cpp_delegate_lifetime). Main thread only, like every binding call.
/// </summary>
internal static class PlayerNameRequests
{
    private const string NamePath = "Name";

    private static readonly SI.Bindable.Bindings.ValueChangedCallback Callback =
        new Action<SI.Bindable.Bindings.Key, SI.Core.TypedValue>(OnName);

    // Session state. Guarded by the lock because the signature is read from the SSE path.
    private static readonly object Gate = new();
    private sealed class SessionState
    {
        internal string Session;
        internal readonly Dictionary<int, string> Names = new();
        internal readonly Dictionary<int, long> Asked = new();
        internal readonly HashSet<int> Unanswered = new();
    }
    // Both readers ask for the same Name property of the same verified record.
    // A single scope also prevents two simultaneous requests stealing each other's key.
    private static readonly SessionState Cache = new();
    private static readonly Dictionary<(ulong Key, int Reference), (long Generation, long RequestedAt)> Pending = new();
    private static long _generation;
    // A cached native property can call back inside Request, before it returns
    // the temporary key. Unity calls and these requests run on the main thread.
    private static (long Generation, int Reference)? Issuing;
    private const long AnswerTimeoutMs = 5000;
    private static int _received;
    private static long _lastAnswerAt;

    /// <summary>
    /// The verified name for this person, or null. Asks the game the first time a person is seen in
    /// the current native scope; the answer arrives on a later render (the screen token moves,
    /// so the page re-renders by itself). The caller's card-session argument is retained for the
    /// existing reader interface; it must not partition simultaneous native cards.
    /// </summary>
    internal static string NameFor(string session, SI.Bindable.Bindings.Key parent, SI.Core.TypedValue person)
    {
        var reference = BindingRecords.PersonOf(person);
        if (reference == null) return null;
        // Several scatter/pass-map cards are composed together. Per-card
        // sessions reset each other's asynchronous answers on every walk.
        // Share the native panel-set context, still caching only verified
        // answers under their own exact database-person reference.
        return NameFor(parent, person, reference.CombinedIndexAndType, person);
    }

    // FM27 flag-only links hold the same database record identity as player names.
    // Keep the native localized entity-link answer and reference verification contract.
    internal static string NameForEntity(SI.Bindable.Bindings.Key parent,
        SI.Core.TypedValue entity, Il2CppSystem.Object owner)
    {
        var reference = entity?.Get()?.TryCast<FM.UI.DatabaseRecordReference>();
        if (reference == null) return null;
        // A composed screen can contain entity links in both its title bar
        // and body. Per-panel sessions reset each other on every walk and
        // continuously request the same names. Share the actual panel-set
        // context, including native rebindings, without the name-version token.
        return NameFor(parent, entity, reference.CombinedIndexAndType, owner);
    }

    // A render or value snapshot already selected the exact interactive panels
    // on this Unity dispatch. Reuse them for entity lookups within that read.
    // Never retain the panel set across a native command or a streamed yield.
    private static IReadOnlyList<InteractivePanels.PanelView> _readPanels;

    internal readonly struct PanelRead : IDisposable
    {
        private readonly IReadOnlyList<InteractivePanels.PanelView> _previous;

        internal PanelRead(IReadOnlyList<InteractivePanels.PanelView> panels)
        {
            _previous = _readPanels;
            _readPanels = panels;
        }

        public void Dispose() => _readPanels = _previous;
    }

    private static string NativeScope()
    {
        var scope = new System.Text.StringBuilder();
        foreach (var view in _readPanels ?? InteractivePanels.Current())
        {
            var panel = view.Panel;
            var root = panel.m_bindingRoot?.TryCast<SI.Bindable.BindingRoot>();
            scope.Append(panel.Pointer).Append(':').Append(root?.Key.m_key ?? 0).Append('|');
        }
        return scope.ToString();
    }

    private static string NameFor(SI.Bindable.Bindings.Key parent, SI.Core.TypedValue entity,
        int id, Il2CppSystem.Object owner)
    {
        var state = Cache;
        string session = NativeScope() + ":" + SI.Translation.TranslationManager.CurrentLanguage;
        long generation;
        long now = Environment.TickCount64;

        lock (Gate)
        {
            if (session != state.Session)
            {
                state.Session = session;
                _generation++;
                state.Names.Clear();
                state.Asked.Clear();
                state.Unanswered.Clear();
                // Keep recent unresolved keys across rebindings. A recycled key
                // and record pair has no callback provenance beyond that pair.
                foreach (var key in new List<(ulong Key, int Reference)>(Pending.Keys))
                    if (now - Pending[key].RequestedAt > AnswerTimeoutMs) Pending.Remove(key);
            }
            if (state.Names.TryGetValue(id, out var name)) return name;
            if (state.Asked.TryGetValue(id, out long askedAt))
            {
                if (now - askedAt > AnswerTimeoutMs && state.Unanswered.Add(id))
                    Degrade.Note($"[PlayerNameRequests] no name answer for reference 0x{id:x8} after {AnswerTimeoutMs}ms; row stays unnamed");
                return null;
            }
            state.Asked[id] = now;
            generation = _generation;
        }

        var previous = Issuing;
        try
        {
            Issuing = (generation, id);
            var bindings = SI.Core.GameSubsystems.Get<SI.Bindable.BindingSubsystem>();
            // FM27's SubscriptionOwnerTable rejects a null owner. Use the live native
            // source/control, rather than changing the property or showing a tooltip.
            var request = SI.Bindable.BindingUtils.Request(bindings, parent, entity, NamePath, owner, Callback);
            // Request returns its temporary source root; the callback identifies
            // the Name child created by BindOneShot, not that source root.
            var nameNode = bindings.TryGetNode(ref request, out var requestNode)
                ? BindingRecords.FindNode(requestNode, NamePath, 0) : null;
            if (nameNode != null)
                lock (Gate)
                    if (generation == _generation && !state.Names.ContainsKey(id))
                        Pending.TryAdd((nameNode.Key.m_key, id), (generation, now));
        }
        catch (Exception ex)
        {
            Degrade.Note($"[PlayerNameRequests] name request failed, row stays unnamed: {ex.GetType().Name}: {ex.Message}");
        }
        finally { Issuing = previous; }
        return null;
    }

    /// <summary>Folded into the screen token: moves when a name arrives, so the page re-renders.</summary>
    internal static string Signature()
    {
        lock (Gate) return _received == 0 ? "" : "names:" + _received;
    }

    // A name-only notification can reach the client after the render
    // that already used it. Order it by the callback, not the SSE poll.
    internal static long NameObservation(string previous, string current, long sampledAt)
    {
        if (previous == null || !ActionScreen.Matches(previous, current)) return sampledAt;
        lock (Gate)
        {
            if (_received <= 0) return sampledAt;
            // A Navigator or filter popup can follow the names segment.
            // Match the full segment, never a partial revision such as 3 in 30.
            string revision = "\u001fnames:" + _received;
            return current.EndsWith(revision, StringComparison.Ordinal)
                || current.IndexOf(revision + "\u001f", StringComparison.Ordinal) >= 0
                ? _lastAnswerAt : sampledAt;
        }
    }

    private static void OnName(SI.Bindable.Bindings.Key key, SI.Core.TypedValue value)
    {
        try
        {
            string link = value?.AsString();
            if (!EntityLinkName.TryParse(link, out int reference, out string name))
            {
                Degrade.Note("[PlayerNameRequests] a name answer did not parse as a single entity link; ignored");
                return;
            }
            string clean = SyntheticTables.CleanOrNull(name);
            if (clean == null) return;
            lock (Gate)
            {
                // A late callback can share a recycled node key with a new
                // request. Only consume the entry belonging to the answer.
                if (Pending.TryGetValue((key.m_key, reference), out var request))
                {
                    if (request.Generation != _generation && Issuing?.Reference == reference) return;
                    Pending.Remove((key.m_key, reference));
                    if (request.Generation != _generation) return;
                }
                else if (Issuing?.Reference != reference || Issuing.Value.Generation != _generation) return;
                Cache.Names[reference] = clean;
                _lastAnswerAt = NativeValueRevision.Next();
                _received++;
            }
        }
        catch (Exception ex)
        {
            Degrade.Note($"[PlayerNameRequests] name answer unreadable: {ex.GetType().Name}: {ex.Message}");
        }
    }
}
