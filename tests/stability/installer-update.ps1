$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer.Core/InstallerUpdateService.cs')
$work = Join-Path $root ('artifacts/installer-update-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    public async Task StageAsync(')
$end = $source.LastIndexOf('}')
if ($start -lt 0 -or $end -lt 0) { throw 'Cannot locate update helper.' }
$apply = $source.Substring($start, $end - $start)
$apply = $apply.Replace('public async Task StageAsync(', 'public static async Task StageAsync(')
$apply = $apply.Replace('CancellationToken ct)', 'CancellationToken ct, DownloadService download)')
$distribution = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer.Core/Distribution.cs')
$restore = $distribution.IndexOf('    internal static void RestoreState(')
$restoreEnd = $distribution.IndexOf('    public static T Read<T>(', $restore)
if ($restore -lt 0 -or $restoreEnd -lt 0) { throw 'Cannot locate state recovery.' }
$apply = $apply.Replace('Distribution.RestoreState(', 'RestoreState(')
$apply += $distribution.Substring($restore, $restoreEnd - $restore)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>
  <ItemGroup>
    <ProjectReference Include="../../installer/FM27Access.Installer.Core/FM27Access.Installer.Core.csproj" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Installer;
using System.Diagnostics;
using Process = FakeProcess;
using Environment = FakeEnvironment;

static class FakeEnvironment { public static string ProcessPath = ""; }
sealed class FakeProcess : IDisposable
{
    public static string Failure = "";
    public static int Launches;
    public int Id => 1;
    public static FakeProcess GetCurrentProcess() => new FakeProcess();
    public static FakeProcess GetProcessById(int pid) => throw new ArgumentException();
    public DateTime StartTime => DateTime.UnixEpoch;
    public bool WaitForExit(int ms) => true;
    public static FakeProcess? Start(ProcessStartInfo info)
    {
        Launches++;
        if (Failure == "throw") throw new IOException("Synthetic launch failure.");
        if (Failure == "null") return null;
        return new FakeProcess();
    }
    public void Dispose() { }
}
static class Fixture
{
'@
$tests = @'
    private sealed class Handler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct) =>
            Task.FromResult(new HttpResponseMessage(System.Net.HttpStatusCode.OK) { Content = new StringContent("next") });
    }

    static int CheckStaging()
    {
        int failures = 0;
        using var download = new DownloadService(new Handler());
        foreach (string failure in new[] { "null", "throw", "ok" })
        {
            var directory = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, Guid.NewGuid().ToString("N"))).FullName;
            var target = Path.Combine(directory, "FM27Access-Installer.exe");
            Environment.ProcessPath = target;
            File.WriteAllText(target, "current");
            var update = new InstallerUpdate(1, "1.0.6", Convert.ToHexString(
                System.Security.Cryptography.SHA256.HashData(System.Text.Encoding.UTF8.GetBytes("next"))), 4,
                new Uri("https://github.com/" + Distribution.Repository + "/releases/download/fixture/installer.exe"));
            FakeProcess.Failure = failure;
            FakeProcess.Launches = 0;
            bool rejected = false;
            try { StageAsync(update, null, default, download).GetAwaiter().GetResult(); }
            catch (IOException) { rejected = true; }
            bool ok = rejected == (failure != "ok") && FakeProcess.Launches == 1
                && Directory.GetFiles(directory).Length == (rejected ? 1 : 2) && File.ReadAllText(target) == "current";
            Console.WriteLine($"staging={failure} refused={rejected} launches={FakeProcess.Launches} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }

    static int CheckCleanup()
    {
        int failures = 0;
        var directory = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, Guid.NewGuid().ToString("N"))).FullName;
        var target = Path.Combine(directory, "FM27Access-Installer.exe");
        var receipt = target + ".update.json";
        var helper = Path.Combine(directory, "FM27Access-Installer.update-" + Guid.NewGuid().ToString("N") + ".exe");
        Environment.ProcessPath = target;
        File.WriteAllText(target, "current");
        File.WriteAllText(helper, "helper");
        string current = Distribution.Hash(target), staged = Distribution.Hash(helper);
        foreach (string test in new[] { "null", "missing", "changed", "valid" })
        {
            if (test == "null") File.WriteAllText(receipt, "null");
            else Distribution.Save(receipt, new InstallerUpdateReceipt(current, current,
                test == "missing" ? null! : Path.GetFileName(helper), test == "changed" ? current : staged));
            try
            {
                CleanupCompletedHelper();
                bool ok = File.Exists(helper) == (test != "valid") && File.ReadAllText(target) == "current";
                Console.WriteLine($"cleanup={test} pass={ok}");
                if (!ok) failures++;
            }
            catch (Exception e) { Console.WriteLine($"cleanup={test} error={e.GetType().Name}"); failures++; }
        }
        return failures;
    }

    static int Main()
    {
        int failures = CheckStaging() + CheckCleanup();
        foreach (bool prior in new[] {false,true})
        foreach (string failure in new[] {"throw","null","receipt","locked"})
        {
            var directory = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, Guid.NewGuid().ToString("N"))).FullName;
            var target = Path.Combine(directory,"FM27Access-Installer.exe");
            var helper = Path.Combine(directory,"FM27Access-Installer.update-" + Guid.NewGuid().ToString("N") + ".exe");
            var backup = target + ".previous";
            var receipt = target + ".update.json";
            File.WriteAllText(target, "current");
            File.WriteAllText(helper, "next");
            Environment.ProcessPath = helper;
            string original = Distribution.Hash(target);
            if (prior)
            {
                File.WriteAllText(backup, "previous");
                Distribution.Save(receipt, new InstallerUpdateReceipt(Distribution.Hash(backup), original, "older-helper", original));
            }
            var before = Directory.GetFiles(directory).ToDictionary(x => x, File.ReadAllBytes);
            var args = new[] {"--apply-update", target, Distribution.Hash(helper), "1", "0", original};
            FakeProcess.Launches = 0;
            FakeProcess.Failure = failure;
            if (failure == "receipt" && !prior) Directory.CreateDirectory(receipt);
            using (var locked = failure == "receipt" && prior ? File.OpenRead(receipt)
                : failure == "locked" ? File.OpenRead(target) : null)
            {
                try { Apply(args); throw new InvalidOperationException("Expected update failure"); }
                catch (Exception e) when (e is IOException or UnauthorizedAccessException) { }
            }
            if (failure == "receipt" && !prior) Directory.Delete(receipt);
            var exact = Directory.GetFiles(directory).Length == before.Count &&
                before.All(pair => File.Exists(pair.Key) && File.ReadAllBytes(pair.Key).SequenceEqual(pair.Value));
            var expectedLaunches = failure is "receipt" or "locked" ? 0 : 1;
            Console.WriteLine($"prior={prior} failure={failure} rollbackExact={exact} launches={FakeProcess.Launches}");
            if (!exact || FakeProcess.Launches != expectedLaunches) failures++;
            FakeProcess.Failure = "";
            try
            {
                Apply(args);
                var updated = Distribution.Read<InstallerUpdateReceipt>(receipt);
                bool ok = File.ReadAllText(target) == "next" && File.ReadAllText(backup) == "current"
                    && updated.PreviousHash == original && updated.CurrentHash == Distribution.Hash(helper)
                    && FakeProcess.Launches == expectedLaunches + 1;
                Console.WriteLine($"prior={prior} retry={ok}");
                if (!ok) failures++;
            }
            catch (Exception e) { Console.WriteLine($"prior={prior} retry={e.GetType().Name}"); failures++; }
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$apply,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
