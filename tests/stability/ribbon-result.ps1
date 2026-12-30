$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/ribbon-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract($file,$from,$to,$marker='') {
    $text = Get-Content -Raw (Join-Path $root "FM27Access.Plugin/Server/$file.cs")
    $start = $text.IndexOf($from,$text.IndexOf($marker))
    $end = $text.IndexOf($to,$start)
    if ($start -lt 0 -or $end -le $start) { throw 'Missing ribbon handler' }
    $text.Substring($start,$end-$start)
}
$press = Extract ContinueSurface '    internal static string Activate(' '    // The day-widget read'
$action = Extract ServerHandles '        public override string Activate()' '        public override VisualElement ContextMenuElement()' '    internal sealed class StopHandle'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$program = @'
using static Fixture;
using IAccessibleElement = Element;
namespace Adapters
{
    class ContextMenuButtonAdapter : Element {}
    class CheckBoxAdapter : Element {}
    class ToggleAdapter : Element
    {
        public bool IsSingleSelectDisclosure => false;
        public bool IsMultiSelectRowSelector => false;
    }
}
class Element
{
    public bool CanActivate => Mode != "disabled" && !(Mode == "popup-disabled" && !DropdownSessionManager.HasOpenSession);
    public string Role => "button";
    public string GetLabel() => "Continue";
    public string GetState() => null;
    public string GetAnnouncement() => "Continue";
    public void Activate()
    {
        Calls++;
        if (Mode == "before" || Mode == "other") throw new InvalidOperationException();
        if (Mode == "processing") Patches.ContinueStatePatch.IsProcessing = true;
        if (Mode == "message") MessageViewSurface.Opened = true;
        if (Mode == "flow") ContinueSurface.NativeActionChanged();
        if (Mode is "processing" or "message" or "flow" or "unknown" or "prior-message") throw new InvalidOperationException();
    }
}
static class Patches { public static class ContinueStatePatch { public static bool IsProcessing; } }
static class MessageViewSurface
{
    public static bool Opened;
    public static bool IsOpen() => Opened;
    public static void BeforeNativeContentAction(Element element) {}
}
static class MainThreadDispatcher { public static string Invoke(Func<string> f) => f(); }
static class ServerText
{
    public static bool IsDisabled(Element element) => !element.CanActivate;
    public static string Clean(string text) => text;
    public static string Failure(string text,Exception ex) => text;
}
static class DropdownSessionManager
{
    public static bool HasOpenSession;
    public static void CloseCurrentOnMainThread()
    {
        if (!HasOpenSession) return;
        HasOpenSession = false;
        if (Mode == "popup-processing") Patches.ContinueStatePatch.IsProcessing = true;
        if (Mode == "popup-dispatched") ContinueSurface.RecordRibbonPress(new(), new());
        if (Mode == "popup-changed") ContinueSurface.NativeActionChanged();
    }
}
static class HtmlRenderer { public static string ButtonDisplay(Element element) => "Continue"; }
static class Degrade { public static void Note(string text) {} }
static class ContinueSurface
{
    const string NotVisible = "not visible", RibbonChanged = "changed";
    static bool recorded;
    static long _actionRevision;
    public static void Reset() { recorded = false; _actionRevision = 0; }
    public static void NativeActionChanged() => _actionRevision++;
    public static bool WasRibbonActionDispatched(string context) => recorded && context == "ribbon";
    public static Element RibbonOwner(Element element) => Mode == "other" ? null : element;
    public static string RibbonContext(Element element, Element owner, string label) => "ribbon";
    public static bool IsCurrentRibbonAction(Element element, string context) =>
        context == "ribbon" && _actionRevision == 0 && Mode != "popup-covered";
    public static void RecordRibbonPress(Element element, Element owner)
    {
        if (owner == null) return;
        recorded = true;
        NativeActionChanged();
    }
    public struct Hit { public Element Element; }
    static Hit? FindInteractive(string context) => new Hit {Element = new()};
'@
$middle = @'
}
abstract class Base { public abstract string Activate(); }
class Fixture : Base
{
    public static int Calls;
    public static string Mode;
    readonly Element El = new();
    readonly string HistoryDirection = null, ActionOwner = null;
    bool ValidateActionOwner(out string error) { error = null; return true; }
    bool TryValidate(out string error) { error = null; return true; }
    string History(string dir,string owner) => "";
    string OpenStandaloneMenu(Fixture f) => "";
'@
$cases = @'
    static int Main()
    {
        int failures = 0;
        foreach (var shortcut in new[]{true,false})
        foreach (var mode in new[]{"normal","processing","message","flow","before","unknown","disabled","other","prior-message"})
        {
            if (shortcut && mode == "other") continue;
            Calls = 0;
            Mode = mode;
            Patches.ContinueStatePatch.IsProcessing = MessageViewSurface.Opened = false;
            if (mode == "prior-message") MessageViewSurface.Opened = true;
            ContinueSurface.Reset();
            string result;
            try { result = shortcut ? ContinueSurface.Press("ribbon") : new Fixture().Activate(); }
            catch (Exception e) { result = e.GetType().Name; }
            if (shortcut && mode != "disabled") ContinueSurface.Press("ribbon");
            bool confirmed = mode is "normal" or "processing" or "message" or "flow";
            bool pass = Calls == (mode == "disabled" ? 0 : 1) && (confirmed ? result == (shortcut ? "" : "Activated Continue")
                : mode == "other" ? result == "InvalidOperationException"
                : mode == "disabled" ? result.Contains("available") || result.Contains("disabled")
                : result.Contains("could not be confirmed"));
            Console.WriteLine($"shortcut={shortcut} mode={mode} calls={Calls} result={result} pass={pass}");
            if (!pass) failures++;
        }
        foreach (var context in new[]{"ribbon",null})
        foreach (var mode in new[]{"popup-normal","popup-changed","popup-covered","popup-processing","popup-dispatched","popup-disabled"})
        {
            Mode = mode;
            Calls = 0;
            Patches.ContinueStatePatch.IsProcessing = MessageViewSurface.Opened = false;
            ContinueSurface.Reset();
            DropdownSessionManager.HasOpenSession = true;
            var result = ContinueSurface.Press(context);
            bool ok = mode switch
            {
                "popup-normal" => Calls == 1 && result == "",
                "popup-processing" or "popup-dispatched" => Calls == 0 && result == "",
                "popup-disabled" => Calls == 0 && result.Contains("available"),
                _ => Calls == 0 && result == "changed"
            };
            Console.WriteLine($"context={context} mode={mode} calls={Calls} result={result} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$press,$middle,$action,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
