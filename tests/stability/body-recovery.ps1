$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$work = Join-Path $root ('artifacts/body-recovery-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    private static (string body, string header) BuildBody(')
$end = $source.IndexOf('    private static (string body, string header) Version(', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing body handlers' }
$body = $source.Substring($start, $end - $start)
$routeStart = $source.IndexOf('["/body"] = new Route')
$routeEnd = $source.IndexOf('["/version"]', $routeStart)
$pageStart = $source.IndexOf('    private static string UnavailablePage(')
if ($routeStart -lt 0 -or $routeEnd -lt 0 -or $pageStart -lt 0) { throw 'Missing loading and unavailable routes' }
$route = $source.Substring($routeStart, $routeEnd - $routeStart)
$pages = $source.Substring($pageStart, $source.IndexOf('    }', $pageStart) - $pageStart + 5)
$loadingStart = $source.IndexOf('    private static string LoadingPage()')
$loading = $source.Substring($loadingStart, $source.IndexOf('    }', $loadingStart) - $loadingStart + 5)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/ComposeBreaker.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/RuntimeSurface.cs" />
    <Compile Include="../../FM27Access.Navigation/SurfaceHealth.cs" />
    <Compile Include="../../FM27Access.Navigation/SurfaceStartupHtml.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/Route.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using FM27Access.Plugin.Server;
namespace FM27Access.Speech
{
    static class BuildProfile
    {
        internal const string Version = "test";
        internal const bool DeveloperTools = false;
    }
    static class Log
    {
        internal static void Info(string text) { }
        internal static void Warn(string text) { }
    }
    static class Degrade
    {
        internal const string UnknownControl = "unknown";
        internal static void Note(string text) { }
    }
}
namespace FM27Access.Plugin.Server
{
    static class Environment
    {
        internal static long TickCount64 = 100;
        internal static int ProcessId => 1;
    }
    static class DocumentLanguage { internal static string FromNative(string language) => language; }
    static class ServerText { internal static string Escape(string text) => System.Net.WebUtility.HtmlEncode(text); }
    static class Query { internal static string Str(string query, string key) => "1"; }
    static class Adapters { internal static class ButtonAdapter { internal const string UnlabeledIconButton = "marker"; } }
    static class HtmlRenderer
    {
        internal const string TableNotLoadedNote = "unloaded";
        internal const string ProvisionalComment = "provisional";
    }
    static class SseStreamer
    {
        internal static int Composing;
        internal static int Receipts;
        internal static void CompanionComposeBegin() => Interlocked.Increment(ref Composing);
        internal static void CompanionComposeEnd() => Interlocked.Decrement(ref Composing);
        internal static void NoteComposedShape(string shape, bool provisional) => Interlocked.Increment(ref Receipts);
    }
    static class MainThreadDispatcher
    {
        internal class AbandonedException : Exception { }
        internal static T Invoke<T>(Func<T> action) => action();
        internal static SurfaceHealth.State Health() => SurfaceHealth.State.Live;
        internal static long MsSinceDrain() => 1;
    }
    static class Program
    {
        private readonly record struct BodyHistory(int? Index, string Origin, long ReadAt, bool Message);
        private static int walks;
        private static string mode;
        private static readonly ManualResetEventSlim started = new(), release = new();
        private static BodyHistory ReadBodyHistory(string token) => throw new TimeoutException("History unavailable");
        private static (string body, string title, string token, string shape, string language, BodyHistory? history)
            ComposeBody(bool noteShape)
        {
            Interlocked.Increment(ref walks);
            if (mode == "slow")
            {
                started.Set();
                if (!release.Wait(5000)) throw new InvalidOperationException("Controlled barrier");
            }
            if (mode == "timeout") throw new TimeoutException("Read timed out");
            if (mode == "exception") throw new InvalidOperationException("Native read unavailable");
            return ("<h1>Squad</h1>", "Squad", "squad", "ready", "en",
                mode == "history" ? null : new BodyHistory(4, null, 17, false));
        }
'@
$cases = @'
        private static readonly Dictionary<string, Route> Routes = new()
        {
            ["/health"] = new Route { AlwaysReady = true },
            BODY_ROUTE
        };
        private static int failures;
        private static void Check(string label, bool passed)
        {
            Console.WriteLine($"{label} pass={passed}");
            if (!passed) failures++;
        }
        private static (string body,string header) Read() => BuildBody("c=1", "");
        private static void Advance() => Environment.TickCount64 += ComposeBreaker.CooldownMs;
        private static int Main()
        {
            var waiting = Routes["/body"].LoadingBody();
            Check("body waits for the live surface", !Routes["/body"].AlwaysReady);
            Check("loading body is an accessible fragment", waiting.Contains("<h1>") && waiting.Contains("role=\"status\"")
                && waiting.Contains("data-fm-surface-waiting")
                && !waiting.Contains("<script>") && !waiting.Contains("<title>") && !waiting.Contains("<!doctype"));
            Check("initial page keeps recovery", LoadingPage().Contains("fetch('/health'"));
            mode = "timeout";
            var timeout = Read();
            Check("timeout reports status", timeout.body.Contains("Read timed out"));
            Check("busy response publishes one cooldown", timeout.header.Contains("X-FM-Compose-Retry-Ms: " + ComposeBreaker.CooldownMs));
            Check("cooldown avoids another walk", Read().body.Contains("role=\"status\"") && walks == 1);
            Advance();
            mode = "slow";
            var probe = Task.Run(Read);
            if (!started.Wait(3000)) throw new InvalidOperationException("Missing probe");
            try
            {
                int refusals = 0;
                Parallel.For(0, 32, worker => {
                    if (Read().body.Contains("role=\"status\"")) Interlocked.Increment(ref refusals);
                });
                Check("one active walk and 32 busy responses", walks == 2 && refusals == 32 && SseStreamer.Composing == 1);
            }
            finally { release.Set(); }
            Check("successful retry commits full header", probe.Result.header.Contains("X-FM-Screen-At: 17"));
            Check("successful response retires cooling state", !probe.Result.header.Contains("X-FM-Compose-Retry-Ms"));
            Check("next read is allowed", Read().body.Contains("Squad") && walks == 3);
            Check("two successful receipts", SseStreamer.Receipts == 2);
            mode = "history";
            Check("history timeout opens breaker", Read().body.Contains("History unavailable"));
            Check("failed header cannot certify delivery", SseStreamer.Receipts == 2);
            Check("history timeout avoids repeated work", Read().body.Contains("role=\"status\"") && walks == 4);
            Advance();
            mode = "exception";
            Check("unexpected probe error yields a readable status", Read().body.Contains("Screen unavailable."));
            mode = "ok";
            Check("exception releases the retry", Read().body.Contains("Squad") && walks == 6);
            Check("compose bracket closed", SseStreamer.Composing == 0);
            return failures;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$body,$pages,$loading,$cases.Replace('BODY_ROUTE', $route) -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
