$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer/InstallerForm.cs')
$work = Join-Path $root ('artifacts/recovery-ui-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    private void UpdateState()')
$end = $source.IndexOf('    private async Task Install(', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing installer state handler.' }
$state = $source.Substring($start, $end - $start)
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
class Fixture
{
    sealed class Button
    {
        public bool Enabled = true, Visible = true;
        public string AccessibleName = "", Text = "";
    }
    sealed class Options
    {
        public object? SelectedItem;
        public List<object> Items = new();
    }
    sealed class Captions { public string this[string key] => key; }
    sealed class Logger { public void Write(string note) {} }
    sealed record VersionChoice(string Version)
    {
        internal ModRelease? Release => null;
    }
    readonly InstallationStateService state = new();
    readonly Options game = new(), version = new();
    readonly Button primary = new(), localPackage = new(), repair = new(), remove = new(), recover = new(), information = new();
    readonly Captions text = new();
    readonly Logger log = new();
    bool busy;
    ReleaseCatalog? catalog = null;
    string status = "";
    void SetStatus(string value) => status = value;
'@
$cases = @'
    static async Task<int> Main()
    {
        int failures = 0;
        foreach (var mode in new[] {"fresh","installed","corrupt","journal","torn","busy","none","switch"})
        {
            var fixture = new Fixture();
            string dir = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, Guid.NewGuid().ToString("N"))).FullName;
            var game = new GameInstallation(dir, "Manual", "fixture");
            var choice = new VersionChoice("0.10.0");
            fixture.version.SelectedItem = choice;
            fixture.version.Items.Add(choice);
            fixture.game.SelectedItem = mode == "none" ? null : game;
            fixture.busy = mode == "busy";
            var receiptPath = InstallationStateService.StatePath(dir, "installation.json");
            var journalPath = InstallationStateService.StatePath(dir, "journal.json");
            if (mode is "installed" or "torn" or "journal" or "switch" or "busy")
            {
                var file = new InstalledFile(Distribution.PluginRoot + "FM27Access.Plugin.dll", new string('A', 64), "mod", true);
                Distribution.Save(receiptPath, new InstallationReceipt(1, "0.10.0", [file], DateTimeOffset.UnixEpoch));
            }
            byte[]? original = File.Exists(receiptPath) ? File.ReadAllBytes(receiptPath) : null;
            if (mode is "torn" or "journal" or "switch" or "busy")
            {
                var entry = new JournalEntry(Distribution.PluginRoot + "FM27Access.Plugin.dll", null, new string('A',64), "transaction/0.bin");
                Distribution.Save(journalPath, new TransactionJournal(1, "applying", original, null, [entry]));
            }
            if (mode is "torn" or "corrupt") Directory.CreateDirectory(Path.GetDirectoryName(receiptPath)!);
            if (mode is "torn" or "corrupt") File.WriteAllText(receiptPath, "{");
            fixture.UpdateState();
            if (mode == "switch")
            {
                string other = Directory.CreateDirectory(Path.Combine(dir, "another")).FullName;
                fixture.game.SelectedItem = new GameInstallation(other, "Manual", "fixture");
                var broken = InstallationStateService.StatePath(other, "installation.json");
                Directory.CreateDirectory(Path.GetDirectoryName(broken)!);
                File.WriteAllText(broken, "{");
                fixture.UpdateState();
            }
            bool expectedRecovery = mode is "journal" or "torn";
            bool expectedInstall = mode is "installed" or "fresh";
            bool allDisabled = !fixture.primary.Enabled && !fixture.localPackage.Enabled && !fixture.repair.Enabled && !fixture.remove.Enabled;
            bool pass = fixture.recover.Enabled == expectedRecovery && (expectedInstall
                ? fixture.primary.Enabled && fixture.localPackage.Enabled && fixture.remove.Enabled == (mode == "installed")
                : allDisabled);
            if (mode == "torn" && fixture.recover.Enabled)
            {
                await new InstallationService(_ => {},_ => {}).RecoverAsync(dir,default);
                fixture.UpdateState();
                pass &= !fixture.recover.Enabled && fixture.primary.Enabled && fixture.remove.Enabled
                    && File.ReadAllBytes(receiptPath).SequenceEqual(original!);
            }
            Console.WriteLine($"mode={mode} recovery={fixture.recover.Enabled} install={fixture.primary.Enabled} local={fixture.localPackage.Enabled} pass={pass}");
            if (!pass) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$state,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
