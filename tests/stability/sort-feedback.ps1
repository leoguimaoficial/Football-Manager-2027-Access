$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/sort-feedback-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    internal sealed class HeaderHandle : Handle')
$end = $source.IndexOf('    // A paged table', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Cannot locate the header action.' }
$handle = $source.Substring($start, $end - $start)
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
using System.Collections.Concurrent;
using static ServerHandles;
class VisualElement
{
    public object panel = new();
    public bool visible = true;
}
static class ElementBridge
{
    public static bool IsVisible(VisualElement el) => el.visible;
}
static class Adapters
{
    public class PluginAdapterBase { public VisualElement BackingElement = new(); }
    public class ColumnHeaderAdapter : PluginAdapterBase
    {
        public string label = "Age", state = "sorted ascending";
        public int clicks, reads;
        public bool ClickHeader() { clicks++; return true; }
        public string GetLabel() => label;
        public string GetState() { reads++; return state; }
    }
}
static class InteractivePanels
{
    public static string token;
    public static string Current() => token;
}
static class ServerText
{
    public static string ScreenToken(string panels) => panels;
    public static string Clean(string label) => label;
    public static void LogBackground(string error) => throw new Exception(error);
}
static class SpeechPipeline
{
    public static List<string> spoken = new();
    public static void SpeakInterrupt(string text) => spoken.Add(text);
}
static class MainThreadDispatcher
{
    public static BlockingCollection<Action> queue = new();
    public static T Invoke<T>(Func<T> work)
    {
        var result = new TaskCompletionSource<T>();
        queue.Add(() => result.SetResult(work()));
        return result.Task.GetAwaiter().GetResult();
    }
    public static void Drain(int count)
    {
        for (int i = 0; i < count; i++)
        {
            if (!queue.TryTake(out var callback, 3000)) throw new TimeoutException("Missing sort callback.");
            callback();
        }
    }
}
static class ServerHandles
{
    internal static string ValidateScreen(string token)
        => ActionScreen.Matches(token, InteractivePanels.Current()) ? null : "Changed";
    internal abstract class Handle
    {
        public abstract bool TryValidate(out string error);
        public abstract VisualElement ContextMenuElement();
        public abstract string MenuOwnerLabel();
        public abstract string Activate();
    }
'@
$test = @'
    static int Main()
    {
        int failures = 0;
        foreach (var mode in new[] {"normal", "names", "detached", "hidden", "relabelled", "away", "twice", "unsorted"})
        {
            SpeechPipeline.spoken.Clear();
            InteractivePanels.token = "squad";
            var adapter = new Adapters.ColumnHeaderAdapter();
            var handle = new HeaderHandle { Header = adapter };
            string reply = handle.Activate();
            int count = 1;
            switch (mode)
            {
                case "names": InteractivePanels.token = "squad\u001fnames:1"; break;
                case "detached": adapter.BackingElement.panel = null; break;
                case "hidden": adapter.BackingElement.visible = false; break;
                case "relabelled": adapter.label = "Position"; break;
                case "away": InteractivePanels.token = "report"; break;
                case "twice":
                    new HeaderHandle { Header = adapter }.Activate();
                    adapter.state = "sorted descending";
                    count++;
                    break;
                case "unsorted": adapter.state = ""; break;
            }
            MainThreadDispatcher.Drain(count);
            string expected = mode switch {
                "normal" or "names" => "Age, sorted ascending",
                "twice" => "Age, sorted descending",
                "unsorted" => "Age, not sorted",
                _ => ""
            };
            string actual = string.Join("|", SpeechPipeline.spoken);
            bool pass = reply == "Activated Age" && expected == actual && adapter.clicks == count
                && adapter.reads == (expected == "" ? 0 : 1);
            Console.WriteLine($"{mode}: clicks={adapter.clicks} reads={adapter.reads} said={actual} pass={pass}");
            if (!pass) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$handle,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
