using System.IO.Compression;
using System.Net;
using System.Text;
using System.Text.Json;

namespace FM27Access.Installer.Tests;

public sealed class Fixture : IDisposable
{
    public string Root { get; } = Path.Combine(Path.GetTempPath(), "fm27-installer-test-" + Guid.NewGuid());
    public string Game => Path.Combine(Root, "game");
    public string Staged => Path.Combine(Root, "staged");
    public string Zip => Path.Combine(Root, "package.zip");
    public DistributionManifest Manifest { get; private set; }
    public InstallationService Service(Action<int>? fault = null) => new(_ => { }, _ => { }, fault);
    public Fixture()
    {
        Directory.CreateDirectory(Game); Directory.CreateDirectory(Staged);
        var paths = new[] { "FM27Access.Host.dll", "FM27Access.Plugin.dll", "FM27Access.Speech.dll", "FM27Access.Navigation.dll", "native-build.json", "required-api.json", "LICENSE",
            "THIRD-PARTY-LICENSES.txt", "companion/FM27AccessCompanion.exe", "prism/native/win-x64/prism.dll" }.Select(p => Distribution.PluginRoot + p)
            .Concat(["winhttp.dll", "doorstop_config.ini", ".doorstop_version", "BepInEx/core/BepInEx.Unity.IL2CPP.dll"]);
        foreach (var p in paths) Write(Staged, p, "synthetic file " + p);
        Write(Staged, "BepInEx/config/BepInEx.cfg", BepInExService.LoggingText(""));
        Manifest = Build("0.1.0");
        Write(Game, "saves/career.fm", "private save");
        Write(Game, "BepInEx/plugins/UserMod/mod.dll", "other mod");
    }
    public static void Write(string root, string relative, string text)
    { string target = Distribution.Target(root, relative); Directory.CreateDirectory(Path.GetDirectoryName(target)!); File.WriteAllText(target, text); }
    public DistributionManifest Build(string version)
    {
        if (File.Exists(Zip)) File.Delete(Zip);
        var files = Directory.EnumerateFiles(Staged, "*", SearchOption.AllDirectories)
            .Select(p => { string relative = Path.GetRelativePath(Staged, p).Replace('\\', '/'); return new PackageFile(relative, Distribution.Hash(p), new FileInfo(p).Length,
                relative.StartsWith(Distribution.PluginRoot, StringComparison.Ordinal) ? "mod" : relative == "BepInEx/config/BepInEx.cfg" ? "config" : "loader"); }).ToArray();
        using (var zip = ZipFile.Open(Zip, ZipArchiveMode.Create)) foreach (var f in files) zip.CreateEntryFromFile(Distribution.Target(Staged, f.Path), f.Path);
        return Manifest = new(1, version, "1.0.0", $"FM27Access-v{version}.zip", Distribution.Hash(Zip), new FileInfo(Zip).Length,
            "6.0.0-be.793+dbc82f0", ["Xbox", "Steam", "Epic", "Manual"], "Synthetic compatibility fixture", files);
    }
    public void Dispose() { if (Directory.Exists(Root)) Directory.Delete(Root, true); }
}

public sealed class InstallationTests
{
    private static void PlatformFixture(Fixture f, bool xbox)
    {
        Fixture.Write(f.Game, "fm.exe", "synthetic executable");
        Fixture.Write(f.Game, "fm_Data/app.info", "Sports Interactive\nFootball Manager 27\n");
        Fixture.Write(f.Game, "fm_Data/globalgamemanagers", "fixture\0" + "6000.3.18f1\0");
        byte[] pe = new byte[256]; pe[0] = (byte)'M'; pe[1] = (byte)'Z';
        System.Buffers.Binary.BinaryPrimitives.WriteInt32LittleEndian(pe.AsSpan(60), 128);
        System.Buffers.Binary.BinaryPrimitives.WriteUInt32LittleEndian(pe.AsSpan(128), 0x4550);
        System.Buffers.Binary.BinaryPrimitives.WriteUInt16LittleEndian(pe.AsSpan(132), 0x8664);
        File.WriteAllBytes(Path.Combine(f.Game, "GameAssembly.dll"), pe);
        byte[] metadata = new byte[8];
        System.Buffers.Binary.BinaryPrimitives.WriteUInt32LittleEndian(metadata, 0xFAB11BAF);
        System.Buffers.Binary.BinaryPrimitives.WriteInt32LittleEndian(metadata.AsSpan(4), 39);
        string path = Path.Combine(f.Game, "fm_Data/il2cpp_data/Metadata/global-metadata.dat");
        Directory.CreateDirectory(Path.GetDirectoryName(path)!); File.WriteAllBytes(path, metadata);
        if (xbox) Fixture.Write(f.Game, "MicrosoftGame.config", "<Game><Identity Name='SportsInteractive.FootballManager27' Version='0.9.2435.0'/></Game>");
    }

    [Theory]
    [InlineData(true, "winhttp.dll", "version.dll")]
    [InlineData(false, "version.dll", "winhttp.dll")]
    public async Task OneCanonicalPackageInstallsOnlyTheStoreProxyWithExactOwnership(bool xbox, string selected, string absent)
    {
        using var f = new Fixture(); PlatformFixture(f, xbox);
        var manifest = RenameProxy(f) with { MinimumInstallerVersion = "1.0.4", LoaderProxyPolicy = FM27Access.Speech.LoaderProxyPolicy.ByStore };
        string expected = Distribution.Hash(Path.Combine(f.Staged, "version.dll"));
        await f.Service().InstallAsync(f.Game, f.Staged, manifest, null, default);
        var state = new InstallationStateService(); var receipt = state.Read(f.Game)!;
        Assert.Equal(expected, Distribution.Hash(Path.Combine(f.Game, selected)));
        Assert.False(File.Exists(Path.Combine(f.Game, absent)));
        Assert.True(receipt.Files.Single(file => file.Path == selected).Owned);
        Assert.DoesNotContain(receipt.Files, file => file.Path == absent);
        Assert.Empty(state.Verify(f.Game, receipt));
    }

    [Theory]
    [InlineData(true, "version.dll", "winhttp.dll")]
    [InlineData(false, "winhttp.dll", "version.dll")]
    public async Task StorePolicyMigratesOnlyOwnedUnchangedProxyAndRollbackRestoresIt(bool xbox, string oldProxy, string selected)
    {
        using var f = new Fixture(); PlatformFixture(f, xbox);
        if (oldProxy == "version.dll") RenameProxy(f);
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        byte[] oldReceipt = File.ReadAllBytes(InstallationStateService.StatePath(f.Game, "installation.json"));
        string oldHash = Distribution.Hash(Path.Combine(f.Game, oldProxy));
        if (oldProxy == "winhttp.dll") RenameProxy(f);
        var next = f.Build("0.1.1") with { MinimumInstallerVersion = "1.0.4", LoaderProxyPolicy = FM27Access.Speech.LoaderProxyPolicy.ByStore };
        await Assert.ThrowsAsync<IOException>(() => f.Service(i => { if (i == 1) throw new IOException("fixture rollback"); })
            .InstallAsync(f.Game, f.Staged, next, null, default));
        Assert.Equal(oldReceipt, File.ReadAllBytes(InstallationStateService.StatePath(f.Game, "installation.json")));
        Assert.Equal(oldHash, Distribution.Hash(Path.Combine(f.Game, oldProxy)));
        Assert.False(File.Exists(Path.Combine(f.Game, selected)));
        await f.Service().InstallAsync(f.Game, f.Staged, next, null, default);
        Assert.False(File.Exists(Path.Combine(f.Game, oldProxy)));
        Assert.Equal(oldHash, Distribution.Hash(Path.Combine(f.Game, selected)));
        var state = new InstallationStateService(); Assert.Empty(state.Verify(f.Game, state.Read(f.Game)!));
    }

    [Fact]
    public void StorePolicyCannotBeUsedWithAnOldEngineMinimumOrANoncanonicalPackage()
    {
        using var f = new Fixture();
        var policy = f.Manifest with { LoaderProxyPolicy = FM27Access.Speech.LoaderProxyPolicy.ByStore };
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(policy));
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(policy with { MinimumInstallerVersion = "1.0.4" }));
        var canonical = RenameProxy(f) with { MinimumInstallerVersion = "1.0.4", LoaderProxyPolicy = FM27Access.Speech.LoaderProxyPolicy.ByStore };
        Distribution.Validate(canonical);
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(canonical with { LoaderProxyPolicy = "guess" }));
    }

    private static DistributionManifest RenameProxy(Fixture f, string from = "winhttp.dll", string to = "version.dll")
    {
        File.Move(Distribution.Target(f.Staged, from), Distribution.Target(f.Staged, to));
        return f.Build("0.1.0");
    }

    [Fact] public async Task SameVersionRepairMigratesTheOwnedProxyWithoutChangingItsBytes()
    {
        using var f = new Fixture(); var s = f.Service(); var state = new InstallationStateService();
        await s.InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        string hash = Distribution.Hash(Distribution.Target(f.Game, "winhttp.dll"));
        await s.InstallAsync(f.Game, f.Staged, RenameProxy(f), null, default);
        var receipt = state.Read(f.Game)!;
        Assert.Equal("0.1.0", receipt.Version); Assert.Empty(state.Verify(f.Game, receipt));
        Assert.DoesNotContain(receipt.Files, file => file.Path == "winhttp.dll");
        Assert.True(receipt.Files.Single(file => file.Path == "version.dll").Owned);
        Assert.False(File.Exists(Distribution.Target(f.Game, "winhttp.dll")));
        Assert.Equal(hash, Distribution.Hash(Distribution.Target(f.Game, "version.dll")));
        Assert.Equal("private save", File.ReadAllText(Distribution.Target(f.Game, "saves/career.fm")));
        Assert.Equal("other mod", File.ReadAllText(Distribution.Target(f.Game, "BepInEx/plugins/UserMod/mod.dll")));
        await s.UninstallAsync(f.Game, null, default);
        Assert.True(File.Exists(Distribution.Target(f.Game, "version.dll")));
    }

    [Fact] public async Task FailedProxyMigrationRestoresTheOldProxyAndExactReceipt()
    {
        using var f = new Fixture(); await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        var receipt = File.ReadAllBytes(InstallationStateService.StatePath(f.Game, "installation.json"));
        string hash = Distribution.Hash(Distribution.Target(f.Game, "winhttp.dll"));
        var next = RenameProxy(f);
        await Assert.ThrowsAsync<IOException>(() => f.Service(i => { if (i == 1) throw new IOException("proxy migration failure"); })
            .InstallAsync(f.Game, f.Staged, next, null, default));
        Assert.Equal(hash, Distribution.Hash(Distribution.Target(f.Game, "winhttp.dll")));
        Assert.False(File.Exists(Distribution.Target(f.Game, "version.dll")));
        Assert.Equal(receipt, File.ReadAllBytes(InstallationStateService.StatePath(f.Game, "installation.json")));
    }

    [Theory]
    [InlineData("shared")]
    [InlineData("modified")]
    [InlineData("different")]
    public async Task ProxyMigrationRefusesSharedModifiedOrDifferentLoaderBytes(string scenario)
    {
        using var f = new Fixture();
        if (scenario == "shared") File.Copy(Distribution.Target(f.Staged, "winhttp.dll"), Distribution.Target(f.Game, "winhttp.dll"));
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        var next = RenameProxy(f);
        if (scenario == "modified") Fixture.Write(f.Game, "winhttp.dll", "external modification");
        if (scenario == "different") { Fixture.Write(f.Staged, "version.dll", "a different loader build"); next = f.Build("0.1.0"); }
        string hash = Distribution.Hash(Distribution.Target(f.Game, "winhttp.dll"));
        var error = await Assert.ThrowsAsync<IOException>(() => f.Service().InstallAsync(f.Game, f.Staged, next, null, default));
        Assert.Contains("Conflicting loader proxy preserved", error.Message);
        Assert.Equal(hash, Distribution.Hash(Distribution.Target(f.Game, "winhttp.dll")));
        Assert.False(File.Exists(Distribution.Target(f.Game, "version.dll")));
    }

    [Fact] public void DistributionRejectsTwoProxiesOrNoProxy()
    {
        using var f = new Fixture();
        File.Copy(Distribution.Target(f.Staged, "winhttp.dll"), Distribution.Target(f.Staged, "version.dll"));
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(f.Build("0.1.0")));
        File.Delete(Distribution.Target(f.Staged, "winhttp.dll"));
        Distribution.Validate(f.Build("0.1.0"));
        File.Delete(Distribution.Target(f.Staged, "version.dll"));
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(f.Build("0.1.0")));
    }

    [Fact] public async Task InstallUpdateRepairUninstallPreservePersonalFilesAndSharedLoader()
    {
        using var f = new Fixture(); var s = f.Service(); var state = new InstallationStateService();
        Fixture.Write(f.Game, "BepInEx/config/BepInEx.cfg", "[Other]\nValue = untouched\n");
        await s.InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        Assert.Equal("0.1.0", state.Read(f.Game)!.Version); Assert.Empty(state.Verify(f.Game, state.Read(f.Game)!));
        Fixture.Write(f.Game, Distribution.PluginRoot + "bookmarks.json", "my bookmarks");
        Fixture.Write(f.Staged, Distribution.PluginRoot + "FM27Access.Plugin.dll", "new mod");
        var next = f.Build("0.2.0"); await s.InstallAsync(f.Game, f.Staged, next, null, default);
        Fixture.Write(f.Game, Distribution.PluginRoot + "FM27Access.Plugin.dll", "damaged");
        Assert.Single(state.Verify(f.Game, state.Read(f.Game)!));
        await s.InstallAsync(f.Game, f.Staged, next, null, default);
        await s.UninstallAsync(f.Game, null, default);
        Assert.Null(state.Read(f.Game)); Assert.True(File.Exists(Path.Combine(f.Game, "winhttp.dll")));
        Assert.Equal("private save", File.ReadAllText(Path.Combine(f.Game, "saves/career.fm")));
        Assert.Equal("my bookmarks", File.ReadAllText(Path.Combine(f.Game, Distribution.PluginRoot + "bookmarks.json")));
        Assert.Equal("other mod", File.ReadAllText(Path.Combine(f.Game, "BepInEx/plugins/UserMod/mod.dll")));
        Assert.Equal("[Other]\nValue = untouched\n", File.ReadAllText(Path.Combine(f.Game, "BepInEx/config/BepInEx.cfg")));
        await s.InstallAsync(f.Game, f.Staged, next, null, default);
        Assert.Equal("0.2.0", state.Read(f.Game)!.Version);
    }
    [Fact]
    public void SavingStatePreservesAnEarlierStagingFile()
    {
        using var f = new Fixture();
        string path = Path.Combine(f.Root, "state.json");
        File.WriteAllText(path, "old state");
        File.WriteAllText(path + ".new", "earlier staging");
        Distribution.Save(path, new { version = 2 });
        Assert.Equal(2, Distribution.Read<JsonElement>(path).GetProperty("version").GetInt32());
        Assert.Equal("earlier staging", File.ReadAllText(path + ".new"));
    }

    [Theory]
    [InlineData("config", false)]
    [InlineData("config", true)]
    [InlineData("receipt", true)]
    [InlineData("logging", true)]
    public async Task LockedUnchangedFileDoesNotBlockRollback(string locked, bool update)
    {
        using var f = new Fixture();
        Fixture.Write(f.Game, "BepInEx/config/BepInEx.cfg", "[Other]\nEnabled = true\n");
        if (update)
        {
            await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
            Fixture.Write(f.Staged, Distribution.PluginRoot + "FM27Access.Plugin.dll", "new payload");
            f.Build("0.2.0");
        }
        var path = locked switch
        {
            "receipt" => InstallationStateService.StatePath(f.Game, "installation.json"),
            "logging" => InstallationStateService.StatePath(f.Game, "logging.json"),
            _ => Distribution.Target(f.Game, "BepInEx/config/BepInEx.cfg")
        };
        string[] Files() => Directory.EnumerateFiles(f.Game, "*", SearchOption.AllDirectories)
            .Where(file => file != InstallationStateService.StatePath(f.Game, "operation.lock"))
            .OrderBy(file => file, StringComparer.Ordinal).ToArray();
        var previous = Files().ToDictionary(file => file, File.ReadAllBytes);
        using (File.OpenRead(path))
        {
            var error = await Record.ExceptionAsync(() => f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
            Assert.True(error is IOException or UnauthorizedAccessException);
            Assert.False(File.Exists(InstallationStateService.StatePath(f.Game, "journal.json")));
            Assert.Equal(previous.Keys.ToArray(), Files());
            foreach (var file in previous) Assert.Equal(file.Value, File.ReadAllBytes(file.Key));
        }
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        var state = new InstallationStateService();
        Assert.Empty(state.Verify(f.Game, state.Read(f.Game)!));
    }

    [Fact] public async Task MidInstallFailureRollsBackEveryFileAndReceipts()
    {
        using var f = new Fixture();
        await Assert.ThrowsAsync<IOException>(() => f.Service(i => { if (i == 4) throw new IOException("injected write failure"); }).InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
        Assert.Null(new InstallationStateService().Read(f.Game));
        foreach (var file in f.Manifest.Files) Assert.False(File.Exists(Distribution.Target(f.Game, file.Path)));
        Assert.False(File.Exists(InstallationStateService.StatePath(f.Game, "journal.json")));
    }
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task StagingChangeDuringCopyPreservesEveryPreviousFile(bool update)
    {
        using var f = new Fixture();
        if (update)
        {
            await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
            Fixture.Write(f.Staged, Distribution.PluginRoot + "FM27Access.Plugin.dll", "new payload");
            f.Build("0.2.0");
        }

        string[] Files() => Directory.EnumerateFiles(f.Game, "*", SearchOption.AllDirectories)
            .Where(path => path != InstallationStateService.StatePath(f.Game, "operation.lock"))
            .OrderBy(path => path, StringComparer.Ordinal).ToArray();
        var previous = Files().ToDictionary(path => path, File.ReadAllBytes);
        var next = f.Manifest.Files.Where(file => file.Kind == "mod").ElementAt(1);
        var service = f.Service(step =>
        {
            if (step == 1) Fixture.Write(f.Staged, next.Path, "changed during transaction");
        });
        await Assert.ThrowsAsync<InvalidDataException>(() => service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
        Assert.Equal(previous.Keys.ToArray(), Files());
        foreach (var file in previous) Assert.Equal(file.Value, File.ReadAllBytes(file.Key));
    }

    [Fact] public async Task UpdateFailureRestoresOldVersionAndBytes()
    {
        using var f = new Fixture(); await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        string path = Distribution.PluginRoot + "FM27Access.Plugin.dll", original = File.ReadAllText(Distribution.Target(f.Game, path));
        Fixture.Write(f.Staged, path, "new version"); var next = f.Build("0.2.0");
        await Assert.ThrowsAsync<IOException>(() => f.Service(_ => throw new IOException("fixture failure")).InstallAsync(f.Game, f.Staged, next, null, default));
        Assert.Equal("0.1.0", new InstallationStateService().Read(f.Game)!.Version); Assert.Equal(original, File.ReadAllText(Distribution.Target(f.Game, path)));
    }
    [Fact] public async Task CancellationDuringApplyRestoresInstallation()
    {
        using var f = new Fixture(); using var ct = new CancellationTokenSource();
        await Assert.ThrowsAsync<OperationCanceledException>(() => f.Service(i => { if (i == 2) ct.Cancel(); }).InstallAsync(f.Game, f.Staged, f.Manifest, null, ct.Token));
        Assert.Null(new InstallationStateService().Read(f.Game));
        Assert.False(File.Exists(Distribution.Target(f.Game, "winhttp.dll")));
    }
    [Fact] public async Task UnmanagedCollisionFailsBeforeAnyWrites()
    {
        using var f = new Fixture(); Fixture.Write(f.Game, Distribution.PluginRoot + "FM27Access.Host.dll", "source receipt owned");
        await Assert.ThrowsAsync<IOException>(() => f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
        Assert.False(File.Exists(Distribution.Target(f.Game, "winhttp.dll")));
        Assert.Equal("source receipt owned", File.ReadAllText(Distribution.Target(f.Game, Distribution.PluginRoot + "FM27Access.Host.dll")));
    }
    [Fact] public async Task IdenticalExternalLoaderIsReusedWithoutOwnership()
    {
        using var f = new Fixture(); File.Copy(Distribution.Target(f.Staged, "winhttp.dll"), Distribution.Target(f.Game, "winhttp.dll"));
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        Assert.False(new InstallationStateService().Read(f.Game)!.Files.Single(p => p.Path == "winhttp.dll").Owned);
    }
    [Fact] public async Task MismatchedLoaderRefusedAndModifiedModPreservedOnUninstall()
    {
        using var f = new Fixture(); Fixture.Write(f.Game, "winhttp.dll", "foreign loader");
        await Assert.ThrowsAsync<IOException>(() => f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
        File.Delete(Distribution.Target(f.Game, "winhttp.dll")); await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        Fixture.Write(f.Game, Distribution.PluginRoot + "FM27Access.Plugin.dll", "modified");
        await Assert.ThrowsAsync<IOException>(() => f.Service().UninstallAsync(f.Game, null, default));
        Assert.NotNull(new InstallationStateService().Read(f.Game));
    }
    [Fact] public async Task ModifiedLoggingIsPreserved()
    {
        using var f = new Fixture(); await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        Fixture.Write(f.Game, "BepInEx/config/BepInEx.cfg", "player changed configuration");
        await f.Service().UninstallAsync(f.Game, null, default);
        Assert.Equal("player changed configuration", File.ReadAllText(Distribution.Target(f.Game, "BepInEx/config/BepInEx.cfg")));
    }
    [Fact] public async Task UpdateAfterPlayerConfigChangeRestoresPlayersLatestBytes()
    {
        using var f = new Fixture(); await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        const string changed = "[Other]\nUserSetting = new preference\n";
        Fixture.Write(f.Game, "BepInEx/config/BepInEx.cfg", changed);
        await f.Service().InstallAsync(f.Game, f.Staged, f.Build("0.2.0"), null, default);
        await f.Service().UninstallAsync(f.Game, null, default);
        Assert.Equal(changed, File.ReadAllText(Distribution.Target(f.Game, "BepInEx/config/BepInEx.cfg")));
    }
    [Fact] public async Task ProductionDefaultsDisableConsoleBeforeFirstLaunch()
    {
        using var f = new Fixture();
        var manifest = f.Manifest;
        await f.Service().InstallAsync(f.Game, f.Staged, manifest, null, default);
        string cfg = File.ReadAllText(Distribution.Target(f.Game, "BepInEx/config/BepInEx.cfg"));
        Assert.Equal(BepInExService.LoggingText(""), cfg);
        Assert.DoesNotContain(new InstallationStateService().Read(f.Game)!.Files, f => f.Kind == "config");
    }
    [Fact] public async Task NativeApiFailureRollsBackCompletePayload()
    {
        using var f = new Fixture();
        var service = new InstallationService(_ => { }, _ => { }, validateFinal: (_, _) => throw new InvalidDataException("Incompatible native API fixture"));
        await Assert.ThrowsAsync<InvalidDataException>(() => service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
        Assert.Null(new InstallationStateService().Read(f.Game));
        Assert.False(File.Exists(Distribution.Target(f.Game, Distribution.PluginRoot + "FM27Access.Host.dll")));
    }
    [Theory]
    [InlineData("files")]
    [InlineData("item")]
    [InlineData("path")]
    [InlineData("kind")]
    public void DamagedReceiptIsReportedBeforeAnyFileChanges(string failure)
    {
        using var f = new Fixture();
        var state = new InstallationStateService();
        var path = InstallationStateService.StatePath(f.Game, "installation.json");
        var item = new InstalledFile(Distribution.PluginRoot + "FM27Access.Plugin.dll", new string('0', 64), "mod", true);
        InstalledFile[] files = failure switch
        {
            "files" => null!,
            "item" => [null!],
            "path" => [item with { Path = null! }],
            _ => [item with { Kind = null! }]
        };
        Distribution.Save(path, new InstallationReceipt(1, "0.10.0", files, DateTimeOffset.UnixEpoch));
        var before = File.ReadAllBytes(path);
        Assert.Throws<InvalidDataException>(() => state.Read(f.Game));
        Assert.Equal(before, File.ReadAllBytes(path));
    }

    [Theory]
    [InlineData("item")]
    [InlineData("path")]
    [InlineData("kind")]
    public void MalformedPackageEntryIsRejectedAsInvalidData(string failure)
    {
        using var f = new Fixture();
        var item = f.Manifest.Files[0];
        var malformed = failure switch
        {
            "item" => null!,
            "path" => item with { Path = null! },
            _ => item with { Kind = null! }
        };
        var manifest = f.Manifest with { Files = [malformed, .. f.Manifest.Files[1..]] };
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(manifest));
    }

    [Theory]
    [InlineData("entries")]
    [InlineData("item")]
    [InlineData("path")]
    [InlineData("backup")]
    public async Task DamagedJournalRemainsAvailableForRecovery(string failure)
    {
        using var f = new Fixture();
        var path = InstallationStateService.StatePath(f.Game, "journal.json");
        var item = new JournalEntry(Distribution.PluginRoot + "FM27Access.Plugin.dll", null, new string('0', 64), "transaction/0.bin");
        JournalEntry[] entries = failure switch
        {
            "entries" => null!,
            "item" => [null!],
            "path" => [item with { Path = null! }],
            _ => [item with { Backup = null! }]
        };
        Distribution.Save(path, new TransactionJournal(1, "applying", null, null, entries));
        var before = File.ReadAllBytes(path);
        await Assert.ThrowsAsync<InvalidDataException>(() => f.Service().RecoverAsync(f.Game, default));
        Assert.Equal(before, File.ReadAllBytes(path));
        Assert.Equal("other mod", File.ReadAllText(Distribution.Target(f.Game, "BepInEx/plugins/UserMod/mod.dll")));
    }

    [Theory]
    [InlineData("missing", true)]
    [InlineData("missing", false)]
    [InlineData("contradiction", true)]
    [InlineData("contradiction", false)]
    [InlineData("hash", true)]
    [InlineData("hash", false)]
    public async Task CorruptLoggingStatePreservesConfigAndOwnership(string failure, bool update)
    {
        using var f = new Fixture();
        const string config = "BepInEx/config/BepInEx.cfg";
        Fixture.Write(f.Game, config, "[Logging.Console]\r\nEnabled = true\r\n");
        var service = f.Service();
        await service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        var path = InstallationStateService.StatePath(f.Game, "logging.json");
        var log = Distribution.Read<LoggingReceipt>(path);
        Distribution.Save(path, failure switch
        {
            "missing" => log with { Original = null! },
            "contradiction" => log with { Existed = false },
            _ => log with { AppliedHash = "invalid" }
        });
        var files = Directory.EnumerateFiles(f.Game, "*", SearchOption.AllDirectories).ToDictionary(p => p, File.ReadAllBytes);
        var error = await Record.ExceptionAsync(() => update
            ? service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default)
            : service.UninstallAsync(f.Game, null, default));
        Assert.Equal(files.Count, Directory.EnumerateFiles(f.Game, "*", SearchOption.AllDirectories).Count());
        foreach (var file in files) Assert.Equal(file.Value, File.ReadAllBytes(file.Key));
        Assert.IsType<InvalidDataException>(error);
    }

    [Theory]
    [InlineData("duplicate")]
    [InlineData("empty")]
    [InlineData("backup")]
    public async Task InconsistentRecoveryStatePreservesTheJournalAndFiles(string failure)
    {
        using var f = new Fixture();
        string relative = Distribution.PluginRoot + "FM27Access.Plugin.dll";
        Fixture.Write(f.Game, relative, "partial write");
        Fixture.Write(f.Game, ".fm27access/transaction/0.bin", "previous");
        string target = Distribution.Target(f.Game, relative);
        var item = new JournalEntry(relative, Distribution.Hash(InstallationStateService.StatePath(f.Game, "transaction/0.bin")),
            Distribution.Hash(target), "transaction/0.bin");
        JournalEntry[] entries = failure switch
        {
            "duplicate" => [item, item],
            "empty" => [],
            _ => [item with { Backup = "transaction/1.bin" }]
        };
        var path = InstallationStateService.StatePath(f.Game, "journal.json");
        Distribution.Save(path, new TransactionJournal(1, "applying", null, null, entries));
        var before = File.ReadAllBytes(path);
        var error = await Record.ExceptionAsync(() => f.Service().RecoverAsync(f.Game, default));
        Assert.Equal("partial write", File.ReadAllText(target));
        Assert.Equal(before, File.ReadAllBytes(path));
        Assert.IsType<InvalidDataException>(error);
    }

    [Theory]
    [InlineData("install")]
    [InlineData("remove")]
    [InlineData("recover")]
    public async Task TransactionsPreserveUnrelatedScratchFiles(string operation)
    {
        using var f = new Fixture();
        const string config = "BepInEx/config/BepInEx.cfg";
        const string original = "[Logging.Console]\r\nEnabled = true\r\n";
        const string foreign = "unrelated bytes";
        Fixture.Write(f.Game, config, original);
        Fixture.Write(f.Game, ".fm27access/logging-restore.cfg", foreign);
        Fixture.Write(f.Game, ".fm27access/recovery-tmp.bin", foreign);
        if (operation == "install") Fixture.Write(f.Staged, "logging-production.cfg", foreign);
        var service = f.Service();
        await service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        if (operation == "remove")
        {
            await service.UninstallAsync(f.Game, null, default);
            Assert.Equal(original, File.ReadAllText(Distribution.Target(f.Game, config)));
        }
        if (operation == "recover")
        {
            string file = Distribution.PluginRoot + "FM27Access.Plugin.dll";
            string before = Distribution.Hash(Distribution.Target(f.Game, file));
            Fixture.Write(f.Staged, file, "replacement");
            f.Build("0.2.0");
            var interrupted = new InstallationService(_ => { }, _ => { },
                validateFinal: (_, _) => throw new IOException("Interrupted update"));
            await Assert.ThrowsAsync<IOException>(() => interrupted.InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
            Assert.Equal(before, Distribution.Hash(Distribution.Target(f.Game, file)));
        }
        var expected = operation switch
        {
            "install" => Path.Combine(f.Staged, "logging-production.cfg"),
            "remove" => InstallationStateService.StatePath(f.Game, "logging-restore.cfg"),
            _ => InstallationStateService.StatePath(f.Game, "recovery-tmp.bin")
        };
        Assert.True(File.Exists(expected));
        Assert.Equal(foreign, File.ReadAllText(expected));
        Assert.Empty(Directory.EnumerateFiles(f.Root, ".fm27access-*.tmp", SearchOption.AllDirectories));
        Assert.Equal("private save", File.ReadAllText(Distribution.Target(f.Game, "saves/career.fm")));
        Assert.Equal("other mod", File.ReadAllText(Distribution.Target(f.Game, "BepInEx/plugins/UserMod/mod.dll")));
    }

    [Fact] public async Task RecoveryRestoresInterruptedDurableJournal()
    {
        using var f = new Fixture(); string relative = Distribution.PluginRoot + "FM27Access.Plugin.dll";
        Fixture.Write(f.Game, relative, "partial write"); Fixture.Write(f.Game, ".fm27access/transaction/0.bin", "previous");
        var entry = new JournalEntry(relative, Distribution.Hash(InstallationStateService.StatePath(f.Game, "transaction/0.bin")), Distribution.Hash(Distribution.Target(f.Game, relative)), "transaction/0.bin");
        Distribution.Save(InstallationStateService.StatePath(f.Game, "journal.json"), new TransactionJournal(1, "applying", null, null, [entry]));
        await f.Service().RecoverAsync(f.Game, default);
        Assert.Equal("previous", File.ReadAllText(Distribution.Target(f.Game, relative)));
    }
    [Fact] public async Task RecoveryConflictPreservesUserChangesAndJournal()
    {
        using var f = new Fixture(); string relative = Distribution.PluginRoot + "FM27Access.Plugin.dll";
        Fixture.Write(f.Game, relative, "player changed after crash");
        Distribution.Save(InstallationStateService.StatePath(f.Game, "journal.json"), new TransactionJournal(1, "applying", null, null, [new(relative, null, new string('A', 64), "transaction/0.bin")]));
        await Assert.ThrowsAsync<IOException>(() => f.Service().RecoverAsync(f.Game, default));
        Assert.True(File.Exists(InstallationStateService.StatePath(f.Game, "journal.json")));
        Assert.Equal("player changed after crash", File.ReadAllText(Distribution.Target(f.Game, relative)));
    }
    [Fact] public async Task RecoveryBeforeFirstMutationCleansPartialBackupsOnly()
    {
        using var f = new Fixture(); Fixture.Write(f.Game, ".fm27access/transaction/0.bin", "partial backup");
        Distribution.Save(InstallationStateService.StatePath(f.Game, "journal.json"), new TransactionJournal(1, "preparing", null, null, []));
        await f.Service().RecoverAsync(f.Game, default);
        Assert.False(Directory.Exists(InstallationStateService.StatePath(f.Game, "transaction")));
        Assert.Equal("other mod", File.ReadAllText(Distribution.Target(f.Game, "BepInEx/plugins/UserMod/mod.dll")));
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        Assert.NotNull(new InstallationStateService().Read(f.Game));
    }
    [Fact] public async Task SimultaneousInstallBlocked()
    {
        using var f = new Fixture(); string path = InstallationStateService.StatePath(f.Game, "operation.lock"); Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        using var lease = new FileStream(path, FileMode.Create, FileAccess.ReadWrite, FileShare.None);
        await Assert.ThrowsAsync<IOException>(() => f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
    }
    [Theory]
    [InlineData("first")]
    [InlineData("last")]
    [InlineData("mixed-existing")]
    [InlineData("hash")]
    public async Task InterruptedExtractionPreservesOnlyEarlierFiles(string failure)
    {
        using var f = new Fixture();
        string dest = Path.Combine(f.Root, "extract");
        Fixture.Write(dest, "keep.txt", "previous");
        var manifest = f.Manifest;
        var last = manifest.Files[^1];
        if (failure == "mixed-existing") Fixture.Write(dest, last.Path, "existing");
        if (failure == "hash")
            manifest = manifest with { Files = [.. manifest.Files[..^1], last with { Sha256 = new string('0', 64) }] };

        using var cancel = new CancellationTokenSource();
        var progress = new ExtractionProgress(p =>
        {
            if ((failure == "first" && p.Completed == 1) || (failure == "last" && p.Completed == p.Total))
                cancel.Cancel();
        });
        var operation = () => InstallationService.ExtractAsync(f.Zip, dest, manifest, progress, cancel.Token);
        if (failure == "mixed-existing") await Assert.ThrowsAnyAsync<IOException>(operation);
        else if (failure == "hash") await Assert.ThrowsAsync<InvalidDataException>(operation);
        else await Assert.ThrowsAnyAsync<OperationCanceledException>(operation);
        Assert.Equal("previous", File.ReadAllText(Path.Combine(dest, "keep.txt")));
        Assert.Equal(failure == "mixed-existing" ? 2 : 1, Directory.GetFiles(dest, "*", SearchOption.AllDirectories).Length);
        if (failure == "mixed-existing") Assert.Equal("existing", File.ReadAllText(Distribution.Target(dest, last.Path)));
        else
        {
            await InstallationService.ExtractAsync(f.Zip, dest, f.Manifest, null, default);
            Assert.Equal(f.Manifest.Files.Length + 1, Directory.GetFiles(dest, "*", SearchOption.AllDirectories).Length);
        }
    }

    private sealed class ExtractionProgress(Action<OperationProgress> callback) : IProgress<OperationProgress>
    {
        public void Report(OperationProgress progress) => callback(progress);
    }

    [Fact] public async Task ValidPackageExtractsAndDamagedPackageFails()
    {
        using var f = new Fixture(); string dest = Path.Combine(f.Root, "extracted");
        await InstallationService.ExtractAsync(f.Zip, dest, f.Manifest, null, default);
        Assert.Equal(f.Manifest.Files.Length, Directory.GetFiles(dest, "*", SearchOption.AllDirectories).Length);
        await File.AppendAllTextAsync(f.Zip, "corruption");
        await Assert.ThrowsAsync<InvalidDataException>(() => InstallationService.ExtractAsync(f.Zip, Path.Combine(f.Root, "bad"), f.Manifest, null, default));
    }
    [Theory]
    [InlineData("../outside.dll")][InlineData("/root.dll")][InlineData("C:/escape.dll")][InlineData("BepInEx\\plugins\\evil.dll")]
    [InlineData("BepInEx/plugins/FM27Access/file.dll:stream")][InlineData("BepInEx/plugins/FM27Access/CON.dll")][InlineData("BepInEx/plugins/FM27Access/name. ")]
    public void UnsafePathsRejected(string value) => Assert.Throws<InvalidDataException>(() => Distribution.Relative(value));
    [Fact] public async Task ZipTraversalRejectedEvenWithValidArchiveChecksum()
    {
        using var f = new Fixture(); using (var z = ZipFile.Open(f.Zip, ZipArchiveMode.Update)) { var e = z.CreateEntry("../escape"); using var w = new StreamWriter(e.Open()); w.Write("bad"); }
        var manifest = f.Manifest with { PackageSha256 = Distribution.Hash(f.Zip), PackageSize = new FileInfo(f.Zip).Length };
        await Assert.ThrowsAsync<InvalidDataException>(() => InstallationService.ExtractAsync(f.Zip, Path.Combine(f.Root, "bad"), manifest, null, default));
        Assert.False(File.Exists(Path.Combine(f.Root, "escape")));
    }
    [Fact] public void ManifestRejectsUnknownSchemaMissingFilesAndProtectedData()
    {
        using var f = new Fixture();
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(f.Manifest with { Schema = 2 }));
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(f.Manifest with { Files = [] }));
        Assert.Throws<InvalidDataException>(() => Distribution.Validate(f.Manifest with { Files = [.. f.Manifest.Files, new(Distribution.PluginRoot + "bookmarks.json", new string('0', 64), 0, "mod")] }));
    }
    [Theory][InlineData(false)][InlineData(true)]
    public async Task DuplicateAndLinkedEntriesAreRejectedWithValidArchiveHash(bool link)
    {
        using var f = new Fixture();
        using (var zip = ZipFile.Open(f.Zip, ZipArchiveMode.Update))
        {
            var entry = zip.CreateEntry(f.Manifest.Files[0].Path);
            if (link) entry.ExternalAttributes = unchecked((int)0xA1FF0000);
            using var output = new StreamWriter(entry.Open()); output.Write("unsafe duplicate or link");
        }
        var manifest = f.Manifest with { PackageSha256 = Distribution.Hash(f.Zip), PackageSize = new FileInfo(f.Zip).Length };
        await Assert.ThrowsAsync<InvalidDataException>(() => InstallationService.ExtractAsync(f.Zip, Path.Combine(f.Root, "bad-entry"), manifest, null, default));
    }
    [Theory][InlineData("install", null, "0.1.0")][InlineData("update", "0.1.0", "0.2.0")][InlineData("repair", "0.2.0", "0.2.0")][InlineData("downgrade", "1.0.0", "0.2.0")]
    public void VersionActions(string action, string? installed, string selected) => Assert.Equal(action, InstallationStateService.Action(installed, selected));
    [Fact] public void SemanticOrderingAndPrereleases()
    {
        var versions = new[] { "1.0.0-alpha.2", "1.0.0", "1.0.0-alpha.10", "0.10.0", "0.2.0" };
        Assert.Equal(new[] { "0.2.0", "0.10.0", "1.0.0-alpha.2", "1.0.0-alpha.10", "1.0.0" }, versions.OrderBy(SemVersion.Parse));
        Assert.Throws<InvalidDataException>(() => SemVersion.Parse("1.0.0-01"));
    }
    [Theory]
    [InlineData("1.0.0\n")]
    [InlineData("1.2\u0661.3")]
    [InlineData("2147483648.0.0")]
    [InlineData("1.0.99999999999999999999")]
    [InlineData(null)]
    public void SemanticVersionRejectsMalformedComponents(string? version)
        => Assert.Throws<InvalidDataException>(() => SemVersion.Parse(version!));
    [Theory]
    [InlineData("invalid-utf8")]
    [InlineData("utf16")]
    [InlineData("utf16be")]
    [InlineData("utf32")]
    [InlineData("utf32be")]
    [InlineData("utf8-bom")]
    public async Task InstallerProtectsExistingConfigurationEncoding(string encoding)
    {
        using var f = new Fixture();
        const string relative = "BepInEx/config/BepInEx.cfg";
        var path = Distribution.Target(f.Game, relative);
        const string text = "[Other]\r\nCity = São Paulo\r\n[Logging.Console]\r\nEnabled = true\r\n";
        Fixture.Write(f.Game, relative, text);
        var format = encoding switch
        {
            "utf16" => Encoding.Unicode,
            "utf16be" => Encoding.BigEndianUnicode,
            "utf32" => Encoding.UTF32,
            "utf32be" => new UTF32Encoding(true, true),
            "utf8-bom" => new UTF8Encoding(true),
            _ => new UTF8Encoding(false)
        };
        var original = format.GetPreamble().Concat(format.GetBytes(text)).ToArray();
        if (encoding == "invalid-utf8") original = [.. original, 0xFF];
        File.WriteAllBytes(path, original);
        var service = f.Service();
        if (encoding == "invalid-utf8")
        {
            await Assert.ThrowsAsync<InvalidDataException>(() => service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default));
            Assert.False(File.Exists(InstallationStateService.StatePath(f.Game, "installation.json")));
        }
        else
        {
            await service.InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
            Assert.Equal(BepInExService.LoggingText(text), File.ReadAllText(path));
            Assert.Equal(format.GetPreamble().Concat(format.GetBytes(BepInExService.LoggingText(text))).ToArray(), File.ReadAllBytes(path));
            await service.UninstallAsync(f.Game, null, default);
        }
        Assert.Equal(original, File.ReadAllBytes(path));
    }

    [Fact] public void LoggingProfilePreservesOtherSettingsAndRefusesAmbiguity()
    {
        string value = BepInExService.LoggingText("[Other]\nSetting = true\n");
        Assert.Contains("Setting = true", value); Assert.Contains("Fatal, Error, Warning", value); Assert.Contains("Enabled = false", value);
        Assert.Throws<InvalidDataException>(() => BepInExService.LoggingText("[Logging.Console]\n[Logging.Console]\n"));
    }

    [Theory]
    [InlineData("\uFEFF", "")]
    [InlineData("", "  ")]
    [InlineData("\uFEFF", "\t")]
    public async Task LoggingProfileKeepsOneSettingPerSection(string prefix, string indent)
    {
        using var f = new Fixture();
        string relative = "BepInEx/config/BepInEx.cfg";
        var original = prefix + "[Logging.Console]\r\n" + indent + "Enabled = true\r\n"
            + indent + "[Logging.Disk]\r\n" + indent + "Enabled = false\r\n"
            + indent + "LogLevels = Error\r\n[Other]\r\nKeep = São Paulo\r\n";
        Fixture.Write(f.Game, relative, original);
        var file = Distribution.Target(f.Game, relative);
        var before = File.ReadAllBytes(file);
        await f.Service().InstallAsync(f.Game, f.Staged, f.Manifest, null, default);
        string updated = Encoding.UTF8.GetString(File.ReadAllBytes(file));
        var expected = original.Replace("Enabled = true", "Enabled = false")
            .Replace("Enabled = false\r\n" + indent + "LogLevels = Error",
                "Enabled = true\r\n" + indent + "LogLevels = Fatal, Error, Warning");
        Assert.Equal(expected, updated);
        Assert.Equal(updated, BepInExService.LoggingText(updated));
        await f.Service().UninstallAsync(f.Game, null, default);
        Assert.Equal(before, File.ReadAllBytes(file));
    }

    [Fact] public void LoggingProfileRejectsIndentedDuplicates()
    {
        Assert.Throws<InvalidDataException>(() => BepInExService.LoggingText("[Logging.Console]\nEnabled = true\n  Enabled = false\n"));
        Assert.Throws<InvalidDataException>(() => BepInExService.LoggingText("\uFEFF[Logging.Disk]\n  [Logging.Disk]\n"));
    }
}

public sealed class OnlineTests
{
    private sealed class Handler(Func<HttpRequestMessage, HttpResponseMessage> send) : HttpMessageHandler
    { protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage r, CancellationToken ct) => Task.FromResult(send(r)); }
    [Theory][InlineData("http://github.com/file")][InlineData("https://evil.invalid/file")][InlineData("https://github.com/attacker/repo/releases/download/v1/file")]
    [InlineData("https://api.github.com/repos/attacker/repo/releases")]
    public void ForeignOriginsRejected(string uri) => Assert.Throws<InvalidDataException>(() => DownloadService.ValidateOrigin(new(uri)));
    [Fact] public async Task ChecksumFailureAndUnsafeRedirectLeaveNoDownload()
    {
        using var f = new Fixture(); string target = Path.Combine(f.Root, "download");
        using (var d = new DownloadService(new Handler(_ => new(HttpStatusCode.OK) { Content = new StringContent("corrupt") })))
            await Assert.ThrowsAsync<InvalidDataException>(() => d.DownloadAsync(new("https://api.github.com/repos/" + Distribution.Repository + "/releases"), target, 1000, new string('0', 64), null, null, default));
        using (var d = new DownloadService(new Handler(_ => { var r = new HttpResponseMessage(HttpStatusCode.Redirect); r.Headers.Location = new("https://evil.invalid/file"); return r; })))
            await Assert.ThrowsAsync<InvalidDataException>(() => d.DownloadAsync(new("https://api.github.com/repos/" + Distribution.Repository + "/releases"), target, 1000, null, null, null, default));
        Assert.False(File.Exists(target)); Assert.False(File.Exists(target + ".part"));
    }
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task FailedDownloadPreservesExistingPartialAndLastGoodFile(bool responseOk)
    {
        using var f = new Fixture();
        var target = Path.Combine(f.Root, "download");
        var part = target + ".part";
        File.WriteAllText(target, "prior download");
        File.WriteAllText(part, "previous partial");
        using var download = new DownloadService(new Handler(_ => new(responseOk ? HttpStatusCode.OK : HttpStatusCode.ServiceUnavailable)
            { Content = new StringContent("incoming") }));
        var uri = new Uri("https://api.github.com/repos/" + Distribution.Repository + "/releases");
        var operation = () => download.DownloadAsync(uri, target, 1000, null, null, null, default);
        if (responseOk) await Assert.ThrowsAnyAsync<IOException>(operation);
        else await Assert.ThrowsAsync<HttpRequestException>(operation);
        Assert.Equal("previous partial", File.ReadAllText(part));
        Assert.Equal("prior download", File.ReadAllText(target));
    }

    [Fact]
    public async Task CancelledDownloadRemovesOnlyItsOwnPartialFile()
    {
        using var f = new Fixture();
        var target = Path.Combine(f.Root, "download");
        File.WriteAllText(target, "prior download");
        using var cancel = new CancellationTokenSource();
        using var download = new DownloadService(new Handler(_ => new(HttpStatusCode.OK)
            { Content = new StringContent("incoming") }));
        var uri = new Uri("https://api.github.com/repos/" + Distribution.Repository + "/releases");
        var progress = new InlineProgress(_ => cancel.Cancel());
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => download.DownloadAsync(uri, target, 1000, null, null, progress, cancel.Token));
        Assert.False(File.Exists(target + ".part"));
        Assert.Equal("prior download", File.ReadAllText(target));
    }

    private sealed class InlineProgress(Action<OperationProgress> report) : IProgress<OperationProgress>
    {
        public void Report(OperationProgress progress) => report(progress);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task GuideRefreshDoesNotTouchAnEarlierStagingFile(bool online)
    {
        using var f = new Fixture();
        var file = Path.Combine(f.Root, "FM27Access-UserGuide.html");
        File.WriteAllText(file, "previous guide");
        File.WriteAllText(file + ".download", "earlier staging");
        const string html = "<!doctype html><title>FM27 Access</title>";
        using var download = new DownloadService(new Handler(_ => online
            ? new(HttpStatusCode.OK) { Content = new StringContent(html) }
            : throw new HttpRequestException("offline")));
        var result = await new DocumentationService(download, f.Root).GetAsync(default);
        Assert.Equal(online, result.Online);
        Assert.Equal(online ? html : "previous guide", File.ReadAllText(result.Path));
        Assert.Equal("earlier staging", File.ReadAllText(file + ".download"));
        Assert.Empty(Directory.EnumerateFiles(f.Root, "*.part"));
        Assert.Empty(Directory.EnumerateFiles(f.Root, "*.download-*"));
    }

    [Fact]
    public async Task InvalidGuideLeavesThePreviousGuideAndNoNewStagingFiles()
    {
        using var f = new Fixture();
        var file = Path.Combine(f.Root, "FM27Access-UserGuide.html");
        File.WriteAllText(file, "previous guide");
        using var download = new DownloadService(new Handler(_ => new(HttpStatusCode.OK)
            { Content = new StringContent("incomplete guide") }));
        await Assert.ThrowsAsync<InvalidDataException>(() => new DocumentationService(download, f.Root).GetAsync(default));
        Assert.Equal("previous guide", File.ReadAllText(file));
        Assert.Empty(Directory.EnumerateFiles(f.Root, "*.download-*"));
    }

    [Theory]
    [InlineData("not json")]
    [InlineData("null")]
    [InlineData("{}")]
    [InlineData("[null]")]
    [InlineData("[{}]")]
    [InlineData("[{\"draft\":false,\"tag_name\":\"v0.10.0\",\"assets\":{}}]")]
    public async Task BrokenCatalogResponseKeepsTheLastGoodCatalog(string response)
    {
        using var f = new Fixture();
        var file = Path.Combine(f.Root, "releases.json");
        var version = "0.10.0";
        var url = "https://github.com/" + Distribution.Repository + "/releases/download/v" + version + "/";
        var manifest = new ReleaseAsset("FM27Access-Manifest.json", new Uri(url + "FM27Access-Manifest.json"), 100, null);
        var package = new ReleaseAsset("FM27Access-v0.10.0.zip", new Uri(url + "FM27Access-v0.10.0.zip"), 200, null);
        var cached = new ReleaseCatalog([new(version, "v" + version, DateTimeOffset.UnixEpoch, "notes", false, manifest, package)],
            true, DateTimeOffset.UnixEpoch);
        Distribution.Save(file, cached);
        var before = File.ReadAllBytes(file);
        using var download = new DownloadService(new Handler(_ => new(HttpStatusCode.OK) { Content = new StringContent(response) }));
        var result = await new GitHubReleaseService(download, f.Root).GetAsync(default);
        Assert.False(result.Online);
        Assert.Equal(cached.Checked, result.Checked);
        Assert.Equal(cached.Releases.Single(), result.Releases.Single());
        Assert.Equal(before, File.ReadAllBytes(file));
        Assert.Equal([file], Directory.GetFiles(f.Root, "*.json"));
    }

    [Fact]
    public async Task BrokenCatalogWithoutCacheReportsInvalidData()
    {
        using var f = new Fixture();
        using var download = new DownloadService(new Handler(_ => new(HttpStatusCode.OK) { Content = new StringContent("[{}]") }));
        await Assert.ThrowsAsync<InvalidDataException>(() => new GitHubReleaseService(download, f.Root).GetAsync(default));
        Assert.Empty(Directory.GetFiles(f.Root, "*.json"));
    }

    [Fact]
    public async Task CancelledCatalogRequestDoesNotReturnTheCache()
    {
        using var f = new Fixture();
        Distribution.Save(Path.Combine(f.Root, "releases.json"), new ReleaseCatalog([], true, DateTimeOffset.UnixEpoch));
        using var cancel = new CancellationTokenSource();
        using var download = new DownloadService(new Handler(_ =>
        {
            cancel.Cancel();
            throw new OperationCanceledException(cancel.Token);
        }));
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => new GitHubReleaseService(download, f.Root).GetAsync(cancel.Token));
    }

    [Fact] public async Task EmptyOfficialCatalogAndOfflineCacheAreDistinct()
    {
        using var f = new Fixture(); using var d = new DownloadService(new Handler(_ => new(HttpStatusCode.OK) { Content = new StringContent("[]") }));
        var catalog = await new GitHubReleaseService(d, f.Root).GetAsync(default);
        Assert.True(catalog.Online); Assert.Empty(catalog.Releases);
        using var offline = new DownloadService(new Handler(_ => throw new HttpRequestException("offline")));
        var cached = await new GitHubReleaseService(offline, f.Root).GetAsync(default);
        Assert.False(cached.Online); Assert.Equal(catalog.Checked, cached.Checked);
    }
    [Fact] public async Task OfficialVersionsSortSemanticallyAndDoNotTreatBuildsAsPublicReleases()
    {
        using var f = new Fixture();
        object Release(string version, bool draft = false) => new {
            tag_name = "v" + version, draft, prerelease = false, published_at = "2026-11-15T12:00:00Z", body = "Release notes",
            assets = new[] { "FM27Access-Manifest.json", $"FM27Access-v{version}.zip" }.Select(name => new {
                name, browser_download_url = $"https://github.com/{Distribution.Repository}/releases/download/v{version}/{name}", size = 100L, digest = (string?)null }) };
        string json = JsonSerializer.Serialize(new[] { Release("0.2.0"), Release("0.10.0"), Release("1.0.0-beta.1"),
            Release("2.0.0", true), Release("build-101"), Release("1.2\u0661.3"), Release("5.0.0\n"), Release("2147483648.0.0") });
        using var download = new DownloadService(new Handler(_ => new(HttpStatusCode.OK) { Content = new StringContent(json) }));
        var result = await new GitHubReleaseService(download, f.Root).GetAsync(default);
        Assert.Equal(new[] { "1.0.0-beta.1", "0.10.0", "0.2.0" }, result.Releases.Select(r => r.Version));
        Assert.True(result.Releases[0].Prerelease);
        Assert.Equal("0.10.0", result.Releases.First(r => !r.Prerelease).Version);
    }
    [Theory]
    [InlineData("null")]
    [InlineData("[]")]
    [InlineData("{\"DisplayName\":42}")]
    [InlineData("{\"DisplayName\":\"Football Manager 27\",\"InstallLocation\":false}")]
    [InlineData("{\"DisplayName\":\"Football Manager 27\",\"InstallLocation\":\"  \"}")]
    public void DamagedEpicManifestDoesNotHideAValidInstallation(string invalid)
    {
        using var f = new Fixture();
        var library = Path.Combine(f.Root, "biblioteca São Paulo");
        Directory.CreateDirectory(library);
        File.WriteAllText(Path.Combine(library, "invalid.item"), invalid);
        File.WriteAllText(Path.Combine(library, "valid.item"),
            JsonSerializer.Serialize(new { DisplayName = "Football Manager 27", InstallLocation = f.Game }));

        Assert.Equal([f.Game], GameDiscoveryService.EpicPaths(library));
    }

    [Fact] public void EpicManifestPathsAreReadFromLauncherMetadata()
    {
        using var f = new Fixture(); File.WriteAllText(Path.Combine(f.Root, "game.item"), JsonSerializer.Serialize(new { DisplayName = "Football Manager 27", InstallLocation = f.Game }));
        File.WriteAllText(Path.Combine(f.Root, "unrelated.item"), "{\"DisplayName\":\"Other game\",\"InstallLocation\":\"C:/other\"}");
        Assert.Equal([f.Game], GameDiscoveryService.EpicPaths(f.Root));
    }
    [Fact] public void XboxGamingRootFindsConfiguredDriveContent()
    {
        using var f = new Fixture();
        string root = Path.Combine(f.Root, "Games/FM/Content"); Directory.CreateDirectory(root);
        File.WriteAllText(Path.Combine(root, "MicrosoftGame.config"), "<Game><Identity Name=\"SportsInteractive.FootballManager27\" /></Game>");
        File.WriteAllBytes(Path.Combine(f.Root, ".GamingRoot"), [.. Encoding.ASCII.GetBytes("RGBX"), 1, 0, 0, 0, .. Encoding.Unicode.GetBytes("Games\0")]);
        Assert.Equal([Path.GetFullPath(root)], GameDiscoveryService.XboxDrivePaths(f.Root));
    }
}
