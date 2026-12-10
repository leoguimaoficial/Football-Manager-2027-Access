using System;
using System.Collections.Generic;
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
    private static long _actionRevision;
    private static string _lastRibbonPress;

    internal static void NativeActionChanged() => _actionRevision++;

    internal static bool IsRibbonContext(string context)
        => context?.StartsWith(CommandPrefix, StringComparison.Ordinal) == true;

    internal static bool WasRibbonActionDispatched(string context) => context == _lastRibbonPress;

    internal static SI.Bindable.Panel RibbonOwner(IAccessibleElement element)
    {
        if (element is not Adapters.ButtonAdapter button || button.BackingElement.name != "continue-button")
            return null;
        for (var parent = button.BackingElement.hierarchy.parent; parent != null; parent = parent.hierarchy.parent)
            if (parent.name is "OverviewTitleBar" or "ContinuePanel")
                return parent.TryCast<SI.Bindable.Panel>();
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
        if (InteractivePanels.IsCoveringForegroundLoading() || MessageViewSurface.IsOpen()
            || BookmarkEditorSurface.IsOpen() || SoundCuesSurface.IsOpen() || NavigatorSurface.IsOpen()
            || FilterPopupSurface.IsOpen() || ContextMenuSurface.TryGetMenu() != null)
            return false;
        return InteractivePanels.Current().Any(view => view.Panel.Pointer == owner.Pointer);
    }

    internal static void RecordRibbonPress(IAccessibleElement element)
    {
        if (RibbonOwner(element) is not { } owner) return;
        _lastRibbonPress = RibbonContext(element, owner, HtmlRenderer.ButtonDisplay(element));
        NativeActionChanged();
    }

    internal static string Announce()
    {
        try
        {
            // Read-only, like Describe: never closes a dropdown session in flight.
            return MainThreadDispatcher.Invoke(() =>
            {
                var hit = ContinueButtonLocator.Find();
                if (hit == null) return NotVisible;

                var label = DisplayText.Of(hit.Value.Element);
                var dayText = ReadDayWidget((SI.Bindable.Panel)hit.Value.Panel);
                return string.IsNullOrEmpty(dayText) ? label : label + ". " + dayText;
            });
        }
        catch (Exception ex)
        {
            Degrade.Note("[ContinueSurface] announce failed: " + ex.Message);
            return "continue button " + Degrade.Unavailable;
        }
    }

    internal static string Press()
    {
        try
        {
            return MainThreadDispatcher.Invoke(() =>
            {
                DropdownSessionManager.CloseCurrentOnMainThread();
                var hit = ContinueButtonLocator.Find();
                if (hit == null) return NotVisible;
                if (ServerText.IsDisabled(hit.Value.Element) || !hit.Value.Element.CanActivate)
                    return "continue not available";
                RecordRibbonPress(hit.Value.Element);
                hit.Value.Element.Activate();
                return "";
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
