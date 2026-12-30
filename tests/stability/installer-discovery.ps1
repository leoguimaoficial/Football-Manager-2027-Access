$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer.Core/GameDiscoveryService.cs')
$work = Join-Path $root ('artifacts/installer-discovery-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('        if (OperatingSystem.IsWindows())')
$end = $source.IndexOf('        return result;', $start)
if ($start -lt 0 -or $end -lt 0) { throw 'Cannot isolate registry and drive enumeration.' }
$source = $source.Substring(0, $start) + @'
        DiscoverPaths(() => InstallationInspector.DiscoverSteam(Program.Steam), "Steam");
        DiscoverPaths(() => EpicPaths(Program.Epic), "Epic");
        DiscoverPaths(() => XboxDrivePaths(Program.Xbox), "Xbox");
        Add(Program.Manual, "Xbox");
'@ + [Environment]::NewLine + $source.Substring($end)
$source = $source.Replace('namespace FM27Access.Installer;', 'using FM27Access.Installer; namespace Isolated;')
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
using System.Text.Json;
using System.Buffers.Binary;
namespace Isolated;
static class Program
{
    static readonly string Root = Path.Combine(AppContext.BaseDirectory, "biblioteca São Paulo");
    public static string Steam => Path.Combine(Root, "Steam");
    public static string Epic => Path.Combine(Root, "Epic");
    public static string Xbox => Path.Combine(Root, "Xbox");
    public static string Manual => Path.Combine(Root, "Registered game");
    static void Write(string path, string text)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, text);
    }
    static void Game(string root)
    {
        Write(Path.Combine(root, "fm.exe"), "fixture");
        Write(Path.Combine(root, "fm_Data/app.info"), "Sports Interactive\nFootball Manager 27\n");
        Write(Path.Combine(root, "fm_Data/globalgamemanagers"), "6000.3.18f1");
        var pe = new byte[256];
        pe[0] = (byte)'M'; pe[1] = (byte)'Z';
        BinaryPrimitives.WriteInt32LittleEndian(pe.AsSpan(60), 128);
        BinaryPrimitives.WriteUInt32LittleEndian(pe.AsSpan(128), 0x4550);
        BinaryPrimitives.WriteUInt16LittleEndian(pe.AsSpan(132), 0x8664);
        File.WriteAllBytes(Path.Combine(root, "GameAssembly.dll"), pe);
        var metadata = new byte[8];
        BinaryPrimitives.WriteUInt32LittleEndian(metadata, 0xFAB11BAF);
        BinaryPrimitives.WriteInt32LittleEndian(metadata.AsSpan(4), 39);
        var file = Path.Combine(root, "fm_Data/il2cpp_data/Metadata/global-metadata.dat");
        Directory.CreateDirectory(Path.GetDirectoryName(file)!);
        File.WriteAllBytes(file, metadata);
    }
    static int Main()
    {
        var steamGame = Path.Combine(Steam, "steamapps/common/FM27");
        var epicGame = Path.Combine(Epic, "valid");
        var xboxGame = Path.Combine(Xbox, "XboxGames/FM27/Content");
        Game(steamGame); Game(epicGame); Game(xboxGame); Game(Manual);
        Write(Path.Combine(xboxGame, "MicrosoftGame.config"),
            "<Game><Identity Name='SportsInteractive.FootballManager27' Version='0.9.9999.0'/></Game>");
        Write(Path.Combine(Steam, "steamapps/appmanifest_1.acf"),
            "\"appid\" \"1\" \"name\" \"Football Manager 27\" \"installdir\" \"FM27\"");
        Write(Path.Combine(Epic, "game.item"), JsonSerializer.Serialize(new { DisplayName = "Football Manager 27", InstallLocation = epicGame }));
        var service = new GameDiscoveryService();
        int failures = 0;
        foreach (string scenario in new[] { "valid", "damaged", "missing", "registered", "manifest" })
        {
            var expected = new[] { steamGame, epicGame, xboxGame, Manual };
            if (scenario == "damaged") Write(Path.Combine(steamGame, "fm_Data/app.info"), "invalid");
            if (scenario == "missing") File.Delete(Path.Combine(epicGame, "fm.exe"));
            if (scenario == "registered") Write(Path.Combine(Manual, "fm_Data/app.info"), "invalid");
            if (scenario == "manifest") Write(Path.Combine(Steam, "steamapps/appmanifest_1.acf"),
                "\"name\" \"Football Manager 27\" \"installdir\" \"../../invalid\"");
            if (scenario != "valid") expected = expected.Where(p => p != steamGame).ToArray();
            if (scenario is "missing" or "registered" or "manifest") expected = expected.Where(p => p != epicGame).ToArray();
            if (scenario is "registered" or "manifest") expected = expected.Where(p => p != Manual).ToArray();
            var diagnostics = new List<string>();
            try
            {
                var found = service.Discover(diagnostics.Add);
                bool ok = found.Select(x => x.Path).SequenceEqual(expected.Select(Path.GetFullPath), StringComparer.OrdinalIgnoreCase)
                    && diagnostics.Count == 4 - expected.Length;
                Console.WriteLine($"scenario={scenario} games={found.Count} diagnostics={diagnostics.Count} pass={ok}");
                if (!ok) failures++;
            }
            catch (Exception e) { Console.WriteLine($"scenario={scenario} error={e.GetType().Name}"); failures++; }
        }
        return failures;
    }
}
'@
Set-Content (Join-Path $work 'Discovery.cs') $source
Set-Content (Join-Path $work 'Fixture.csproj') $project
Set-Content (Join-Path $work 'Program.cs') $program
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
