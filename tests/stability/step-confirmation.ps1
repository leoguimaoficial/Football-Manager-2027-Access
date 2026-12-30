$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$work = Join-Path $root ('artifacts/step-confirmation-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$from, [string]$to, [int]$offset = 0) {
    $start = $source.IndexOf($from, $offset)
    if ($start -lt 0) { throw 'Missing step handler.' }
    $end = $source.IndexOf($to, $start)
    if ($end -lt 0) { throw 'Missing step boundary.' }
    $source.Substring($start, $end - $start)
}
$step = Extract '    // The native money/value command' '    internal static string Run('
$condition = Extract '        public override string Step(int direction)' '    // A column-header sort trigger' ($source.IndexOf('    internal sealed class ConditionRowHandle'))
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
using static ServerHandles;
static class Environment { public static long TickCount64 => (Clock += 100); public static long Clock; }
static class MainThreadDispatcher { public static T Invoke<T>(Func<T> work) => work(); }
static class InteractivePanels { public static object Current() => new(); }
static class ServerText
{
    public static bool IsDisabled(Adapters.ComboboxAdapter value) => Mode == "disabled";
    public static string ScreenToken(object panels) => "screen";
    public static string Failure(string message, Exception ex) => message;
    public static void LogBackground(string message) { }
}
sealed class Element
{
    public string Name => "FMCombobox";
    public Element GetIl2CppType() => this;
    public (int width, int height) worldBound => (10, 10);
}
static class Adapters
{
    public sealed class ComboboxAdapter
    {
        public ComboboxAdapter(Element element) { }
        public string GetCurrentValue()
        {
            if (Clicks > 0)
            {
                Reads++;
                if (Mode == "disposed") throw new ObjectDisposedException("control");
                if (Mode == "persistent" || (Reads == 1 && Mode is "read" or "read-after" or "read-screen" or "read-rebound"))
                {
                    if (Mode == "read-screen") Screen = "other";
                    if (Mode == "read-rebound") Context = "other";
                    throw new InvalidOperationException("binding");
                }
            }
            return Value;
        }
        public bool IsIncrementEnabled() => Mode != "limit";
        public bool IsDecrementEnabled() => Mode != "limit";
        public void Increment() => Click(1);
        public void Decrement() => Click(-1);
        static void Click(int direction)
        {
            Clicks++;
            if (Mode == "before") throw new InvalidOperationException("before");
            if (Mode != "unchanged") Value = direction == 1 ? "11" : "9";
            if (Mode == "rebound") Context = "other";
            if (Mode == "screen") Screen = "other";
            if (Mode is "after" or "read-after") throw new InvalidOperationException("after");
        }
    }
}
static class Contexts
{
    public sealed class ConditionTableContext
    {
        public ConditionTableContext(object list) { }
        public Element RealizeControl(int row, string column, string identity) => new();
        public string ReadRow(int row) => Context;
        public static string AdjustmentContext(string row, string column) => row;
    }
}
static class ServerHandles
{
    public static string Mode, Value, Context, Screen;
    public static int Clicks, Reads;
    public static bool Condition;
    abstract class Handle { public virtual string Step(int dir) => null; }
    sealed class StopHandle : Handle
    {
        public object El = new Adapters.ComboboxAdapter(new());
        public bool TryValidate(out string error) { error = null; return true; }
    }
    static string ValidateScreen(string expected) => Screen == expected ? null : "Screen changed.";
    static string Run(string id, Func<Handle, string> action, string expectedScreen, string expectedContext)
    {
        try { return action(Condition ? new ConditionRowHandle() : new StopHandle()); }
        catch (Exception ex) { return ServerText.Failure("That action failed.", ex); }
    }
'@
$stub = @'
    sealed class ConditionRowHandle : Handle
    {
        const int RealizeBudgetMs = 400, RealizeStepMs = 1;
        readonly object List = new();
        readonly string ColumnKey = "amount", NativeIdentity = "one";
        readonly int Row = 0;
        bool TryValidate(out string error) { error = ValidateScreen("screen"); return error == null; }
        Element RealizeCell() => new();
'@
$tests = @'
    public static int Main()
    {
        int errors = 0;
        foreach (bool condition in new[] {false,true})
        foreach (int direction in new[] {1,-1})
        foreach (var mode in new[] {"normal","after","before","unchanged","screen","rebound","disabled","limit","unreadable","read","read-after","read-screen","read-rebound","persistent","disposed"})
        {
            if (!condition && mode is "rebound" or "read-rebound") continue;
            Condition = condition;
            Mode = mode;
            Value = mode == "unreadable" ? null : "10";
            Screen = "screen"; Context = "one"; Clicks = Reads = 0;
            string result = Step("step", direction, "screen");
            var wanted = direction == 1 ? "11" : "9";
            bool ok = (result == wanted) == (mode is "normal" or "after" or "read" or "read-after")
                && Clicks == (mode is "disabled" or "limit" or "unreadable" ? 0 : 1)
                && (mode != "before" || result.Contains("could not be confirmed"))
                && (mode != "persistent" || Reads > 1 && Reads <= 21 && result.Contains("could not be confirmed"))
                && (mode != "disposed" || Reads == 1)
                && (mode is not ("read-screen" or "read-rebound") || Reads == 1)
                && (mode is not ("read" or "read-after") || Reads == 2);
            Console.WriteLine($"condition={condition} direction={direction} mode={mode} clicks={Clicks} reads={Reads} result={result} pass={ok}");
            if (!ok) errors++;
        }
        return errors;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$step,$stub,$condition,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
