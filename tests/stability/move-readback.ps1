$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Tactics/PitchMoveEngine.cs')
$setPiece = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/Features/SetPieceInstructions.cs')
$work = Join-Path $root ('artifacts/move-readback-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$text, [string]$start, [string]$stop) {
    $begin = $text.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $text.IndexOf($stop, $begin)
    if ($end -lt 0) { throw "Cannot locate $stop" }
    $text.Substring($begin, $end - $begin)
}
$result = Extract $source '    internal readonly struct Result' '    private static readonly BindingFlags'
$move = Extract $source '    internal static Result TryMove(' '    private static BindableDragDropObject BuildDragObject('
$setResult = Extract $setPiece '    internal readonly struct MoveResult' '    private static readonly System.Reflection.BindingFlags'
$setMove = Extract $setPiece '    internal static MoveResult TryMove(' '    private static BindableDragDropObject BuildDragObject('
$slotCheck = Extract $setPiece '    internal static bool ContainsSlot(' '    private static List<VisualElement> CollectChips('
$setActivate = Extract $setPiece '    private const int ApplyStepMs' '    private static string HeaderText('
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Tactics/PitchMoveConfirmation.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using FM27Access.Plugin.Tactics;
using Environment = Clock;
static class Clock { public static long TickCount64 => Fixture.Time += 500; }
namespace UnityEngine { public record struct Vector2(float x, float y); }
class VisualElement
{
    public object panel = new();
    public IntPtr Pointer = (IntPtr)1;
    public (float x, float y, float width, float height) worldBound = (0, 0, 1, 1);
    public T Cast<T>() where T : class => (T)(object)this;
}
interface IDragDropObject { }
interface IDropTarget { }
class FMDropTarget : VisualElement, IDropTarget
{
    public bool CanDrop(object state) => Fixture.Mode != "invalid";
}
class FMDraggableObject : FMDropTarget, IDragDropObject { }
class DragAndDropSubsystem
{
    public bool IsDragging => false;
    public object State => null;
    public void CancelDrag() { }
    public void BeginDrag(VisualElement element, UnityEngine.Vector2 position, IDragDropObject payload)
    {
        if (Fixture.Mode == "preflight") throw new InvalidOperationException();
    }
    public void SetDragPosition(UnityEngine.Vector2 position) { }
    public void Drop(IDropTarget target)
    {
        Fixture.Drops++;
        if (Fixture.Mode is "applied" or "normal" or "read" or "read-after" or "persistent" or "disposed" or "lost") Fixture.Apply();
        if (Fixture.Mode is "delayed" or "read-late") Fixture.Pending = 2;
        if (Fixture.Mode == "unrelated") Fixture.OtherChanged = true;
        if (Fixture.Mode == "detached") Fixture.Pitch.panel = null;
        if (Fixture.Mode is not ("normal" or "read" or "read-late" or "persistent" or "disposed" or "lost")) throw new InvalidOperationException("Drop returned an error");
    }
}
static class GameSubsystems { public static T Get<T>() where T : new() => new(); }
static class ElementBridge { public static bool IsVisibleInHierarchy(VisualElement el) => el.panel != null; }
static class Log { public static void Error(string message) { } public static void Warn(string message) { } }
static class Degrade { public static void Note(string message) { } }
static class ScreenWalker { public static VisualElement FindDescendantNamed(VisualElement el, string name) => null; }
static class PitchGrid
{
    public static Dictionary<string,string> ReadOccupants(VisualElement pitch)
    {
        Fixture.Observe();
        return new(Fixture.Occupants);
    }
}
namespace FM27Access.Plugin.Server
{
    class PitchMoveSourceHandle
    {
        public VisualElement Pitch => Fixture.Pitch;
        public string Slot => "MC";
        public bool OwnsPitch() => Pitch.panel != null;
        public bool TryValidate(out string error) { error = null; return true; }
    }
    static class ServerHandles
    {
        public static string ValidateScreen(string screen) => null;
        public static PitchMoveSourceHandle ResolvePitchMoveSource(string id) => new();
    }
    static class ServerText
    {
        public static void LogBackground(string message) { }
        public static string Clean(string text) => text;
    }
    static class MainThreadDispatcher
    {
        public static T Invoke<T>(Func<T> work)
        {
            if (Fixture.Pending > 0 && --Fixture.Pending == 0) Fixture.Apply();
            return work();
        }
    }
    static class SetPieceInstructions
    {
        public sealed class Category
        {
            public VisualElement Frame = Fixture.Pitch;
            public VisualElement DropTarget = new FMDropTarget();
            public string Name = "Box Threats";
        }
        public static Category[] Categories(VisualElement el) => [new()];
        public static string SlotOf(VisualElement el) => el == Fixture.Original ? "MC" : "Other";
        private static List<VisualElement> CollectChips(VisualElement el) =>
            Fixture.Occupants["AMC"] == "Ana" ? [Fixture.Original] : [new VisualElement()];
        private static FMDraggableObject BuildDragObject(FMDraggableObject src) => src;
'@
$between = @'
    }
    class SetPieceMoveHandle
    {
        public VisualElement Chip = Fixture.Original, CategoryFrame = Fixture.Pitch;
        private static string HeaderText(SetPieceInstructions.Category cat)
        {
            Fixture.Observe();
            return Fixture.OtherChanged ? "Other" : Fixture.Occupants["MC"];
        }
'@
$pitch = @'
    }
}
namespace FM27Access.Plugin.Tactics
{
    static class PitchMoveEngine
    {
        private static VisualElement FindPitch() => Fixture.Pitch;
        private static VisualElement FindIndicator(VisualElement pitch, string slot) => new FMDraggableObject();
        private static VisualElement FindByTypeName(VisualElement element, string type) => element;
        private static FMDraggableObject BuildDragObject(VisualElement pitch, FMDraggableObject src) => src;
        private static string Clean(string raw) => raw;
'@
$checks = @'
    }
}
static class Fixture
{
    public static string Mode;
    public static bool OtherChanged;
    public static int Drops, Pending, Time, Reads;
    public static void Observe()
    {
        if (Drops == 0) return;
        Reads++;
        if (Mode == "disposed") throw new ObjectDisposedException("owner");
        if (Mode == "persistent" || (Reads == 1 && Mode is "read" or "read-late" or "read-after" or "lost"))
        {
            if (Mode == "lost") Pitch.panel = null;
            throw new InvalidOperationException("read interrupted");
        }
    }
    public static Dictionary<string,string> Occupants;
    public static VisualElement Pitch, Original;
    public static void Apply() => (Occupants["MC"], Occupants["AMC"]) = (Occupants["AMC"], Occupants["MC"]);
    static int Main()
    {
        int failed = 0;
        foreach (var surface in new[] { "pitch", "set-piece" })
        foreach (var mode in new[] { "normal", "applied", "delayed", "unknown", "unrelated", "detached", "invalid", "preflight", "read", "read-after", "read-late", "persistent", "disposed", "lost" })
        {
            Mode = mode;
            Drops = Pending = Time = Reads = 0;
            OtherChanged = false;
            Pitch = new();
            Original = new FMDraggableObject();
            Occupants = new() { ["MC"] = "Ana", ["AMC"] = "Bia" };
            string message = surface == "pitch"
                ? PitchMoveEngine.MoveAndSettle("MC", "AMC", "team", "source")
                : new SetPieceMoveHandle().Activate();
            bool applied = Occupants["AMC"] == "Ana";
            bool success = message.StartsWith("Moved ") || message.StartsWith("Swapped ");
            bool correct = success == (mode is "normal" or "applied" or "delayed" or "read" or "read-after" or "read-late")
                && applied == (success || mode is "persistent" or "disposed" or "lost")
                && (mode != "persistent" || Reads > 1 && Reads <= 4)
                && (mode != "disposed" || Reads == 1)
                && (mode != "lost" || Reads == 1)
                && (mode is not ("read" or "read-after" or "read-late") || Reads == 2)
                && Drops == (mode is "invalid" or "preflight" ? 0 : 1)
                && (mode is not ("unknown" or "unrelated" or "detached" or "persistent" or "disposed" or "lost") || message.Contains("did not confirm"));
            Console.WriteLine($"{surface} {mode} applied={applied} drops={Drops} reads={Reads} reply={message} pass={correct}");
            if (!correct) failed++;
        }
        foreach (var mode in new[] { "applied", "unknown", "invalid" })
        {
            Mode = mode;
            Drops = Pending = Time = 0;
            Pitch = new();
            Occupants = new() { ["MC"] = "Ana", ["AMC"] = "Bia" };
            var result = PitchMoveEngine.TryMove(Pitch, "MC", "AMC");
            bool pass = result.Ok == (mode == "applied") && Drops == (mode == "invalid" ? 0 : 1)
                && (mode != "unknown" || result.Message.Contains("did not confirm"));
            Console.WriteLine($"direct {mode} drops={Drops} reply={result.Message} pass={pass}");
            if (!pass) failed++;
        }
        return failed;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
$setActivate = $setActivate.Replace('public override string Activate()', 'public string Activate()')
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$setResult,$setMove,$slotCheck,$between,$setActivate,$pitch,$result,$move,$checks -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
