$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/LiveValues.cs')
$stream = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/stale-source-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$begin = $source.IndexOf('    internal static Dictionary<string, string> Snapshot(')
$branch = $stream.IndexOf('                    if (!sent && staleDrops > 0)')
$stop = $stream.IndexOf('                    // Follow these late native changes', $branch)
if ($begin -lt 0 -or $branch -lt 0 -or $stop -le $branch) { throw 'Missing production methods' }
$methods = $source.Substring($begin)
$notify = $stream.Substring($branch, $stop - $branch)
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
        public string Label = "Old";
        public string Role => "text";
        public bool CanActivate => false;
        public bool HasContextMenu => false;
        public string GetLabel() => Broken ? throw new InvalidOperationException("Read failed") : Label;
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
    static void Test(string name, bool detached, bool broken, string label, bool refreshExpected)
    {
        _sources.Clear();
        _sources["a"] = new Adapters.PluginAdapterBase { Detached = detached, Broken = broken, Label = label };
        _sources["b"] = new Adapters.PluginAdapterBase { Label = "Other" };
        _pendingSubjectHeals["a"] = 1;
        _contractValueSources.Add(_sources["a"]);
        var lastSnapshot = new Dictionary<string,string> { ["a"] = "Old", ["b"] = "Other" };
        var snapshot = Snapshot(Array.Empty<InteractivePanels.PanelView>());
        int staleDrops = TakeStaleDrops();
        bool sent = false;
        object stream = null;
        var changed = ValueDiff.Changed(lastSnapshot, snapshot);
'@
$end = @'
        bool passed = sent == refreshExpected && changed.Count == 0 && snapshot.Count == 1
            && snapshot["b"] == "Other" && _sources.Count == 1 && TakeStaleDrops() == 0
            && _pendingSubjectHeals.Count == 0 && _contractValueSources.Count == 0;
        Console.WriteLine($"{name} passed={passed} stale={staleDrops} refresh={sent} diff={changed.Count}");
        if (!passed) failures++;
    }
    static int Main()
    {
        Test("marker", true, false, "marker", true);
        Test("detached-failure", true, true, "Old", true);
        Test("attached-failure", false, true, "Old", false);
        return failures;
    }
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$notify,$end,$methods -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
