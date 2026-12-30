$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.CompanionApp/Program.cs')
$work = Join-Path $root ('artifacts/companion-startup-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$start, [string]$stop) {
    $begin = $source.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $source.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $source.Substring($begin, $end - $begin)
}
$timer = Extract '        retry.Tick +=' '        form.Load +='
$navigation = Extract '            ulong navigationId = 0;' '        if (watchPid >= 0'
$navigation = $navigation.Substring(0, $navigation.LastIndexOf('        };'))
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
$program = @'
record Navigation(ulong NavigationId, bool IsSuccess);
sealed class Browser
{
    public int Navigations;
    public event Action<object,Navigation> NavigationStarting;
    public event Action<object,Navigation> NavigationCompleted;
    public void Navigate(string target)
    {
        Navigations++;
        NavigationStarting?.Invoke(this, new((ulong)Navigations, false));
    }
    public void Complete(ulong id, bool success) => NavigationCompleted(this, new(id, success));
}
sealed class Timer
{
    public event EventHandler Tick;
    public bool Enabled;
    public void Start() => Enabled = true;
    public void Stop() => Enabled = false;
    public void Fire() { if (Enabled) Tick(this, EventArgs.Empty); }
}
sealed class Form { public bool IsDisposed { get; set; } public bool Disposing { get; set; } }
sealed class View { public Browser CoreWebView2 = new(); }
static class Program
{
    private static int failures;
    private static void Check(string label, bool passed)
    {
        Console.WriteLine($"{label} pass={passed}");
        if (!passed) failures++;
    }
    private static void Exercise(bool isServer)
    {
        var form = new Form();
        var retry = new Timer();
        var web = new View();
        var browser = web.CoreWebView2;
        string target = "fixture";
'@
$cases = @'
        browser.Complete(1, false);
        if (!isServer)
        {
            retry.Fire();
            Check("fixed target never retries", !retry.Enabled && browser.Navigations == 1);
            return;
        }
        Check("first failure schedules retry", retry.Enabled);
        retry.Fire();
        for (int i = 0; i < 30; i++) retry.Fire();
        Check($"slow retry stays in flight, navigations={browser.Navigations}", browser.Navigations == 2 && !retry.Enabled);
        browser.Complete(2, true);
        Check("success stops retry", !retry.Enabled);
        browser.Complete(1, false);
        Check("late failure cannot restart successful page", !retry.Enabled);
        browser.Navigate(target);
        browser.Complete((ulong)browser.Navigations, false);
        Check("later failure remains recoverable", retry.Enabled);
        var random = new Random(3680);
        int wrong = 0;
        for (int i = 0; i < 1000; i++)
        {
            int current = browser.Navigations;
            retry.Fire();
            for (int n = 0; n < random.Next(1, 20); n++) retry.Fire();
            browser.Complete((ulong)current, false);
            if (browser.Navigations != current + 1 || retry.Enabled) wrong++;
            browser.Complete((ulong)browser.Navigations, false);
            if (!retry.Enabled) wrong++;
        }
        Check("1000 slow failures and stale completions, seed 3680", wrong == 0);
        form.Disposing = true;
        int before = browser.Navigations;
        retry.Fire();
        Check("closed form cannot navigate", browser.Navigations == before && !retry.Enabled);
    }
    private static int Main()
    {
        Exercise(false);
        Exercise(true);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$timer,$navigation,$cases -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
