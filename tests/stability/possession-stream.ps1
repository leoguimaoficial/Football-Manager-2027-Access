$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/possession-stream-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$start, [string]$stop) {
    $begin = $source.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $source.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $source.Substring($begin, $end - $begin)
}
$streamSource = $source
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/TouchSampler.cs')
$tickBody = Extract '    private static void TickBody(' '    private static void Scan('
$shutdown = Extract '    internal static void Shutdown()' "`n}"
$source = $streamSource
$fields = Extract '    private static readonly PossessionArbiter SharedPossession' '    // Each stream must consume'
$update = Extract '                PossessionHolder holderNow;' '                var (touchHolder, touchRestarter, touchFresh)'
$replay = Extract '                // Replay start/end markers:' '                // Ball stereo pan:'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/PossessionArbiter.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/TurnoverClaim.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/TouchPossession.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/NativeValueRevision.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/LastTouchTracker.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
namespace SI.Match.Anim { enum MatchID { None, First, Second } }
static class MainThreadDispatcher { public static bool Ready => true; }
static class TouchSampler
{
    internal static bool Available = true;
    internal static SI.Match.Anim.MatchID Id = SI.Match.Anim.MatchID.First;
    internal static int Mode;
    private sealed class View
    {
        public SI.Match.Anim.MatchID CurrentMatchID => Id;
        public int CurrentMatchPlaybackMode => Mode;
        public int CurrentTimeSlice => 16;
        public float CurrentTime => 4;
    }
    private static View _ctrl = new(), _match = new();
    private static object _matches, _players;
    private static int _histLen, _windowResets;
    private static float _lastScannedT = float.NaN, _replayScannedT, _lastTouchT, _replayTouchT;
    private static bool _replayPass, _wasFastForward;
    private static SI.Match.Anim.MatchID _activeMatch = SI.Match.Anim.MatchID.None;
    private static string _lastDegradeReason;
    private const float MaxCatchupSeconds = 2, BackfillSeconds = 1, ScanStep = 0.25f;
    private const int MaxStepsPerFrame = 20;
    private static bool TryResolve()
    {
        if (!Available) return false;
        _ctrl ??= new();
        _match ??= new();
        return true;
    }
    internal static void Tick(long now) => TickBody(now);
    internal static bool Idle => _matches == null && _players == null && _histLen == 0 && _lastDegradeReason == null;
    private static void RecordPlayers(float now) { }
    private static void Scan(SI.Match.Anim.MatchID id, ref float cursor, ref float touch, float time, long now) { }
'@
$afterSampler = @'
}
static class MatchBallLocation
{
    public static PossessionHolder Confirmed;
    public static void NoteConfirmedHolder(PossessionHolder holder, long now) => Confirmed = holder;
}
static class EventLog { public static void Record(string name, string value) { } }
static class Program
{
    private static int failures;
    private static void Check(string label, bool valid)
    {
        Console.WriteLine($"{label} pass={valid}");
        if (!valid) failures++;
    }
    private static void WriteSse(object stream, string data) { }
'@
$sample = @'
    private static void Sample(long audioReadAt, long now, CueControl cueControl, CueControl oppControl,
        int index, bool changed = false, bool restarted = false)
    {
        var possession = SharedPossession;
        const long TurnoverDwellMs = 250;
        var turnover = (Ok: index >= 0, LastEventIndex: index, InReplay: false, Occurred: changed, ForRef: false);
        var restart = (Ok: restarted, Occurred: restarted, InReplay: false, ForRef: true);
'@
$middle = @'
    }
    private static bool Replay(ref bool? lastInReplay, int audioSlice, bool inReplay, long audioReadAt)
    {
        object stream = null;
        bool sent = false;
'@
$cases = @'
        return sent;
    }
    private static void TestInterleavedSamples()
    {
        // A reader can lose the race between releasing the shared arbiter
        // and entering the touch lock even after its sample was accepted.
        TouchPossession.ObserveStream(10, 2000, PossessionHolder.Reference, null, CueControl.InControl, CueControl.HardLoss);
        TouchPossession.ObserveStream(12, 2200, PossessionHolder.Opposition, null, CueControl.HardLoss, CueControl.InControl);
        TouchPossession.ObserveStream(11, 2100, PossessionHolder.Reference, true, CueControl.InControl, CueControl.HardLoss);
        TouchPossession.ResetAfterGoal(11);
        Check("delayed touch batch and goal cannot overwrite newer play",
            TouchPossession.Snapshot(2200).Holder == PossessionHolder.Opposition);
        TouchPossession.ResetAfterGoal(12);
        Check("current goal clears touch claim", TouchPossession.Snapshot(2200).Holder == PossessionHolder.None);
        var random = new Random(3620);
        int wrong = 0;
        for (int i = 0; i < 10000; i++)
        {
            int latest = 20 + i * 3;
            Sample(latest, 2500 + i, CueControl.InControl, CueControl.HardLoss, 30 + i);
            for (int n = 0; n < 2; n++)
            {
                int prior = latest - 1 - random.Next(2);
                Sample(prior, 2300 + i, CueControl.None, CueControl.None, -1, restarted:true);
            }
            if (SharedPossession.Holder != PossessionHolder.Reference || TurnoverHighWater() != 30 + i) wrong++;
        }
        Check("seed 3620, 10000 observations and 20000 late gaps", wrong == 0);
    }
    private static void TestPassBoundaries()
    {
        const CueControl none = CueControl.None;
        const PossessionHolder own = PossessionHolder.Reference, opp = PossessionHolder.Opposition;
        TouchPossession.Heartbeat(10000);
        long current = NativeValueRevision.Next();
        TouchPossession.ObserveStream(current, 10000, own, null, none, none);
        long pending = NativeValueRevision.Next();
        TouchPossession.Reset("playback gap");
        TouchPossession.ObserveStream(pending, 10001, opp, true, none, none);
        Check("late read after gap", TouchPossession.Snapshot(10001).Holder == PossessionHolder.None
            && TouchPossession.Snapshot(10001).Restarter == PossessionHolder.None);
        TouchPossession.ObserveStream(NativeValueRevision.Next(), 10002, own, null, none, none);
        Check("new observation after gap", TouchPossession.Snapshot(10002).Holder == own);

        pending = NativeValueRevision.Next();
        TouchPossession.SetReplayPass(true);
        TouchPossession.ObserveStream(pending, 10003, opp, null, none, none);
        Check("live read cannot enter replay", TouchPossession.Snapshot(10003).Holder == PossessionHolder.None);
        var replay = NativeValueRevision.Next();
        TouchPossession.ObserveStream(replay, 10004, opp, null, none, none);
        Check("current replay receives its own read", TouchPossession.Snapshot(10004).Holder == opp);
        pending = NativeValueRevision.Next();
        TouchPossession.SetReplayPass(true, fresh: true);
        TouchPossession.ObserveStream(pending, 10005, opp, null, none, none);
        Check("old angle cannot populate fresh replay", TouchPossession.Snapshot(10005).Holder == PossessionHolder.None);
        TouchPossession.ObserveStream(NativeValueRevision.Next(), 10006, opp, null, none, none);
        pending = NativeValueRevision.Next();
        TouchPossession.SetReplayPass(false);
        TouchPossession.ObserveStream(pending, 10007, opp, null, none, none);
        Check("replay cannot replace live claim", TouchPossession.Snapshot(10007).Holder == own);
        TouchPossession.ResetAfterGoal(pending);
        Check("late replay goal cannot clear live claim", TouchPossession.Snapshot(10008).Holder == own);
        pending = NativeValueRevision.Next();
        TouchPossession.SetReplayPass(false);
        TouchPossession.ObserveStream(pending, 10009, opp, null, none, none);
        Check("same pass still accepts current read", TouchPossession.Snapshot(10009).Holder == opp);
    }

    private static void TestMatchDisappearance()
    {
        foreach (string transition in new[] { "exit", "no-id", "shutdown", "new-id" })
        {
            TouchSampler.Id = SI.Match.Anim.MatchID.First;
            TouchSampler.Mode = 1;
            TouchSampler.Available = true;
            TouchSampler.Tick(20000);
            TouchPossession.ObserveStream(NativeValueRevision.Next(), 20001, PossessionHolder.Opposition, null, CueControl.None, CueControl.None);
            long late = NativeValueRevision.Next();
            if (transition == "exit") TouchSampler.Available = false;
            if (transition == "no-id") TouchSampler.Id = SI.Match.Anim.MatchID.None;
            if (transition == "new-id") TouchSampler.Id = SI.Match.Anim.MatchID.Second;
            if (transition == "shutdown") TouchSampler.Shutdown();
            else TouchSampler.Tick(20002);
            if (transition == "shutdown" || transition == "exit") Check(transition + " releases handles", TouchSampler.Idle);
            TouchPossession.ObserveStream(late, 20003, PossessionHolder.Opposition, null, CueControl.None, CueControl.None);
            Check(transition + " retires old evidence", TouchPossession.Snapshot(20003).Holder == PossessionHolder.None);
            TouchSampler.Available = true;
            TouchSampler.Id = SI.Match.Anim.MatchID.Second;
            TouchSampler.Mode = 3;
            TouchSampler.Tick(20004);
            TouchPossession.ObserveStream(NativeValueRevision.Next(), 20005, PossessionHolder.Reference, null, CueControl.None, CueControl.None);
            TouchSampler.Mode = 1;
            TouchSampler.Tick(20006);
            TouchSampler.Mode = 3;
            TouchSampler.Tick(20007);
            Check(transition + " keeps new live claim", TouchPossession.Snapshot(20007).Holder == PossessionHolder.Reference);
            TouchSampler.Shutdown();
        }
    }

    private static int Main()
    {
        const CueControl none = CueControl.None, own = CueControl.InControl, loss = CueControl.HardLoss;
        TouchPossession.Heartbeat(1000);
        Sample(1, 1000, own, loss, 10);
        Sample(2, 1125, loss, own, 11, changed:true);
        Check("confirmed opposition", SharedPossession.Holder == PossessionHolder.Opposition && TurnoverHighWater() == 11);
        Sample(0, 1250, none, none, -1);
        Check("failed dispatch preserves claim and high-water", SharedPossession.Holder == PossessionHolder.Opposition &&
            TurnoverHighWater() == 11 && MatchBallLocation.Confirmed == PossessionHolder.Opposition);
        Sample(3, 1375, loss, own, 12);
        Sample(1, 1000, none, none, -1);
        Check("late gap cannot clear newer claim", SharedPossession.Holder == PossessionHolder.Opposition && TurnoverHighWater() == 12);
        Sample(4, 1500, loss, own, 13);
        Sample(3, 1375, own, loss, 12, restarted:true);
        Check("late restart cannot replace current owner", TouchPossession.Snapshot(1500).Holder == PossessionHolder.Opposition);
        Sample(5, 1625, none, none, -1);
        Check("real break clears claim", SharedPossession.Holder == PossessionHolder.None && TurnoverHighWater() == -1);
        Sample(6, 1750, own, loss, 1);
        Check("new period baselines", SharedPossession.Holder == PossessionHolder.Reference && TurnoverHighWater() == 1);
        bool? last = null;
        Check("first live sample silent", !Replay(ref last, 1, false, 1));
        Check("missing sample silent", !Replay(ref last, -1, false, 0));
        Check("replay start after timeout", Replay(ref last, 2, true, 3));
        Check("unreadable replay sample silent", !Replay(ref last, -1, false, 0));
        Check("replay end after timeout", Replay(ref last, 3, false, 4));
        Check("no repeat edge", !Replay(ref last, 4, false, 5));
        Check("dead period clears replay state", !Replay(ref last, -1, false, 6) && last == null);
        TestInterleavedSamples();
        TestPassBoundaries();
        TestMatchDisappearance();
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$tickBody,$shutdown,$afterSampler,$fields,$sample,$update,$middle,$replay,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
