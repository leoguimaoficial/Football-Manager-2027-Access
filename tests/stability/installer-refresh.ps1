$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer/InstallerForm.cs')
$work = Join-Path $root ('artifacts/installer-refresh-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    private void BindVersions()')
$end = $source.IndexOf('    private void UpdateState()', $start)
if ($start -lt 0 -or $end -lt 0) { throw 'Cannot isolate installer refresh.' }
$refresh = $source.Substring($start, $end - $start)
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
using System.Net;
using System.Text.Json;
using Environment = FakeEnvironment;
static class FakeEnvironment { public static string ProcessPath = ""; }
class Fixture
{
    static readonly SemVersion Current = SemVersion.Parse(Distribution.EngineVersion);
    static readonly string NextVersion = $"{Current.Major}.{Current.Minor}.{Current.Patch + 1}";

    sealed class Handler(string mode) : HttpMessageHandler
    {
        int reads;
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken token)
        {
            reads++;
            if (mode == "catalog-timeout" && reads == 1 || mode == "update-timeout" && reads == 2)
                throw new TaskCanceledException("Synthetic network timeout");
            var folder = "https://github.com/" + Distribution.Repository + "/releases/download/v0.10.0/";
            string response = "[]";
            if (mode == "catalog" && reads == 1) response = "[{}]";
            if (mode == "installer" && reads == 2) response = "[{}]";
            if (mode is "metadata" or "missing-url" or "valid" or "current" && reads == 2)
                response = JsonSerializer.Serialize(new[] { new { draft = false, prerelease = false, assets =
                    new[] { "FM27Access-Installer.json", "FM27Access-Installer.exe" }
                        .Select(name => new {name, browser_download_url = folder + name, size = 123}) } });
            if (reads == 3) response = JsonSerializer.Serialize(new InstallerUpdate(1,
                mode == "current" ? Distribution.EngineVersion : NextVersion, new string('0',64),
                mode == "metadata" ? 456 : 123, mode == "missing-url" ? null! : new Uri(folder + "FM27Access-Installer.exe")), Distribution.Json);
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(response) });
        }
    }
    record VersionChoice(ModRelease? Release, DistributionManifest? Local, string? Zip)
    {
        public string Version => Release?.Version ?? Local!.Version;
    }
    sealed class Choices
    {
        public List<VersionChoice> Items = [];
        public int SelectedIndex;
        public object? SelectedItem => Items.Count > 0 ? Items[SelectedIndex] : null;
    }
    sealed class Control
    {
        public bool Checked = false;
        public string Text = "", AccessibleName = "";
    }
    sealed class Logger
    {
        public int Count;
        public void Write(string message) => Count++;
    }
    sealed class Captions { public string this[string key] => key; }
    readonly Captions text = new();
    readonly Choices version = new();
    readonly Control previews = new(), selfUpdate = new();
    readonly Logger log = new();
    readonly DownloadService download;
    readonly GitHubReleaseService releases;
    readonly string cache;
    ReleaseCatalog? catalog;
    InstallerUpdate? installerUpdate;
    string status = "";
    void SetStatus(string value) => status = value;
    void UpdateState() { }
    Fixture(string mode)
    {
        cache = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, Guid.NewGuid().ToString("N"))).FullName;
        Environment.ProcessPath = Path.Combine(cache, "FM27Access-Installer.exe");
        if (mode == "local") File.WriteAllText(Path.Combine(cache, "FM27Access-Manifest.json"), "{}");
        download = new(new Handler(mode));
        releases = new(download, cache);
    }
'@
$test = @'
    public static async Task<int> Main()
    {
        int errors = 0;
        foreach (string mode in new[] {"empty","current","valid","local","catalog","installer","metadata","missing-url","catalog-timeout","update-timeout"})
        {
            var fixture = new Fixture(mode);
            using var download = fixture.download;
            try
            {
                await fixture.Refresh(default);
                var expected = mode is "catalog" or "catalog-timeout" ? "offline" : "noReleases";
                bool ok = fixture.status == expected && (fixture.installerUpdate != null) == (mode == "valid")
                    && fixture.selfUpdate.Text == (mode == "valid" ? $"selfUpdate ({NextVersion})" : "selfUpdate")
                    && fixture.log.Count == (mode is "valid" or "current" or "empty" ? 0 : 1);
                Console.WriteLine($"mode={mode} status={fixture.status} logged={fixture.log.Count} pass={ok}");
                if (!ok) errors++;
            }
            catch (Exception ex) { Console.WriteLine($"mode={mode} error={ex.GetType().Name}"); errors++; }
        }
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        var cancelled = new Fixture("empty");
        using var connection = cancelled.download;
        bool stopped = false;
        try { await cancelled.Refresh(cancellation.Token); }
        catch (OperationCanceledException) { stopped = true; }
        Console.WriteLine($"mode=cancelled pass={stopped}");
        if (!stopped) errors++;
        return errors;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$refresh,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
