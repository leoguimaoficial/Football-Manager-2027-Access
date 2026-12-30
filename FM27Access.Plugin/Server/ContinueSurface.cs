using System;
using System.Collections.Generic;
using FM.UI;
using FM27Access.Navigation;
using FM27Access.Speech;
using UnityEngine.UIElements;

namespace FM27Access.Plugin.Server;

/// <summary>
/// The continue button on the HTML surface, mirroring the speech surface's Tab/Shift+Tab:
/// "\" announces the button's current label plus the game date and time shown beside it in
/// the title bar, Alt+Enter presses it. The shortcuts find the live button from anywhere.
/// A click on the rendered ribbon also verifies that its specific native command is still
/// available, independently of the report beneath it. All native reads stay on the main thread.
/// </summary>
internal static class ContinueSurface
{
    // Same mod-authored phrase the speech surface uses for a missing button.
    private const string NotVisible = "continue button not visible on this screen";
    internal const string RibbonChanged = "The previous Continue action is no longer available.";
    private const string CommandPrefix = "continue:";
    private const int RecentPressLimit = 64;
    private static readonly Queue<string> _recentRibbonPresses = new();
    private static long _actionRevision;

    internal static void NativeActionChanged() => _actionRevision++;

    internal static bool IsRibbonContext(string context)
        => context?.StartsWith(CommandPrefix, StringComparison.Ordinal) == true;

    internal static bool WasRibbonActionDispatched(string context) => _recentRibbonPresses.Contains(context);

    internal static SI.Bindable.Panel RibbonOwner(IAccessibleElement element)
    {
        if (element is not Adapters.ButtonAdapter button || button.BackingElement.name != "continue-button")
            return null;
        for (var parent = button.BackingElement.hierarchy.parent; parent != null; parent = parent.hierarchy.parent)
            if (parent.TryCast<SI.Bindable.Panel>() is { } panel)
                return FM27PanelCatalog.IsTitleBar(panel) || panel.PanelID.name == "ContinuePanel" ? panel : null;
        return null;
    }

    internal static string RibbonContext(IAccessibleElement element, SI.Bindable.Panel owner, string text)
        => $"{CommandPrefix}{owner.Pointer}:{((Adapters.ButtonAdapter)element).BackingElement.Pointer}:{_actionRevision}:{text}";

    internal static bool IsCurrentRibbonAction(IAccessibleElement element, string context)
    {
        var owner = RibbonOwner(element);
        if (owner == null || context != RibbonContext(element, owner, HtmlRenderer.ButtonDisplay(element)))
            return false;
        // Some modal surfaces hide the ribbon without replacing the native title panel.
        return !RibbonCovered() && InteractivePanels.Current().Any(view => view.Panel.Pointer == owner.Pointer);
    }

    private static void RecordRibbonPress(IAccessibleElement element, SI.Bindable.Panel owner)
    {
        if (_recentRibbonPresses.Count == RecentPressLimit) _recentRibbonPresses.Dequeue();
        _recentRibbonPresses.Enqueue(RibbonContext(element, owner, HtmlRenderer.ButtonDisplay(element)));
        NativeActionChanged();
        ExpectMessageSelection();
    }

    // Read the native flow at dispatch, including after a Plugin reload. The
    // same ribbon button also starts simulation and opens other destinations.
    private static void ExpectMessageSelection()
    {
        try
        {
            var modules = UnityEngine.Object.FindObjectOfType<GameModules>()?.m_modules;
            if (modules == null) return;
            for (int i = 0; i < modules.Count; i++)
            {
                if (modules[i]?.TryCast<ContinueManagerModule>() is not { } module) continue;
                switch (module.m_continueState?.Value)
                {
                    case ContinueManagerModule.ContinueFlowState.Messages:
                    case ContinueManagerModule.ContinueFlowState.NextUnreadMessage:
                        MessageViewSurface.ExpectNativeSelection();
                        break;
                    case ContinueManagerModule.ContinueFlowState.NeedAction:
                    case ContinueManagerModule.ContinueFlowState.PressConference:
                        // The ribbon selects the invitation in Messages. The
                        // invitation's own button takes the manager to the room.
                        if (RequiredMessage(module.m_currentAction) is int id)
                            MessageViewSurface.ExpectNativeSelection(id);
                        break;
                }
                return;
            }
        }
        catch (Exception ex) { Degrade.Note($"Continue message state unavailable: {ex.Message}"); }
    }

    private static int? RequiredMessage(SI.Bindable.DynamicReference action)
    {
        if (action == null) return null;
        var fields = BindingRecords.Fields(action);
        if (BindingRecords.FlagOf(BindingRecords.Field(fields, "IsValid")) != true
            || BindingRecords.FlagOf(BindingRecords.Field(fields, "HasTask")) != true
            || BindingRecords.FlagOf(BindingRecords.Field(fields, "IsPortalScreenRequired")) != true)
            return null;
        // UIRecordID identifies the NewsItem in the pane. The task's numeric
        // NewsItemId and the message's UniqueId can have different values.
        var reference = BindingRecords.Field(fields, "UIRecordID")?.Get()?.TryCast<NewsItemReference>();
        return NativeMessageIdentity.ReadReference(reference);
    }

    private static bool RibbonCovered()
        => Patches.ContinueStatePatch.IsProcessing || InteractivePanels.IsCoveringForegroundLoading() || MessageViewSurface.IsOpen()
            || MessageViewSurface.NativeSelectionPending
            || BookmarkEditorSurface.IsOpen() || SoundCuesSurface.IsOpen() || NavigatorSurface.IsOpen()
            || FilterPopupSurface.IsOpen() || ContextMenuSurface.TryGetMenu() != null;

    private static ContinueButtonHit? FindInteractive(string context = null)
    {
        if (RibbonCovered()) return null;
        var panels = InteractivePanels.Current();
        for (int i = panels.Count - 1; i >= 0; i--)
        {
            if (ContinueButtonLocator.FindIn(panels[i].Panel) is not { } hit) continue;
            if (string.IsNullOrEmpty(context)) return hit;
            if (RibbonOwner(hit.Element) is { } owner
                && context == RibbonContext(hit.Element, owner, HtmlRenderer.ButtonDisplay(hit.Element)))
                return hit;
        }
        return null;
    }

    internal static string ReadLabel(IAccessibleElement element)
    {
        var label = DisplayText.Of(element);
        return string.IsNullOrWhiteSpace(label) || AuditRules.IsDegradeMarker(label) ? null : label;
    }

    internal static string Announce()
    {
        try
        {
            // Read-only, like Describe: never closes a dropdown session in flight.
            return MainThreadDispatcher.Invoke(() =>
            {
                var hit = FindInteractive();
                if (hit == null) return NotVisible;

                var label = ReadLabel(hit.Value.Element);
                var dayText = ReadDayWidget((SI.Bindable.Panel)hit.Value.Panel);
                if (label == null) return dayText;
                return string.IsNullOrEmpty(dayText) ? label : label + ". " + dayText;
            });
        }
        catch (Exception ex)
        {
            Degrade.Note("[ContinueSurface] announce failed: " + ex.Message);
            return "continue button " + Degrade.Unavailable;
        }
    }

    internal static string Activate(IAccessibleElement element, string success)
    {
        var owner = RibbonOwner(element);
        if (owner == null)
        {
            element.Activate();
            return success;
        }

        bool messageOpen = MessageViewSurface.IsOpen();
        RecordRibbonPress(element, owner);
        // The press itself advances the revision. Only a subsequent native
        // transition or a newly opened message can confirm an interrupted call.
        long dispatched = _actionRevision;
        try { element.Activate(); }
        catch (Exception ex)
        {
            Degrade.Note($"Continue callback interrupted ({ex.GetType().Name})");
            if (_actionRevision == dispatched && !Patches.ContinueStatePatch.IsProcessing
                && (messageOpen || !MessageViewSurface.IsOpen()))
                return "Continue could not be confirmed. Check the current screen before trying again.";
        }
        return success;
    }

    internal static string Press(string context = null)
    {
        try
        {
            return MainThreadDispatcher.Invoke(() =>
            {
                if (Patches.ContinueStatePatch.IsProcessing || WasRibbonActionDispatched(context)) return "";
                var hit = FindInteractive(context);
                if (hit == null) return string.IsNullOrEmpty(context) ? NotVisible : RibbonChanged;
                var element = hit.Value.Element;
                if (ServerText.IsDisabled(element) || !element.CanActivate)
                    return "continue not available";
                bool hadPopup = DropdownSessionManager.HasOpenSession;
                string expected = context;
                if (hadPopup && string.IsNullOrEmpty(expected) && RibbonOwner(element) is { } owner)
                    expected = RibbonContext(element, owner, HtmlRenderer.ButtonDisplay(element));
                DropdownSessionManager.CloseCurrentOnMainThread();
                if (hadPopup)
                {
                    // A close callback can advance the flow or cover the ribbon.
                    // The shortcut must still address the action it started with.
                    if (Patches.ContinueStatePatch.IsProcessing || WasRibbonActionDispatched(expected)) return "";
                    if (!IsCurrentRibbonAction(element, expected)) return RibbonChanged;
                    if (ServerText.IsDisabled(element) || !element.CanActivate) return "continue not available";
                }
                return Activate(element, "");
            });
        }
        catch (Exception ex)
        {
            return ServerText.Failure("Continue failed.", ex);
        }
    }

    // The day-widget read for callers outside this class (the arrival report's clock capture
    // and arrival read). Same live read as Announce's.
    internal static string ReadDayWidgetFor(SI.Bindable.Panel panel) => ReadDayWidget(panel);

    // The CurrentDayWidget sits beside the continue button in the title bar: WeekDay ("Fri"),
    // Month (the full date, "4/11/2025", despite the name), Time ("19:30"). The widget being
    // absent or hidden is a normal state (the match HUD has no date), so it contributes
    // nothing; present but unreadable degrades to an honest marker, never silence.
    private static string ReadDayWidget(SI.Bindable.Panel panel)
    {
        var widget = panel.Q<VisualElement>("CurrentDayWidget");
        if (widget == null || !ElementBridge.IsVisible(widget)) return "";
        try
        {
            var parts = new List<string>(3);
            foreach (var name in new[] { "WeekDay", "Month", "Time" })
            {
                var text = widget.Q<SI.Bindable.SIText>(name);
                if (text == null || !ElementBridge.IsVisible(text)) continue;
                var value = TextFilters.CleanForDisplay(text.text);
                if (!string.IsNullOrEmpty(value)) parts.Add(value);
            }
            return string.Join(", ", parts);
        }
        catch (Exception ex)
        {
            Degrade.Note("[ContinueSurface] day widget read failed: " + ex.Message);
            return "date " + Degrade.Unavailable;
        }
    }
}
