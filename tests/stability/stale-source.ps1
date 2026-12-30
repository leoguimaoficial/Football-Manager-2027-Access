$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/LiveValues.cs')
$stream = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/stale-source-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    private static readonly HashSet<string> _retryReads')
$revision = $stream.IndexOf('                bool staleSources = fullTick')
$branch = $stream.IndexOf('                    if (!sent && staleSources)')
$stop = $stream.IndexOf('                    // Follow these late native changes', $branch)
if ($begin -lt 0 -or $revision -lt 0 -or $branch -lt 0 -or $stop -le $branch) { throw 'Missing production methods' }
$methods = $source.Substring($begin)
$notify = $stream.Substring($revision, $stream.IndexOf('                bool sent = false;', $revision) - $revision) + $stream.Substring($branch, $stop - $branch)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/IAccessibleElement.cs" />
    <Compile Include="../../FM27Access.Navigation/LiveSnapshot.cs" />
    <Compile Include="../../FM27Access.Navigation/ValueDiff.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using FM27Access.Speech;
static class InteractivePanels { internal sealed class PanelView { } }
static class PlayerNameRequests
{
    internal sealed class PanelRead : IDisposable
    {
        internal PanelRead(IReadOnlyList<InteractivePanels.PanelView> panels) { }
        public void Dispose() { }
    }
}
static class ServerText { public static string SafeRole(IAccessibleElement element) => element.Role; }
static class ServerHandles { public static bool AnswerChanged(string key, IAccessibleElement element) => false; }
static class Degrade { public const string Unreadable = "unreadable"; }
static class EventLog { public static void Record(string name, string value) { } }
static class Adapters
{
    public class PluginAdapterBase : IAccessibleElement
    {
        public bool Detached, Broken;
        public int Interruptions, Reads;
        public string Label = "Old";
        public string Role => "text";
        public bool CanActivate => false;
        public bool HasContextMenu => false;
        public string GetLabel()
        {
            Reads++;
            if (Broken || Reads <= Interruptions) throw new InvalidOperationException("Read failed");
            return Label;
        }
        public string GetState() => "";
        public string GetAnnouncement() => GetLabel();
        public string GetPrimaryLabel() => GetLabel();
        public string GetDescription() => "";
        public void Activate() => throw new NotSupportedException();
        public bool IsVisible() => !Detached;
        public PluginAdapterBase BackingElement => this;
        public object panel => Detached ? null : this;
    }
    public sealed class ButtonAdapter : PluginAdapterBase { public const string UnlabeledIconButton = "marker"; }
    public sealed class MessageSubjectValue : PluginAdapterBase { }
    public static class SITextLink
    {
        public sealed class Part : PluginAdapterBase { public bool IsCurrent => true; }
        public sealed class PendingText : PluginAdapterBase { public bool IsReady => false; }
    }
}
static class LiveValues
{
    private static readonly Dictionary<string, IAccessibleElement> _sources = new();
    private static readonly HashSet<IAccessibleElement> _contractValueSources = new();
    private static string ReadValue(IAccessibleElement source) => source.GetLabel();
    private static void WriteSse(object stream, string message) { }
    private static int failures;
    static bool ReadClient(ref long seenStaleRevision, Dictionary<string,string> snapshot, bool fullTick, bool sent, bool failed = false)
    {
        var lastSnapshot = new Dictionary<string,string> { ["a"] = "Old", ["b"] = "Other" };
        long sampledStaleRevision = StaleRevision;
        if (failed) snapshot = lastSnapshot;
        bool alreadySent = sent;
        object stream = null;
'@
$end = @'
        return sent && !alreadySent;
    }
    static void Test(string name, bool detached, bool broken, string label, bool refreshExpected)
    {
        _sources.Clear();
        _sources["a"] = new Adapters.PluginAdapterBase { Detached = detached, Broken = broken, Label = label };
        _sources["b"] = new Adapters.PluginAdapterBase { Label = "Other" };
        _pendingSubjectHeals["a"] = 1;
        _contractValueSources.Add(_sources["a"]);
        var lastSnapshot = new Dictionary<string,string> { ["a"] = "Old", ["b"] = "Other" };
        long first = StaleRevision, second = StaleRevision, covered = StaleRevision;
        var snapshot = Snapshot(Array.Empty<InteractivePanels.PanelView>());
        bool partial = ReadClient(ref first, snapshot, false, false);
        bool failed = ReadClient(ref first, snapshot, true, false, true);
        bool a = ReadClient(ref first, snapshot, true, false);
        bool b = ReadClient(ref second, Snapshot(Array.Empty<InteractivePanels.PanelView>()), true, false);
        bool duplicate = ReadClient(ref covered, snapshot, true, true) || ReadClient(ref covered, snapshot, true, false);
        bool repeat = ReadClient(ref first, snapshot, true, false) || ReadClient(ref second, snapshot, true, false);
        var changed = ValueDiff.Changed(lastSnapshot, snapshot);
        bool passed = !partial && !failed && a == refreshExpected && b == refreshExpected && !repeat && !duplicate
            && changed.Count == 0 && snapshot.Count == 1
            && snapshot["b"] == "Other" && _sources.Count == 1
            && _pendingSubjectHeals.Count == 0 && _contractValueSources.Count == 0;
        Console.WriteLine($"{name} passed={passed} partial={partial} first={a} second={b} repeat={repeat} diff={changed.Count}");
        if (!passed) failures++;
    }
    static void RecoverAttached()
    {
        _sources.Clear();
        var element = new Adapters.PluginAdapterBase { Interruptions = 1, Label = "Fresh" };
        _sources["a"] = element;
        _sources["b"] = new Adapters.PluginAdapterBase { Label = "Other" };
        long before = StaleRevision;
        var initial = Snapshot(Array.Empty<InteractivePanels.PanelView>());
        var restored = Snapshot(Array.Empty<InteractivePanels.PanelView>());
        var changed = ValueDiff.Changed(initial, restored);
        bool ok = element.Reads == 2 && initial.Count == 1 && initial["b"] == "Other"
            && restored.GetValueOrDefault("a") == "Fresh" && changed.GetValueOrDefault("a") == "Fresh"
            && _sources.Count == 2 && StaleRevision == before;
        Console.WriteLine($"attached rebind passed={ok} reads={element.Reads} changed={changed.Count}");
        if (!ok) failures++;
    }

    static void CheckRetryLimit()
    {
        _sources.Clear();
        var element = new Adapters.PluginAdapterBase { Broken = true };
        _sources["a"] = element;
        long before = StaleRevision;
        for (int i = 0; i < 100; i++) Snapshot(Array.Empty<InteractivePanels.PanelView>());
        bool limited = element.Reads == 2 && _sources.Count == 0 && before == StaleRevision;
        Console.WriteLine($"persistent passed={limited} reads={element.Reads}");
        if (!limited) failures++;

        element = new Adapters.PluginAdapterBase { Interruptions = 1, Label = "Changed" };
        _sources["a"] = element;
        Snapshot(Array.Empty<InteractivePanels.PanelView>());
        element.Detached = element.Broken = true;
        Snapshot(Array.Empty<InteractivePanels.PanelView>());
        bool dropped = element.Reads == 2 && _sources.Count == 0 && StaleRevision == before + 1;
        Console.WriteLine($"detached after failure passed={dropped} reads={element.Reads}");
        if (!dropped) failures++;

        element = new Adapters.PluginAdapterBase { Interruptions = 1, Label = "First" };
        _sources["a"] = element;
        Snapshot(Array.Empty<InteractivePanels.PanelView>());
        Snapshot(Array.Empty<InteractivePanels.PanelView>());
        element.Interruptions = 3;
        Snapshot(Array.Empty<InteractivePanels.PanelView>());
        element.Label = "Later";
        var last = Snapshot(Array.Empty<InteractivePanels.PanelView>());
        bool repeated = element.Reads == 4 && last.GetValueOrDefault("a") == "Later";
        Console.WriteLine($"new failure after recovery passed={repeated} reads={element.Reads}");
        if (!repeated) failures++;
    }

    static void ManyClients()
    {
        var random = new Random(3591);
        var seen = Enumerable.Repeat(StaleRevision, 32).ToArray();
        int refreshed = 0, covered = 0;
        for (int i = 0; i < 100; i++)
        {
            _sources["a"] = new Adapters.PluginAdapterBase { Detached = true, Label = "marker" };
            var snapshot = Snapshot(Array.Empty<InteractivePanels.PanelView>());
            foreach (var id in Enumerable.Range(0, seen.Length).OrderBy(_ => random.Next()))
            {
                bool sent = random.Next(4) == 0;
                if (ReadClient(ref seen[id], snapshot, false, false) ||
                    ReadClient(ref seen[id], snapshot, true, false, true)) failures++;
                if (ReadClient(ref seen[id], snapshot, true, sent)) refreshed++;
                else if (sent) covered++;
                if (ReadClient(ref seen[id], snapshot, true, false) || seen[id] != StaleRevision) failures++;
            }
        }
        Console.WriteLine($"seed=3591 clients={seen.Length} drops=100 refreshed={refreshed} covered={covered} errors={failures}");
        if (refreshed + covered != 3200) failures++;
    }
    static int Main()
    {
        Test("marker", true, false, "marker", true);
        Test("detached-failure", true, true, "Old", true);
        Test("attached-failure", false, true, "Old", false);
        RecoverAttached();
        CheckRetryLimit();
        ManyClients();
        return failures;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$notify,$end,$methods -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
