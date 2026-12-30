$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/popup-close-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null

# Exercise both actual close handlers and shared teardown in a disposable
# model. Stubs count only the calls that would hide a native popup.
function Extract([string]$text, [string]$start, [string]$stop) {
    $begin = $text.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $text.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $text.Substring($begin, $end - $begin)
}
$dropdown = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/DropdownSession.cs')
$search = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SearchDropdownSession.cs')
$regularClose = Extract $dropdown '    public static string Close(string owner = null)' '    public static string More('
$teardown = Extract $dropdown '    public static void CloseCurrentOnMainThread()' '    // --- Level reading'
$searchClose = Extract $search '    public static string Close(string owner = null)' '    private static bool WaitFor('
$searchActive = ($search -split '\r?\n' | Where-Object { $_.Contains('bool HasOpenSession =>') })
$active = ($dropdown -split '\r?\n' | Where-Object { $_.Contains('bool HasOpenSession =>') })
if (!$searchActive -or !$active) { throw 'Missing popup ownership checks.' }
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
static class MainThreadDispatcher
{
    public static T Invoke<T>(Func<T> action) => action();
}
static class Speech
{
    public static class Log
    {
        public static void Warn(string message) => throw new InvalidOperationException(message);
    }
}
static class ServerText
{
    public static string Failure(string message, Exception ex) => throw new InvalidOperationException(message, ex);
}
sealed class Adapter
{
    public int Hides;
    public void HideDropdown() => Hides++;
    public void HideEntireHierarchy() => Hides++;
}
static class SearchDropdownSession
{
    private static string _ownerId;
    private static string _screen;
    internal static bool Cleared => _screen == null;
    private static Adapter _adapter;
    private static List<string> _choices = new();
    internal static void Open(string id, Adapter adapter)
    {
        DropdownSessionManager.CloseCurrentOnMainThread();
        _ownerId = id;
        _adapter = adapter;
        _screen = "screen";
    }
'@
$manager = @'
}
static class DropdownSessionManager
{
    internal static readonly object SessionGate = new();
    private sealed record Level(Adapter Adapter);
    private static List<Level> _levels;
    private static string _ownerScreen, _ownerId, _ownerContext;
    private static Func<string> _conditionGuard;
    internal static bool Cleared => _ownerScreen == null && _ownerContext == null && _conditionGuard == null;
    private static string ReportException(Exception ex) => throw ex;
    internal static void Open(string id, Adapter adapter)
    {
        CloseCurrentOnMainThread();
        _ownerId = id;
        _ownerScreen = "screen";
        _ownerContext = "context";
        _conditionGuard = () => null;
        _levels = new() { new(adapter) };
    }
'@
$tests = @'
}
static class Program
{
    private static void Check(string name, Adapter adapter, int expected)
    {
        Console.WriteLine($"{name} hides={adapter.Hides} expected={expected}");
        if (adapter.Hides != expected) throw new InvalidOperationException(name);
    }
    public static void Main()
    {
        foreach (var id in new[] { "city", "region" })
        {
            var old = new Adapter();
            var current = new Adapter();
            DropdownSessionManager.Open("region", old);
            if (!DropdownSessionManager.HasOpenSession) throw new InvalidOperationException("Missing menu");
            SearchDropdownSession.Open(id, current);
            if (!DropdownSessionManager.HasOpenSession) throw new InvalidOperationException("Missing search");
            Check("opening search closes regular menu", old, 1);
            DropdownSessionManager.Close("region");
            Check("old regular close after search " + id, current, 0);
            SearchDropdownSession.Close(id);
            Check("owner closes search", current, 1);
            if (DropdownSessionManager.HasOpenSession) throw new InvalidOperationException("Stale search");
            if (!SearchDropdownSession.Cleared) throw new InvalidOperationException("Search screen not cleared");
            SearchDropdownSession.Close(id);
            Check("repeat close is harmless", current, 1);
        }
        var regular = new Adapter();
        DropdownSessionManager.Open("role", regular);
        SearchDropdownSession.Close("city");
        DropdownSessionManager.Close("region");
        Check("unrelated closes leave role available", regular, 0);
        DropdownSessionManager.Close("role");
        Check("owner closes role", regular, 1);
        if (DropdownSessionManager.HasOpenSession) throw new InvalidOperationException("Stale menu");
        if (!DropdownSessionManager.Cleared) throw new InvalidOperationException("Owner context not cleared");
        var legacy = new Adapter();
        SearchDropdownSession.Open("city", legacy);
        DropdownSessionManager.Close();
        Check("idless close retains shared teardown", legacy, 1);
        Console.WriteLine("PASS: cross-type, reused-id, current-owner and idless closes");
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $searchActive, $searchClose, $manager, $active, $regularClose, $teardown, $tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
