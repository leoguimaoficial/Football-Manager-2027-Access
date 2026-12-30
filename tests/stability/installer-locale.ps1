$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/installer-locale-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$form = Get-Content -Raw (Join-Path $root 'installer/FM27Access.Installer/InstallerForm.cs')
$start = $form.IndexOf('        string localGuide =')
$end = $form.IndexOf('        MinimumSize =', $start)
if ($start -lt 0 -or $end -lt 0) { throw 'Cannot isolate guide startup.' }
$seedGuide = $form.Substring($start, $end - $start)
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
    <Compile Include="../../installer/FM27Access.Installer/LocalizationService.cs" />
    <EmbeddedResource Include="../../installer/FM27Access.Installer/Resources/*.json" LogicalName="Fixture.Resources.%(Filename)%(Extension)" />
    <EmbeddedResource Include="../../docs/user/FM27Access-UserGuide.html" LogicalName="FM27Access.Installer.UserGuide.html" />
  </ItemGroup>
</Project>
'@
$program = @'
using System.Globalization;
using FM27Access.Installer;
CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("pt-BR");
var path = Path.Combine(AppContext.BaseDirectory, "language.json");
int errors = 0;
foreach (var raw in new[] { "null","{}","[1]","broken","\"pt-PT\"","\"en\"","\"zh-CN\"" })
{
    File.WriteAllText(path, raw);
    try
    {
        var service = new LocalizationService(AppContext.BaseDirectory);
        string expected = raw switch { "\"en\"" => "en", "\"zh-CN\"" => "zh", "\"pt-PT\"" => "pt-PT", _ => "pt-BR" };
        bool ok = service.Languages.Count == 20 && service.Code == expected && service["title"].Length > 0
            && File.ReadAllText(path) == raw;
        Console.WriteLine($"input={raw} code={service.Code} count={service.Languages.Count} pass={ok}");
        if (!ok) errors++;
    }
    catch (Exception e) { Console.WriteLine($"input={raw} error={e.GetType().Name}"); errors++; }
}
foreach (var mode in new[] { "null", "malformed", "remote", "bundled" })
{
    var cache = Directory.CreateDirectory(Path.Combine(AppContext.BaseDirectory, mode)).FullName;
    var guide = Path.Combine(cache, "FM27Access-UserGuide.html");
    var origin = Path.Combine(cache, "guide-origin.json");
    File.WriteAllText(guide, "original guide");
    if (mode == "null") File.WriteAllText(origin, "null");
    else if (mode == "malformed") File.WriteAllText(origin, "{");
    else Distribution.Save(origin, new GuideOrigin(mode, Distribution.Hash(guide)));
    try
    {
        InstallerForm.Seed(cache);
        var state = Distribution.Read<GuideOrigin>(origin);
        bool ok = state.Sha256 == Distribution.Hash(guide) && (mode == "remote"
            ? File.ReadAllText(guide) == "original guide" && state.Source == "remote"
            : File.ReadAllText(guide).Contains("FM27 Access") && state.Source == "bundled");
        Console.WriteLine($"guide={mode} pass={ok}");
        if (!ok) errors++;
    }
    catch (Exception e) { Console.WriteLine($"guide={mode} error={e.GetType().Name}"); errors++; }
}
return errors;
static class InstallerForm
{
    public static void Seed(string cache)
    {
'@
$program += [Environment]::NewLine + $seedGuide + '    }' + [Environment]::NewLine + '}'
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
