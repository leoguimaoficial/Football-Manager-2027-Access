$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/deferred-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$source = Get-Content (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs') -Raw
function Read-Section([string]$from, [string]$to) {
    $start = $source.IndexOf($from, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Cannot find $from" }
    $end = $source.IndexOf($to, $start, [StringComparison]::Ordinal)
    if ($end -lt 0) { throw "Cannot find $to" }
    $source.Substring($start, $end - $start)
}
$run = Read-Section '    internal static string Run(string id' '    // --- Navigation (main thread)'
$handle = Read-Section '    internal abstract class Handle' '        // Most handles act in a single main-thread call.'
$program = @'
static class MainThreadDispatcher
{
    static readonly object Gate = new();
    public static T Invoke<T>(Func<T> callback) { lock (Gate) return callback(); }
}
static class InteractivePanels
{
    public static string Token = "A";
    public static string Current() => Token;
}
static class ServerText
{
    public static string ScreenToken(string screen) => screen;
    public static string Failure(string message, Exception ex) => throw new Exception(message, ex);
}
static class ActionScreen
{
    public static bool Matches(string expected, string actual) => expected == actual;
}
static class ContinueSurface
{
    public static bool IsRibbonContext(string value) => false;
    public static bool WasRibbonActionDispatched(string value) => false;
    public static bool IsCurrentRibbonAction(object el, string value) => false;
    public static string RibbonChanged => "Changed";
}
static class NativeDestinationTab { public static void RememberHistorySelection() { } }
static class DropdownSessionManager { public static void CloseCurrentOnMainThread() { } }
static class ServerHandles
{
    static readonly Dictionary<string,Handle> _handles = new();
    // Run
    // Handle
        public virtual bool DispatchesAcrossFrames => false;
    }
    sealed class StopHandle : Handle
    {
        public object El => null;
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    sealed class ConditionRowHandle : Handle
    {
        public string ClientContext => "condition";
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    sealed class TestHandle : Handle
    {
        public readonly object Source = new();
        public override bool DispatchesAcrossFrames => true;
        public override bool TryValidate(out string error) => ValidateActionOwner(out error);
    }
    static int failures;
    static void Check(string label, bool valid)
    {
        Console.WriteLine($"{label} pass={valid}");
        if (!valid) failures++;
    }
    public static int Main()
    {
        var original = new TestHandle();
        _handles["row"] = original;
        _handles["ordinary"] = new StopHandle();
        using var firstStarted = new ManualResetEventSlim();
        using var release = new ManualResetEventSlim();
        var calls = 0;
        var first = Task.Run(() => Run("row", handle =>
        {
            firstStarted.Set();
            if (!release.Wait(5000)) throw new TimeoutException("Second callback timed out");
            return MainThreadDispatcher.Invoke(() =>
            {
                if (!handle.TryValidate(out var error)) return error;
                calls++;
                return "Activated";
            });
        }, "A"));
        if (!firstStarted.Wait(5000)) throw new TimeoutException("First callback timed out");
        try
        {
            Check("second request", Run("row", h => "Read", null) == "Read");
            InteractivePanels.Token = "B";
        }
        finally { release.Set(); }
        Check("old request refused", first.GetAwaiter().GetResult().Contains("screen changed"));
        Check("no stale activation", calls == 0);
        Check("registered handle is neutral", original.ActionOwner == null);
        Check("new owner", Run("row", h => h.ActionOwner, "B") == "B");
        Check("neutral after use", original.ActionOwner == null);
        Check("same source", Run("row", h => ReferenceEquals(((TestHandle)h).Source, original.Source) ? "same" : "other", "B") == "same");
        Check("wrong owner", Run("row", h => "Activated", "A").Contains("screen changed"));
        Check("ordinary synchronous handle", Run("ordinary", h => ReferenceEquals(h, _handles["ordinary"])
            ? "ok" : "unexpected copy", "B") == "ok");
        int iterations = 0;
        var random = new Random(3175);
        for (; iterations < 10000; iterations++)
        {
            InteractivePanels.Token = iterations % 2 == 0 ? "A" : "B";
            var current = InteractivePanels.Token;
            var other = random.Next(2) == 0 ? null : current;
            var outcome = Run("row", firstHandle =>
            {
                var nested = Run("row", secondHandle => secondHandle.ActionOwner ?? "none", other);
                if (nested != (other ?? "none") || original.ActionOwner != null
                    || firstHandle.ActionOwner != current) return "owner overwritten";
                return "ok";
            }, current);
            if (outcome != "ok") break;
        }
        Check($"seed 3175 overlapping dispatches={iterations}", iterations == 10000);
        return failures;
    }
}
'@
$program = $program.Replace('// Run', $run).Replace('// Handle', $handle)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
