$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/DropdownSession.cs')
$server = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/player-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$text, [string]$start, [string]$stop) {
    $begin = $text.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $text.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $text.Substring($begin, $end - $begin)
}
$check = Extract $server '    internal static string ValidateScreen(string expected)' '    // --- Navigation'
$open = Extract $source '    public static string OpenPanel(' '            if (!WaitForPopupWithReshow())'
$ordinary = Extract $source '    public static string Open(string id,' '            if (!WaitForPopupWithReshow())'
$close = Extract $source '    internal static string CloseForOpenOnMainThread(' '    public static string Open(string id,'
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/ActionScreen.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
static class InteractivePanels
{
    public static string Current() => Screen;
    public static string Screen;
}
static class ServerText
{
    public static string ScreenToken(string screen) => screen;
}
static class MainThreadDispatcher
{
    public static string Destination;
    public static T Invoke<T>(Func<T> fn) => Run(fn);
    private static T Run<T>(Func<T> fn)
    {
        InteractivePanels.Screen = Destination;
        return fn();
    }
}
sealed class Adapter
{
    public static bool Disabled;
    public Adapter BackingElement => this;
    public IntPtr Pointer => new(1);
    public bool IsDisabled() => Disabled;
    public void ShowPopup() => Fixture.Opened++;
}
sealed class Level
{
    public Adapter Adapter;
    public object PlayerChange;
}
static class MatchPlayerChange { public static object ForPicker(Adapter adapter) => null; }
static class ServerHandles
{
    public static bool DispatchesAcrossFrames(string id) => false;
    public static Func<string> CaptureDropdownValidation(string id, IntPtr pointer) => null;
    public static Adapter ResolveDropdownHandle(string id, out string error, string context = null, bool scroll = true)
    {
        Fixture.Resolved++;
        error = null;
        return new Adapter();
    }
'@
$body = @'
}
static class Fixture
{
    private static object SessionGate = new();
    private static List<Level> _levels;
    private static string _ownerId, _ownerContext, _ownerScreen;
    private static Func<string> _conditionGuard;
    internal static int Closed, Opened, Resolved;
    static int failures;
    const int FrameMs = 1, RealizeBudgetMs = 20;
    static bool HasOpenSession => _levels != null;
    static string CloseDestination;
    private static void CloseCurrentOnMainThread()
    {
        Closed++;
        _levels = null;
        if (CloseDestination != null) InteractivePanels.Screen = CloseDestination;
    }
'@
$finish = @'
            return "opened";
        }
        catch (Exception error) { throw new InvalidOperationException(error.Message, error); }
    }

    public static void Main()
    {
        const string origin = "squad#binding:42";
        foreach (var (expected, visible, allowed) in new[] {
            (origin, origin, true), (origin, origin + "\u001fnames:2", true),
            (origin + "\u001fnames:1", origin + "\u001fnames:2", true),
            (origin, "squad#binding:43", false), (origin, origin + "\u001fmenu:actions", false),
            (origin, "?", false), (origin, null, false), (null, origin, true)
        })
        {
            Closed = Opened = Resolved = 0;
            _levels = new List<Level> { new Level { Adapter = new Adapter() } };
            _ownerId = "existing";
            _ownerScreen = "existing-screen";
            _conditionGuard = () => "existing";
            _ownerContext = "existing-context";
            var previous = _levels;
            InteractivePanels.Screen = origin;
            MainThreadDispatcher.Destination = visible;
            var text = OpenPanel("card", expected);
            int count = allowed ? 1 : 0;
            if (Closed != count || Opened != count || Resolved != count) throw new Exception("Mutation before validation");
            if (allowed && (text != "opened" || _ownerId != "card" || _ownerScreen != visible || _levels == previous))
                throw new Exception("Incorrect adoption");
            if (!allowed && (text != "The screen changed before the action could run." || _levels != previous
                || _ownerId != "existing" || _ownerScreen != "existing-screen" || _ownerContext != "existing-context"
                || _conditionGuard?.Invoke() != "existing")) throw new Exception("Old session changed");
        }
        foreach (bool card in new[]{false,true})
        foreach (var destination in new[]{origin, origin + "\u001fnames:2", "squad#binding:43", origin + "\u001fmenu:actions"})
        {
            Closed = Opened = Resolved = 0;
            MainThreadDispatcher.Destination = origin;
            CloseDestination = destination;
            _levels = new() { new Level { Adapter = new Adapter() } };
            string text = card ? OpenPanel("card", origin) : Open("picker", origin);
            bool allowed = ActionScreen.Matches(origin, destination);
            bool ok = Closed == 1 && Resolved == (allowed ? 1 : 0) && Opened == Resolved
                && (allowed ? text == "opened" : text.Contains("screen changed"));
            Console.WriteLine($"card={card} owner={destination} opens={Opened} pass={ok}");
            if (!ok) failures++;
        }
        CloseDestination = null;
        Adapter.Disabled = true;
        Closed = Opened = Resolved = 0;
        MainThreadDispatcher.Destination = origin;
        var unavailable = OpenPanel("card", origin);
        if (unavailable != "This control is not available right now." || Opened != 0 || Resolved != 1)
            throw new Exception("Disabled card opened");
        Console.WriteLine("Eight screen cases, disabled card and eight popup closure cases.");
        if (failures > 0) throw new InvalidOperationException("A popup opened on the wrong screen.");
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
$ordinary = $ordinary + "            return `"opened`";`n        }`n        catch (Exception ex) { throw new InvalidOperationException(ex.Message, ex); }`n    }"
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $check, $body, $close, $ordinary, $open, $finish -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
