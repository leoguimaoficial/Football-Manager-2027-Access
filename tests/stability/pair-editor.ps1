$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/Features/TeamInstructions.cs')
$work = Join-Path $root ('artifacts/pair-editor-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    private static string Set(string id, int optIndex, string expectedScreen)')
$end = $source.IndexOf('    // Resolves a handle with a short retry:', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Cannot locate instruction editor operations.' }
$operations = $source.Substring($start, $end - $start)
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
using static TeamInstructions;
class VisualElement
{
    public int Pointer;
    public string name;
    public bool failRead;
    string caption;
    public string text
    {
        get
        {
            if (!failRead) return caption;
            failRead = false;
            throw new InvalidOperationException("Summary not ready");
        }
        set => caption = value;
    }
    public string Type = "Container";
    public bool visible = true;
    public bool enabledInHierarchy = true;
    public Action click;
    public Tree hierarchy = new();
    public T TryCast<T>() where T:class => this as T;
    public T Cast<T>() where T:class => (T)(object)this;
    public TypeView GetIl2CppType() => new(Type);
    public record TypeView(string Name);
    public class Tree : List<VisualElement> { public int childCount => Count; }
}
class TextElement : VisualElement
{
    public TextElement(string value) { Type = "SIText"; text = value; }
}
namespace SI.Bindable
{
    class SIButton : VisualElement
    {
        public SIButton(Action action) { Type = "SIButton"; click = action; }
        public void SimulateButtonClick() => click();
    }
    class Panel : VisualElement
    {
        public int Identifier = 2;
        public BindingRoot m_bindingRoot = new();
        public Panel(int pointer) { Pointer = pointer; name = "GenericDynamicCard"; }
    }
    class BindingRoot : VisualElement
    {
        public KeyData Key = new();
        public class KeyData { public int m_key = 1; }
    }
}
static class InteractivePanels
{
    public record Entry(VisualElement Panel);
    public static Entry[] Current() => [new(TeamInstructions.card)];
}
static class ElementBridge
{
    public static bool IsVisible(VisualElement el) => el.visible;
    public static bool IsVisibleInHierarchy(VisualElement el) => el.visible;
}
static class MainThreadDispatcher
{
    public static T Invoke<T>(Func<T> work) => work();
}
static class ServerText
{
    public static string Clean(string text) => text;
    public static void LogBackground(string message) { }
}
static class ServerHandles { public static string ValidateScreen(string token) => TeamInstructions.mode == "screen" ? "Screen changed" : null; }
static class DropdownSessionManager
{
    public static object SessionGate = new();
    public static void CloseCurrentOnMainThread() { }
}
static class ContextMenuGuard { public static bool OpenInFlight; }
static class ContextMenuSurface
{
    public static bool SuppressCompanionView;
    public static bool HasEntries(object menu) => true;
    public static bool InvokeSingleFlaggedEntry(object menu, int bit) => true;
    public static bool InvokeEntryByName(object menu, string name)
    {
        if (TeamInstructions.mode == "missing") return false;
        TeamInstructions.clicks++;
        if (TeamInstructions.mode == "before") throw new InvalidOperationException("before commit");
        if (TeamInstructions.mode is not ("unconfirmed" or "late")) TeamInstructions.live = name;
        if (TeamInstructions.mode == "callback") throw new InvalidOperationException("after commit");
        if (TeamInstructions.mode == "screen-change") TeamInstructions.mode = "screen";
        return true;
    }
    public static void Close()
    {
        if (TeamInstructions.mode == "close") throw new InvalidOperationException("after commit");
    }
}
static class Adapters
{
    public static class ContextMenuOpener { public static object PendingMenu() => new(); }
}
static class NavigationSpeechMute
{
    public static int depth;
    public static void Push() => depth++;
    public static void Pop() => depth--;
}
static class Degrade { public static void Note(string message) { } }
static class TeamInstructions
{
    public static SI.Bindable.Panel card;
    const int SearchDepthCap = 100, VerifyBudgetMs = 1, MenuFillBudgetMs = 1;
    class Option { public string Name; public string Context; }
    class TeamInstructionHandle
    {
        public string Instruction = "Supporting runs", NativeContext = "Current";
        public int? NativeId = 1;
        public bool Remote = !quick;
        public bool TryValidate(out string error) { error = null; return true; }
        public List<Option> Options = [new() { Name = "Left", Context = "Overlap Left" }, new() { Name = "Right" }];
    }
    static readonly Dictionary<int,List<Option>> _byNativeId = new() { [1] = [new() { Name = "Left" }, new() { Name = "Right" }] };
    static readonly Dictionary<string,List<Option>> _catalog = new();
    static void Catalog() { }
    static TeamInstructionHandle ResolveWithRetry(string id, out string error) { error = null; return new(); }
    static string PairSuffix(List<Option> options) => options == _byNativeId[1] ? "Underlap" : "Overlap";
    static VisualElement FindCell(string name, string context) => new SI.Bindable.SIButton(() => {});
    static VisualElement FindByName(VisualElement root, string name, int depth) => root.hierarchy.FirstOrDefault(el => el.name == name);
    static int checks, closed;
    public static int clicks;
    public static string mode, live;
    static bool quick;
    static int readAttempts;
    static string ReadLiveValue(string instruction, string context)
    {
        if (clicks > 0 && (mode == "unreadable" || mode == "interrupted-read" && ++readAttempts == 1))
            throw new InvalidOperationException("Value read interrupted");
        return live;
    }
    static bool WaitFor(Func<bool> test, int timeout)
    {
        bool result = test();
        if (!result && (mode == "interrupted-read" || mode == "paired-read")) result = test();
        if (quick && !result && mode == "late" && clicks == 1)
        {
            live = "Right";
            result = test();
        }
        if (++checks == 2 && mode == "read") card = Build(2, "Right");
        if (checks == 3 && mode == "replace") card = Build(2, "Left");
        if (checks == 3 && mode == "rebind") card.m_bindingRoot.Key.m_key++;
        return result;
    }
'@
$test = @'
    static SI.Bindable.Panel Build(int pointer, string value)
    {
        var panel = new SI.Bindable.Panel(pointer);
        var primary = new TextElement("Underlap - Left");
        var summary = new TextElement("Overlap - " + value);
        var button = new SI.Bindable.SIButton(() => {
            clicks++;
            if (mode == "paired-before") throw new InvalidOperationException("before commit");
            summary.text = "Overlap - Right";
            if (mode == "paired-read") summary.failRead = true;
            if (mode == "paired-ambiguous") panel.hierarchy.Add(new TextElement("Overlap - Left"));
            if (mode == "paired-hidden") panel.hierarchy.Add(new TextElement("Overlap - Left") { visible = false });
            if (mode == "paired-conflict") panel.hierarchy.Add(new TextElement("Overlap - Left"));
            if (mode == "paired-side-effect") primary.text = "Underlap - Right";
            if (mode is "paired-callback" or "paired-side-effect") throw new InvalidOperationException("after commit");
            if (mode == "after") card = Build(2, "Right");
        });
        button.hierarchy.Add(new TextElement(mode == "paired-conflict" ? "Left" : "Right"));
        button.enabledInHierarchy = mode != "disabled";
        var frame = new VisualElement { name = "close-button" };
        frame.hierarchy.Add(new SI.Bindable.SIButton(() => { closed++; panel.visible = false; }));
        panel.hierarchy.AddRange([primary, summary, new TextElement("Overlap"),
            button, new TextElement("Underlap"), frame]);
        return panel;
    }
    static int Main()
    {
        int failed = 0;
        foreach (var test in new[] {"normal", "read", "replace", "rebind", "after", "unchanged", "disabled",
            "paired-callback", "paired-before", "paired-side-effect", "paired-read", "paired-ambiguous", "paired-hidden", "paired-conflict"})
        {
            mode = test;
            closed = clicks = checks = 0;
            card = Build(1, test == "paired-conflict" ? "Right" : "Left");
            bool read = test is "read" or "unchanged";
            string result = read ? RemoteState("instruction") : RemoteSet("instruction", test == "paired-conflict" ? 0 : 1, "screen");
            bool success = test is "normal" or "paired-callback" or "paired-read" or "paired-hidden" ? result == "ok" : test == "unchanged" ? result == "idx:0"
                : result != "ok" && !result.StartsWith("idx:");
            if (test == "paired-side-effect") success = result.Contains("paired setting changed");
            if (test == "paired-before") success = result.StartsWith("Could not confirm");
            bool expectedClick = test is "normal" or "after" || test.StartsWith("paired-");
            bool expectClose = test is "normal" or "unchanged" or "disabled" || test.StartsWith("paired-");
            bool pass = success && clicks == (expectedClick ? 1 : 0) && closed == (expectClose ? 1 : 0)
                && NavigationSpeechMute.depth == 0 && !ContextMenuSurface.SuppressCompanionView && !ContextMenuGuard.OpenInFlight;
            Console.WriteLine($"{test}: {result} clicks={clicks} closed={closed} pass={pass}");
            if (!pass) failed++;
        }
        quick = true;
        foreach (var test in new[] {"quick", "callback", "close", "missing", "unconfirmed", "screen-change", "before", "late", "interrupted-read", "unreadable"})
        {
            mode = test;
            live = "Left";
            clicks = checks = readAttempts = 0;
            var result = Set("instruction", 1, "screen");
            bool pass = (result == "ok") == (test is "quick" or "callback" or "close" or "late" or "interrupted-read")
                && clicks == (test == "missing" ? 0 : 1)
                && (test != "unreadable" || result.StartsWith("Could not confirm"))
                && !ContextMenuSurface.SuppressCompanionView && !ContextMenuGuard.OpenInFlight;
            Console.WriteLine($"{test}: {result} clicks={clicks} pass={pass}");
            if (!pass) failed++;
        }
        return failed;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$operations,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
