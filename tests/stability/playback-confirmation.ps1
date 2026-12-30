$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/playback-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/MatchPlayback.cs')
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$model = @'
using UnityEngine.UIElements;
using static Fixture;
namespace UnityEngine.UIElements
{
    class VisualElement
    {
        public string name, sprite;
        public bool enabledInHierarchy = true, Visible = true;
        public object panel = new();
        public ListOfChildren hierarchy = new();
        public class ListOfChildren : List<VisualElement> { public int childCount => Count; }
        public T TryCast<T>() where T : class => this as T;
        static int next;
        public IntPtr Pointer { get; } = new(++next);
    }
}
namespace SI.Bindable
{
    class SIButton : VisualElement
    {
        public void SimulateButtonClick()
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode.StartsWith("settings-"))
            {
                if (Mode != "settings-before" && Mode != "settings-prior")
                {
                    Card = new VisualElement { name = Mode == "settings-other" ? "OtherCard" : "MatchPreferencesCard" };
                    if (Mode == "settings-hidden") Card.Visible = false;
                    if (Mode == "settings-detached") Card.panel = null;
                }
                throw new InvalidOperationException("interrupted");
            }
            if (hierarchy.Count > 0)
                hierarchy[0].sprite = hierarchy[0].sprite == "pause" ? "play" : "pause";
            if (Mode == "replace")
            {
                var replacement = new SIButton { name = name, hierarchy = hierarchy };
                Root.hierarchy[0] = replacement;
            }
            if (Mode == "detach") panel = null;
            if (Mode == "hide") Visible = false;
            if (Mode is "after" or "replace" or "detach" or "hide" or "unknown-after")
                throw new InvalidOperationException("after");
        }
    }
}
namespace FM27Access.Navigation
{
    static class NavigationManager
    {
        public static (object Panel,string Title)[] GetAllOpenPanels() =>
            Card == null ? [(Root,"overlay")] : [(Root,"overlay"),(Card,"card")];
        public static string GetPanelName(object panel) => (panel as VisualElement)?.name;
    }
}
namespace FM27Access.Speech
{
    static class Degrade
    {
        public const string Unavailable = "unavailable";
        public static void Note(string message) {}
    }
}
namespace FM27Access.Plugin.Server
{
    static class Adapters
    {
        public static class SpriteHelper { public static string ReadSpriteName(VisualElement el) => el.sprite; }
    }
    static class MainThreadDispatcher { public static T Invoke<T>(Func<T> action) => action(); }
    static class ElementBridge
    {
        public static bool IsVisible(VisualElement el) => el.Visible;
        public static bool IsVisibleInHierarchy(VisualElement el) => el.Visible && el.panel != null;
    }
}
class Fixture
{
    public static VisualElement Root;
    public static VisualElement Card;
    public static int Clicks;
    public static string Mode;
    static void Build(string mode, string sprite, bool settings)
    {
        Mode = mode;
        Clicks = 0;
        Card = mode == "settings-prior" ? new VisualElement { name = "MatchPreferencesCard" } : null;
        Root = new();
        if (mode == "missing") return;
        VisualElement button = mode == "wrong-type" ? new VisualElement() : new SI.Bindable.SIButton();
        button.name = "playpause";
        button.enabledInHierarchy = mode != "disabled";
        if (mode == "detached") button.panel = null;
        if (mode == "hidden") button.Visible = false;
        if (settings)
        {
            Root.hierarchy.Add(new() { name = "MatchPlaybackControls", hierarchy = {
                new() { name = "settings", hierarchy = {button} }
            }});
        }
        else
        {
            button.hierarchy.Add(new() { sprite = mode.StartsWith("unknown") ? "playpause" : sprite });
            Root.hierarchy.Add(button);
        }
    }
    static int Main()
    {
        int failures = 0;
        foreach (var sprite in new[]{"play","pause"})
        foreach (var mode in new[]{"normal","after","before","unknown","unknown-after","disabled","hidden","detached","missing","wrong-type","replace","detach","hide"})
        {
            Build(mode, sprite, false);
            var result = FM27Access.Plugin.Server.MatchPlayback.Toggle();
            bool allowed = mode is not ("disabled" or "hidden" or "detached" or "missing" or "wrong-type");
            bool ok = Clicks == (allowed ? 1 : 0) && (mode switch
            {
                "normal" or "after" => result == (sprite == "pause" ? "pausing" : "resuming"),
                "unknown" => result == "play pause pressed",
                "before" or "unknown-after" or "replace" or "detach" or "hide" => result.Contains("could not be confirmed"),
                _ => result.Contains("unavailable")
            });
            Console.WriteLine($"toggle={mode} sprite={sprite} clicks={Clicks} reply={result} pass={ok}");
            if (!ok) failures++;
        }
        foreach (var mode in new[]{"normal","disabled","hidden","detached","missing","wrong-type"})
        {
            Build(mode, "play", true);
            var result = FM27Access.Plugin.Server.MatchPlayback.OpenSettings();
            bool ok = mode == "normal" ? Clicks == 1 && result == "" : Clicks == 0 && result.Contains("unavailable");
            Console.WriteLine($"settings={mode} clicks={Clicks} reply={result} pass={ok}");
            if (!ok) failures++;
        }
        foreach (var mode in new[]{"settings-after","settings-before","settings-other","settings-hidden","settings-detached","settings-prior"})
        {
            Build(mode, "play", true);
            var result = FM27Access.Plugin.Server.MatchPlayback.OpenSettings();
            bool ok = Clicks == 1 && (mode == "settings-after" ? result == "" : result.Contains("could not be confirmed"));
            Console.WriteLine($"settings={mode} clicks={Clicks} reply={result} pass={ok}");
            if (!ok) failures++;
        }
        foreach (var mode in new[]{"normal","disabled","unknown","after"})
        {
            Build(mode, "pause", false);
            bool threw = false;
            try { FM27Access.Plugin.Server.MatchPlayback.PauseIfPlaying(); }
            catch (Exception) { threw = true; }
            int paused = Clicks;
            try { FM27Access.Plugin.Server.MatchPlayback.ResumeIfPaused(); }
            catch (Exception) { threw = true; }
            bool ok = !threw && (mode is "normal" or "after" ? paused == 1 && Clicks == 2 : Clicks == 0);
            Console.WriteLine($"sound={mode} pause={paused} total={Clicks} threw={threw} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $model -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'MatchPlayback.cs') -Value $source -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
