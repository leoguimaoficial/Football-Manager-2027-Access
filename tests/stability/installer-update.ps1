$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer.Core/InstallerUpdateService.cs')
$work = Join-Path $root ('artifacts/installer-update-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    public static void Apply(')
$end = $source.IndexOf('    public static void CleanupCompletedHelper()', $start)
if ($start -lt 0 -or $end -lt 0) { throw 'Cannot locate update helper.' }
$apply = $source.Substring($start, $end - $start)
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
    static int Main()
    {
        int failures = 0;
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
            using (var locked = failure == "receipt" ? File.Create(receipt + ".new")
                : failure == "locked" ? File.OpenRead(target) : null)
            {
                try { Apply(args); throw new InvalidOperationException("Expected update failure"); }
                catch (IOException) { }
            }
            if (failure == "receipt") File.Delete(receipt + ".new");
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
