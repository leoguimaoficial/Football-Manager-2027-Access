$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/compose-breaker-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/ComposeBreaker.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
namespace FM27Access.Speech
{
    static class Log
    {
        internal static void Info(string text) { }
        internal static void Warn(string text) { }
    }
    static class Degrade { internal static void Note(string text) { } }
}
namespace FM27Access.Plugin.Server
{
    // The production breaker reads this controlled monotonic clock instead of
    // wall time. No Unity work or real delay is needed to reach the boundary.
    static class Environment { internal static long TickCount64; }
    static class Program
    {
        private static int failures;
        private static void Check(string name, bool pass)
        {
            Console.WriteLine($"{name} pass={pass}");
            if (!pass) failures++;
        }
        private static void Advance() => Environment.TickCount64 += ComposeBreaker.CooldownMs;
        static int Main()
        {
            ComposeBreaker.Reset();
            Check("fresh screen admits work", ComposeBreaker.ShouldAttempt(out long first));
            ComposeBreaker.NoteTimedOut(first);
            Check("cooldown blocks", !ComposeBreaker.ShouldAttempt(out _));
            Environment.TickCount64 += ComposeBreaker.CooldownMs - 1;
            Check("last millisecond blocks", !ComposeBreaker.ShouldAttempt(out _));
            Environment.TickCount64++;
            int accepted = 0;
            long probe = -1;
            Parallel.For(0, 32, worker => {
                if (!ComposeBreaker.ShouldAttempt(out long generation)) return;
                Interlocked.Increment(ref accepted);
                Interlocked.Exchange(ref probe, generation);
            });
            Check($"one cooldown probe, accepted={accepted}", accepted == 1);
            Check("probe stays exclusive", !ComposeBreaker.ShouldAttempt(out _));
            ComposeBreaker.NoteSucceeded(probe);
            Check("successful recovery", ComposeBreaker.ShouldAttempt(out long second));
            ComposeBreaker.NoteTimedOut(second);
            Advance();
            Check("next cooldown permits one", ComposeBreaker.ShouldAttempt(out long third));
            ComposeBreaker.NoteTimedOut(third);
            Check("failed probe reopens cooldown", !ComposeBreaker.ShouldAttempt(out _));
            Advance();
            Check("probe after timeout", ComposeBreaker.ShouldAttempt(out long interrupted));
            ComposeBreaker.ReleaseProbe(interrupted);
            Check("exception releases probe", ComposeBreaker.ShouldAttempt(out long replacement));
            ComposeBreaker.ReleaseProbe(interrupted);
            Check("previous release cannot unblock replacement", !ComposeBreaker.ShouldAttempt(out _));
            ComposeBreaker.Reset();
            Check("screen change reopens immediately", ComposeBreaker.ShouldAttempt(out _));
            ComposeBreaker.NoteTimedOut(replacement);
            Check("old timeout cannot close replacement screen", ComposeBreaker.ShouldAttempt(out _));
            ComposeBreaker.Reset();
            Check("concurrent work begins", ComposeBreaker.ShouldAttempt(out long older) && ComposeBreaker.ShouldAttempt(out _));
            ComposeBreaker.NoteTimedOut(older);
            ComposeBreaker.NoteSucceeded(older);
            Check("older completion cannot override a timeout", !ComposeBreaker.ShouldAttempt(out _));
            int admitted = 0;
            for (int i = 0; i < 1000; i++)
            {
                Advance();
                Parallel.For(0, 32, worker =>
                {
                    if (ComposeBreaker.ShouldAttempt(out long current))
                    {
                        Interlocked.Increment(ref admitted);
                        ComposeBreaker.NoteTimedOut(current);
                    }
                });
            }
            Check($"1000 recovery windows, 32000 requests, admitted={admitted}", admitted == 1000);
            return failures;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
