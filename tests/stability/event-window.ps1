$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/event-window-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../../FM27Access.Navigation/FM27Access.Navigation.csproj" />
    <Compile Include="../../FM27Access.Plugin/Server/MatchEventWindow.cs" />
  </ItemGroup>
</Project>
'@
# Compile the actual stream readers and result types against a disposable
# commentary list. Event classification is deliberately a controlled input.
$reader = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/MatchBallLocation.cs')
$blocks = @('private static bool CanReadEventWindow', 'private static bool AttributeGoal',
    'private const int LatestRestartScanBack', 'public static bool TryLatestRestart')
foreach ($name in 'Goal','Restart','Defence','Shot','Turnover') {
    $blocks += "readonly struct ${name}Scan"
    $blocks += "public static ${name}Scan Scan${name}s"
}
$blocks = $blocks.Replace('ScanDefences','ScanDefence')
$methods = foreach ($block in $blocks) {
    $start = $reader.IndexOf($block, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Missing $block" }
    $start = $reader.LastIndexOf("`n", $start) + 1
    if ($block.EndsWith('AttributeGoal') -or $block.StartsWith('private const')) {
        $reader.Substring($start, $reader.IndexOf(';', $start) + 1 - $start)
        continue
    }
    $end = $reader.IndexOf("`n    }", $start, [StringComparison]::Ordinal)
    if ($end -lt 0) { throw "Incomplete $block" }
    $reader.Substring($start, $end + 6 - $start)
}
$program = @'
using System.Reflection;
using FM27Access.Navigation;
using FM27Access.Plugin.Server;
using FM.Match;
using Events = Il2CppSystem.Collections.Generic.List<FM.Match.MatchCommentaryEvent>;

namespace Il2CppSystem.Collections.Generic
{
    class List<T> : System.Collections.Generic.List<T> { }
}
namespace FM.Match
{
    record MatchCommentaryEvent(int CommentaryEventID, int TimeSlice);
    static class CommentaryEventDefinitionsExtensions
    {
        public static bool IsAnyTypeOfGoal(int id) => id == 1;
    }
}
namespace FM27Access.Plugin.Server
{
    static class EventLog { public static void Record(string category, string message) { } }
    class Playback
    {
        public Events m_commentaryEvents { get; } = new();
        public int m_currentLastEventIndex { get; set; }
        public int UserTeamId => 0;
        public bool Replay { get; set; }
    }
    static class MatchBallLocation
    {
        static PropertyInfo _commentaryEvents, _lastEventIndex, _userTeamId;
        static string _lastDegradeReason;
        static BindingFlags AllInstance = BindingFlags.Instance | BindingFlags.Public;
        public static Playback Current = new();
        static Playback CurrentMatch() => Current;
        static bool ReadInReplay(Type type, object match) => ((Playback)match).Replay;
        static void NoteDegradeOnce(string text) => throw new Exception(_lastDegradeReason ?? text);
        static bool AttributeToRef(MatchCommentaryEvent ev, int team, string kind) => true;
        static RestartKind ClassifyRestart(int id) => id == 2 ? RestartKind.Corner : RestartKind.None;
        static bool ClassifyPutInPlay(int id) => id == 3;
        static bool IsGoodDefence(int id) => id == 4;
        static bool IsShotAttempt(int id) => id == 5 || id == 6;
        static bool IsHeaderAttempt(int id) => id == 6;
        static bool IsTurnover(int id) => id == 7;

    // Scans
    }
}
static class Program
{
    static int failures;
    static void Check(string label, bool success)
    {
        Console.WriteLine($"{label} pass={success}");
        if (!success) failures++;
    }
    static int Main()
    {
        var match = MatchBallLocation.Current;
        match.m_currentLastEventIndex = 0;
        Check("empty baseline", !MatchBallLocation.ScanGoals(-1).Ok);
        match.m_commentaryEvents.Add(new(0,0));
        var baseline = MatchBallLocation.ScanGoals(-1);
        Check("initial baseline", baseline.Ok && baseline.LastEventIndex == 0 && !baseline.Crossed);
        match.m_currentLastEventIndex = 7;
        var gap = MatchBallLocation.ScanGoals(0);
        var restart = MatchBallLocation.ScanRestarts(0);
        var defence = MatchBallLocation.ScanDefence(0);
        var shot = MatchBallLocation.ScanShots(0);
        var turnover = MatchBallLocation.ScanTurnovers(0);
        Check("gap preserves goal window", !gap.Ok || gap.LastEventIndex == 0);
        Check("gap preserves restart window", !restart.Ok || restart.LastEventIndex == 0);
        Check("gap preserves defence window", !defence.Ok || defence.LastEventIndex == 0);
        Check("gap preserves shot window", !shot.Ok || shot.LastEventIndex == 0);
        Check("gap preserves turnover window", !turnover.Ok || turnover.LastEventIndex == 0);
        match.m_commentaryEvents.Add(new(1, 100));
        Check("partial tail does not publish a goal", !MatchBallLocation.ScanGoals(0).Ok);
        Check("partial tail cannot establish a baseline", !MatchBallLocation.ScanGoals(-1).Ok);
        match.m_commentaryEvents.Add(new(2, 200));
        Check("unread tail cannot name a restart", !MatchBallLocation.TryLatestRestart(out _, out _));
        match.m_currentLastEventIndex = 1;
        Check("future restart stays silent", !MatchBallLocation.TryLatestRestart(out _, out _));
        match.m_currentLastEventIndex = 2;
        Check("played restart", MatchBallLocation.TryLatestRestart(out var kind, out bool owner)
            && kind == RestartKind.Corner && owner);
        match.m_currentLastEventIndex = 7;
        match.m_commentaryEvents.RemoveAt(2);
        for (int i = 2; i <= 7; i++) match.m_commentaryEvents.Add(new(i, i * 100));
        var final = MatchBallLocation.ScanGoals(gap.Ok ? gap.LastEventIndex : 0);
        Check("late goal", final.Crossed && final.LastEventIndex == 7);
        restart = MatchBallLocation.ScanRestarts(restart.Ok ? restart.LastEventIndex : 0);
        Check("late restart", restart.Occurred && restart.PutOccurred);
        Check("late defence", MatchBallLocation.ScanDefence(defence.Ok ? defence.LastEventIndex : 0).Occurred);
        shot = MatchBallLocation.ScanShots(shot.Ok ? shot.LastEventIndex : 0);
        Check("late attempts", shot.KickOccurred && shot.HeaderOccurred);
        Check("late turnover", MatchBallLocation.ScanTurnovers(turnover.Ok ? turnover.LastEventIndex : 0).Occurred);
        Check("no duplicate", !MatchBallLocation.ScanGoals(final.LastEventIndex).Crossed);
        match.m_currentLastEventIndex = 0;
        Check("temporary live rewind", !MatchBallLocation.ScanGoals(7).Ok);
        match.Replay = true;
        Check("replay opens", MatchBallLocation.ScanGoals(7).Ok);
        Check("large old bookmark does not wrap", !MatchBallLocation.ScanGoals(int.MaxValue).Crossed);
        match.m_currentLastEventIndex = 1;
        Check("replay goal", MatchBallLocation.ScanGoals(0).Crossed);
        match.Replay = false;
        Check("simulation frontier stays silent", !MatchBallLocation.ScanShots(0).KickOccurred);

        // Sample both pass directions, including a partial or empty list.
        var random = new Random(3154);
        int tested = 0;
        for (; tested < 10000; tested++)
        {
            int count = random.Next(0, 32);
            int last = random.Next(-1, 36);
            int after = random.Next(-1, 36);
            match.Replay = random.Next(2) == 1;
            match.m_currentLastEventIndex = last;
            match.m_commentaryEvents.Clear();
            for (int i = 0; i < count; i++) match.m_commentaryEvents.Add(new(i % 8, i));
            bool readable = last >= 0 && last < count && (match.Replay || after <= last);
            var played = readable && after >= 0 && last > after
                ? match.m_commentaryEvents.Skip(after + 1).Take(last - after).Select(e => e.CommentaryEventID).ToHashSet()
                : new HashSet<int>();
            var goal = MatchBallLocation.ScanGoals(after);
            restart = MatchBallLocation.ScanRestarts(after);
            defence = MatchBallLocation.ScanDefence(after);
            shot = MatchBallLocation.ScanShots(after);
            turnover = MatchBallLocation.ScanTurnovers(after);
            bool hasRestart = MatchBallLocation.TryLatestRestart(out var latest, out var forRef);
            bool expectedRestart = last >= 0 && last < count && match.m_commentaryEvents
                .Take(last + 1).Any(ev => ev.CommentaryEventID == 2);
            if (goal.Ok != readable || restart.Ok != readable || defence.Ok != readable
                || hasRestart != expectedRestart || (hasRestart && (latest != RestartKind.Corner || !forRef))
                || shot.Ok != readable || turnover.Ok != readable
                || goal.Crossed != played.Contains(1) || restart.Occurred != played.Contains(2)
                || restart.PutOccurred != played.Contains(3) || defence.Occurred != played.Contains(4)
                || shot.KickOccurred != played.Contains(5) || shot.HeaderOccurred != played.Contains(6)
                || turnover.Occurred != played.Contains(7))
            {
                Console.WriteLine($"case={tested} count={count} last={last} after={after} replay={match.Replay}");
                break;
            }
        }
        Check($"seed 3154 windows={tested}", tested == 10000);
        return failures;
    }
}
'@
$program = $program.Replace('// Scans', ($methods -join "`n"))
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
