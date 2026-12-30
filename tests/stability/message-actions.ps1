$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/message-action-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract($file,$from,$to,$marker='') {
    $text = Get-Content -Raw (Join-Path $root "FM27Access.Plugin/Server/$file.cs")
    $start = $text.IndexOf($from,$text.IndexOf($marker))
    $end = $text.IndexOf($to,$start)
    if ($start -lt 0 -or $end -le $start) { throw 'Missing message handler' }
    $text.Substring($start,$end-$start)
}
$source = Extract MessageViewSurface '    internal static string OpenForRow(' '    internal static (string Title, string Key,'
$native = Extract MessageViewSurface '    private static (IntPtr Source,' '    /// <summary>'
$verify = Join-Path $root 'FM27Access.Plugin/Server/MessageVerificationKey.cs'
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
using FM27Access.Plugin.Server;

class VisualElement
{
    public string name = "PortalMessagesTool";
    public IntPtr Pointer = new(11);
    public T TryCast<T>() where T : class => null;
}
namespace SI.Bindable { class Panel : VisualElement {} }
static class FM27PanelCatalog { public static bool IsTitleBar(SI.Bindable.Panel panel) => panel.name == "TitleBar"; }
namespace UnityEngine { static class Time { public static int frameCount; } }
namespace Adapters
{
    class MessageButtonAdapter
    {
        public bool CanActivate => Mode != "readonly";
        public int? MessageId => Mode is "no-key" or "subject" ? null : 41;
        public string GetSubject() => Mode == "no-key" ? "" : "Subject";
        public void Activate()
        {
            Calls++;
            if (Mode is "before" or "readonly" or "disabled") throw new InvalidOperationException();
            if (Mode == "other") { Top = new VisualElement { name = "Other", Pointer = new IntPtr(12) }; return; }
            PaneId = Mode == "wrong" ? 42 : 41;
            if (Mode is "after" or "wrong" or "restore-after") throw new InvalidOperationException();
        }
    }
}
static class ServerText
{
    public static bool IsDisabled(Adapters.MessageButtonAdapter row) => Mode == "disabled";
}
static class TextFilters { public static string CleanForDisplay(string text) => text; }
static class MessageSearchReturn
{
    public class Origin {}
    public static Origin Capture(SI.Bindable.Panel top, int? messageId) => new Origin();
    public static void RestoreInboxSearch(Origin origin,int? messageId,long deadline,Func<bool> superseded) {}
}
static class ServerHandles
{
    public class StopHandle { public Adapters.MessageButtonAdapter El = new(); }
    public static string Run(string id,Func<object,string> action,string screen)
    {
        if (Mode == "stale") return "Screen changed.";
        try { return action(new StopHandle()); }
        catch { return "That action failed."; }
    }
}
static class MainThreadDispatcher
{
    public static T Invoke<T>(Func<T> action)
    {
        UnityEngine.Time.frameCount++;
        if (action.Method.Name.Contains("RestoreByRow"))
        {
            if (Mode == "superseded") Superseded = true;
            if (Mode == "covered") Top = new VisualElement { name = "Other", Pointer = new IntPtr(12) };
        }
        return action();
    }
}
static class ScreenWalker
{
    public static Adapters.MessageButtonAdapter FindMessageRowBySubject(VisualElement panel,string subject,int? id = null)
    {
        if (Mode == "lookup-superseded") Superseded = true;
        if (Mode == "replaced") Top = new VisualElement { Pointer = new IntPtr(12) };
        if (Mode == "missing") return null;
        return new Adapters.MessageButtonAdapter();
    }
}
static class Degrade { public static void Note(string text) {} }
static class GameHistory
{
    public static (int Index,string Shape)? TryRead() => (12, "Inbox");
}
static class ReplacedMessageHistory
{
    public static bool NoteOpened(string key, bool restoring) => false;
}
static class MessageViewHistory
{
    public static readonly History Current = new();
    public class History
    {
        public void Drop(int index) => Drops++;
        public void NoteOpened(int index,string shape,string key) => Opens++;
    }
}
static class MessageViewSurface
{
    const string PanelName = "PortalMessagesTool";
    const int OpenBudgetMs = 2500, OpenStepMs = 50, PaneGraceMs = 600;
    const string RestoreFailed = "Message unavailable.";
    static MessageSearchReturn.Origin _searchOrigin;
    static string _panelIdentity, _firstDelivery;
    static long _paneWaitUntil;
    public static bool _open;
    static VisualElement TopPanel() => Top;
    static string PanelIdentity(VisualElement panel) => panel.name;
    static VisualElement FindMessagesPanel() => Top.name == PanelName ? Top : Mode == "covered" ? new VisualElement() : null;
    static (VisualElement Root, VisualElement Title, int? Id, string Subject)? ReadPane(VisualElement panel)
    {
        Reads++;
        if (Mode == "read" && Reads == 1 || Mode == "restore-read" && Calls == 1 && !Interrupted)
        {
            Interrupted = true;
            throw new InvalidOperationException();
        }
        if (Mode == "missing" || PaneId == 0) return null;
        if (Mode == "native-read" && Reads == 2) throw new InvalidOperationException();
        var root = Mode == "new-pane" ? new VisualElement { Pointer = new IntPtr(99) } : panel;
        return (root,panel,PaneId < 0 ? null : PaneId,Mode == "new-subject" ? "New subject" : "Subject");
    }
    public static void Reset()
    {
        _open = false;
        _searchOrigin = null;
        _firstDelivery = null;
        _nativeSelection = null;
        _paneWaitUntil = 0;
        if (_nativeSelection != null || _paneWaitUntil != 0) throw new InvalidOperationException();
    }
'@
$cases = @'
}
static class Fixture
{
    public static string Mode;
    public static VisualElement Top;
    public static bool Superseded, Interrupted, Restore;
    public static int Reads, Calls, Opens, Drops, PaneId;
    static void Native(string name, int initial, int? expected, int next, bool open, bool changedSubject = false)
    {
        Top = new VisualElement();
        Mode = name;
        Reads = Opens = 0;
        PaneId = initial;
        MessageViewSurface.Reset();
        bool pass;
        try
        {
            MessageViewSurface.ExpectNativeSelection(expected);
            PaneId = next;
            if (changedSubject) Mode = "new-subject";
            if (name == "native-new-pane") Mode = "new-pane";
            if (name == "native-away") Top = new VisualElement { name = "Other", Pointer = new IntPtr(12) };
            MessageViewSurface.ObserveNativeSelection(Top);
            if (name == "native-read") MessageViewSurface.ObserveNativeSelection(Top);
            if (name == "native-away")
            {
                Top = new VisualElement();
                MessageViewSurface.ObserveNativeSelection(Top);
            }
            pass = MessageViewSurface.IsOpen() == open && Opens == (open ? 1 : 0);
            if (name == "native-provisional")
            {
                PaneId = 42;
                MessageViewSurface.ObserveNativeSelection(Top);
                pass &= MessageViewSurface.IsOpen() && Opens == 1;
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"native={name} error={ex.GetType().Name}");
            pass = false;
        }
        Console.WriteLine($"native={name} opens={Opens} pass={pass}");
        if (!pass) NativeFailures++;
    }
    static int NativeFailures;
    public static int Main()
    {
        int failures = 0;
        foreach (var scenario in new[] {
            ("normal", false, 1, true, 0), ("after", false, 1, true, 0), ("read", false, 1, true, 0),
            ("subject", false, 1, true, 0), ("other", false, 1, false, 0), ("before", false, 1, false, 0),
            ("wrong", false, 1, false, 0), ("no-key", false, 0, false, 0), ("stale", false, 0, false, 0),
            ("readonly", false, 0, false, 0), ("disabled", false, 0, false, 0),
            ("normal", true, 1, true, 0), ("restore-after", true, 1, true, 0), ("restore-read", true, 1, true, 0),
            ("superseded", true, 0, false, 0), ("lookup-superseded", true, 0, false, 0),
            ("covered", true, 0, false, 0), ("replaced", true, 0, false, 0),
            ("missing", true, 0, false, 1), ("disabled", true, 0, false, 1), ("readonly", true, 0, false, 1)
        })
        {
            var (mode,restore,expectedCalls,opened,drops) = scenario;
            Mode = mode;
            Restore = restore;
            Superseded = Interrupted = false;
            Top = new VisualElement();
            Reads = Calls = Opens = Drops = 0;
            PaneId = restore ? 0 : 40;
            MessageViewSurface.Reset();
            UnityEngine.Time.frameCount = 10;
            string result = restore
                ? MessageViewSurface.Restore(12,MessageVerificationKey.Create(41,"Subject"),Environment.TickCount64+950,() => Superseded)
                : MessageViewSurface.OpenForRow("row","Inbox");
            bool silent = opened || mode is "other" or "superseded" or "lookup-superseded" or "covered" or "replaced";
            bool pass = Calls == expectedCalls && MessageViewSurface._open == opened && Opens == (opened ? 1 : 0)
                && Drops == drops && (result == "") == silent;
            Console.WriteLine($"mode={mode} restore={restore} calls={Calls} reads={Reads} opens={Opens} drops={Drops} result={result} pass={pass}");
            if (!pass) failures++;
        }
        Native("native-provisional", -1, null, 41, false);
        Native("native-changed", -1, null, 42, true, true);
        Native("native-required", -1, 41, 41, true);
        Native("native-required-wrong", -1, 42, 41, false);
        Native("native-empty", 0, null, 41, true);
        Native("native-same", 41, null, 41, false);
        Native("native-next", 41, null, 42, true);
        Native("native-same-required", 41, 41, 41, true);
        Native("native-read", 41, null, 42, true);
        Native("native-new-pane", -1, null, 41, true);
        Native("native-away", 41, null, 42, false);
        Native("native-unbound", 41, null, -1, false);
        return failures + NativeFailures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$native,$source,$cases -join [Environment]::NewLine) -Encoding utf8
Copy-Item -LiteralPath $verify -Destination (Join-Path $work 'MessageVerificationKey.cs')
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
