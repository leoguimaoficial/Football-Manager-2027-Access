$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/DropdownSession.cs')
$work = Join-Path $root ('artifacts/player-readback-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$start, [string]$stop) {
    $begin = $source.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $source.IndexOf($stop, $begin)
    if ($end -lt 0) { throw "Cannot locate $stop" }
    $source.Substring($begin, $end - $begin)
}
$select = Extract '    public static string Select(' '    /// <summary>'
$wait = Extract '    private static bool WaitFor(Func<bool>' '    // Dev probe:'
$close = Extract '    public static void CloseCurrentOnMainThread()' '    // --- Level reading'
$failure = Extract '    private static string FailAndClose(' '    private static string Diagnose('
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/MatchPlayerChange.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Adapters;
using FM27Access.Plugin.Server;
namespace UnityEngine.UIElements
{
    public class VisualElement
    {
        public string name, Player;
        public object panel = new();
        public Parent hierarchy = new();
        public class Parent { public VisualElement parent; }
    }
}
namespace FM27Access.Plugin.Adapters
{
    class DropdownAdapter
    {
        public VisualElement BackingElement = new() { name = "dropdown-base-no-background" };
        public string PlayerChoiceIdentity(int index, string label, out bool command)
        {
            command = false;
            return "Bia";
        }
        public bool ConfirmSelection(int index, List<string> choices, out ulong key)
        {
            key = Fixture.Mode is "value" or "ordinary-value" or "bound-applied" or "bound-stale" or "bound-same" ? 1UL : 0UL;
            if (Fixture.Mode == "refused") return false;
            Dispatch();
            return true;
        }
        public void ConfirmLeafSelection(int index) => Dispatch();
        static void Dispatch()
        {
            Fixture.Calls++;
            if (Fixture.Mode == "detached") Fixture.Slot.panel = null;
            if (Fixture.Mode is "normal" or "legacy-info" or "late-error" or "value" or "hide" or "read" or "unreadable" or "cleanup" or "dispatch")
                Fixture.Slot.Player = "Bia";
            if (Fixture.Mode == "delayed-error") Fixture.Pending = 2;
            if (Fixture.Mode is "late-error" or "delayed-error" or "unknown-error" or "ordinary-error" or "bound-applied" or "bound-stale" or "bound-same")
                throw new InvalidOperationException("Native callback error");
        }
        public void HideEntireHierarchy()
        {
            Fixture.Hides++;
            if (Fixture.Mode == "hide") throw new InvalidOperationException("Close failed");
        }
        public (int,string) ReadValueBinding(ulong key) => Fixture.Mode is "bound-applied" or "bound-same"
            ? (0, "Replacement") : (-1, null);
    }
}
namespace FM27Access.Speech
{
    static class Degrade { public static void Note(string message) { } }
    static class Log { public static void Warn(string message) { } public static void Info(string message) { } public static void Error(string message) { } }
}
namespace FM27Access.Plugin.Server
{
    static class ElementBridge
    {
        public static bool IsInPanel(VisualElement e, string name) => true;
        public static bool IsVisibleInHierarchy(VisualElement e) => e.panel != null;
    }
    static class BindingRecords
    {
        public static VisualElement NodeOf(VisualElement el) => el;
        public static VisualElement FindNode(VisualElement el, string field, int depth)
        {
            if (el.name != "BindingRoot_SquadOverviewPlayerBlock" || depth != 0) return el;
            var actual = Fixture.Mode == "legacy-info" ? "playerinfo" : "playerInfo";
            return field == actual && Fixture.Mode != "missing-info" ? el : null;
        }
        public static string ValueOf(VisualElement el)
        {
            if (Fixture.Calls > 0 && (Fixture.Mode == "unreadable" || Fixture.Mode == "read" && ++Fixture.Reads == 1))
                throw new InvalidOperationException("Binding unavailable");
            return el.Player;
        }
        public static string PersonOf(string person) => person;
        public static string ReferenceIdentity(string person) => person;
    }
    static class ScreenWalker { public static VisualElement FindDescendantNamed(VisualElement e, string name) => e; }
    static class MatchSquadReadout { public static VisualElement FindRowRoot(VisualElement e) => Fixture.Slot; }
    static class FM27PanelCatalog { public static VisualElement GetForegroundPanel() => Fixture.Mode == "modal" ? new() {name="GenericModalDialog"} : null; }
    static class SearchDropdownSession { public static void CloseOnMainThread() { } }
    static class DropdownHtml { public static string StripRichText(string label) => label; }
    static class DropdownReadback
    {
        public static bool Confirm(Func<(int,string)> read, int index, string label, out string caption)
        {
            var value = read();
            caption = value.Item2;
            return value.Item1 == index && caption == label;
        }
    }
    static class MainThreadDispatcher
    {
        public static T Invoke<T>(Func<T> work, string caller = null)
        {
            if (Fixture.Pending > 0 && --Fixture.Pending == 0) Fixture.Slot.Player = "Bia";
            if (Fixture.Mode == "dispatch" && caller?.StartsWith("matchPlayerReadback") == true)
                throw new TimeoutException("Confirmation unavailable");
            if (Fixture.Mode == "cleanup" && Fixture.Calls > 0 && caller == null && ++Fixture.Cleanup == 1)
                throw new TimeoutException("Cleanup did not run");
            return work();
        }
    }
    static class Environment { public static long TickCount64 => Fixture.Clock += 1000; }
    static class Fixture
    {
        static object SessionGate = new();
        static List<Level> _levels;
        public static string _ownerId, _ownerContext, _ownerScreen;
        static Func<string> _conditionGuard;
        static int FrameMs = 1, VisibleTimeoutMs = 2500, SelectionSettleMs = 1;
        static string ValidateOwner(string owner) => null;
        static string PrepareRequestedChoice(string path, int index) => null;
        static string ChoiceAvailabilityError(Level level, int index) => null;
        static Level ResolveAndPop(string path, out string error) { error = null; return _levels[^1]; }
        static string Diagnose(Exception e) => e.Message;
        static string FailFromException(Exception e) => FailAndClose("Something went wrong with the dropdown. Refresh the screen.");
        sealed class Level
        {
            public DropdownAdapter Adapter = new();
            public MatchPlayerChange PlayerChange;
            public List<string> Choices = ["Replacement"];
            public bool[] HasChildren = [false], Checked = null;
            public bool ScrollMode = false;
            public int SelectedIndex = Fixture.Mode == "bound-same" ? 0 : 1;
        }
        public static string Mode;
        public static int Calls, Pending, Hides, Clock, Reads, Cleanup;
        public static VisualElement Slot;
'@
$cases = @'
        static int Main()
        {
            int failed = 0;
            foreach (bool quick in new[] { false, true })
            foreach (var mode in new[] { "normal", "late-error", "delayed-error", "hide", "value", "unknown-error", "modal", "detached", "timeout", "stale", "read", "unreadable", "cleanup", "dispatch", "legacy-info", "missing-info" })
            {
                if (!quick && mode is "legacy-info" or "missing-info") continue;
                Mode = mode;
                Calls = Pending = Hides = Clock = Reads = Cleanup = 0;
                Slot = new() { name = quick ? "BindingRoot_SquadOverviewPlayerBlock" : "parent-anchor", Player = "Ana" };
                var leaf = new Level();
                leaf.Adapter.BackingElement.hierarchy.parent = Slot;
                leaf.PlayerChange = quick ? MatchPlayerChange.ForCard(leaf.Adapter) : MatchPlayerChange.ForPicker(leaf.Adapter);
                _levels = quick ? [new Level(), leaf] : [leaf];
                if (mode == "stale") Slot.Player = "Different";
                string reply = Select("", 0, "owner");
                bool expected = mode is "normal" or "late-error" or "delayed-error" or "hide" or "value" or "read" or "cleanup" or "legacy-info";
                bool refused = mode is "stale" or "missing-info";
                bool pass = Calls == (refused ? 0 : 1)
                    && Hides <= 1
                    && (refused || _levels == null)
                    && (expected ? reply == "Replacement selected" && Slot.Player == "Bia"
                        : refused ? reply.Contains("changed") : reply.Contains("could not be confirmed"));
                Console.WriteLine($"quick={quick} mode={mode} actual={Slot.Player} calls={Calls} hides={Hides} reply={reply} pass={pass}");
                if (!pass) failed++;
            }
            foreach (var mode in new[] { "ordinary-value", "ordinary-error", "refused", "bound-applied", "bound-stale", "bound-same" })
            {
                Mode = mode;
                Calls = Pending = Hides = Clock = 0;
                Slot = new() { Player = "Ana" };
                _levels = [new Level()];
                string reply = Select("", 0, "owner");
                bool pass = _levels == null && Calls == (mode == "refused" ? 0 : 1)
                    && reply.Contains(mode == "bound-applied" ? "Replacement selected" : mode == "refused" ? "Nothing was changed" :
                        mode == "ordinary-error" ? "Something went wrong" : "could not be confirmed");
                Console.WriteLine($"ordinary mode={mode} calls={Calls} reply={reply} pass={pass}");
                if (!pass) failed++;
            }
            return failed;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$select,$wait,$close,$failure,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
