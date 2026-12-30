$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/numeric-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
$start = $source.IndexOf('        public override string SetValue(string v)')
$end = $source.IndexOf('        public override string Step(int dir)', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing native number and slider handler' }
$handler = $source.Substring($start, $end - $start)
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
using System.Globalization;
using static Fixture;
static class Degrade { public static void Note(string note) {} }
namespace Adapters
{
    class Field
    {
        public Field BackingElement => this;
        public bool enabledInHierarchy = true;
        public int Writes, Reads;
        public bool OwnerChanged;
        public float Value = 2;
        public float Current()
        {
            if (Writes == 0) return Value;
            Reads++;
            if (Mode == "disposed") throw new ObjectDisposedException("field");
            if (Mode == "read" || (Reads == 1 && Mode is "read-once" or "read-after" or "read-screen" or "read-timeline"))
            {
                if (Mode == "read-screen") OwnerChanged = true;
                if (Mode == "read-timeline") ((SliderAdapter)this).IsTimeline = !((SliderAdapter)this).IsTimeline;
                throw new InvalidOperationException("read");
            }
            return Value;
        }
        public float Change(float value)
        {
            Writes++;
            if (Mode == "before") throw new InvalidOperationException();
            if (Mode != "refused") Value = value;
            if (Mode is "after" or "read-after") throw new InvalidOperationException();
            return Value;
        }
    }
    class IntFieldAdapter : Field
    {
        public (int Value,int? Min,int? Max) GetRange() => ((int)Current(),0,10);
        public int SetValue(int requested) => (int)Change(Math.Clamp(requested,0,10));
    }
    class SliderAdapter : Field
    {
        public bool IsTimeline;
        public (float Value,float Low,float High,float Step) GetRange() => (Current(),0,10,1);
        public float SetValue(float requested) => Change(Math.Clamp(requested,0,10));
        public string GetValueText() => Mode == "label" ? throw new InvalidOperationException() : Value + "x";
    }
}
abstract class Base { public abstract string SetValue(string v); }
class Fixture : Base
{
    public static string Mode;
    public Adapters.Field El;
    bool ValidateActionOwner(out string error)
    {
        error = El.OwnerChanged || Mode == "screen" && El.Writes > 0 ? "Screen changed." : null;
        return error == null;
    }
    bool TryValidate(out string error) { error = null; return true; }
'@
$tests = @'
    static int Main()
    {
        int failures = 0;
        foreach (var type in new[] {"number","slider","timeline"})
        foreach (var mode in new[] {"normal","clamped","after","before","refused","disabled","label","NaN","Infinity","-Infinity","1e100","same","screen","read","read-once","read-after","read-screen","read-timeline","disposed"})
        {
            if (type == "number" && mode is "NaN" or "Infinity" or "-Infinity" or "1e100" or "label" or "read-timeline") continue;
            Mode = mode;
            Adapters.Field field = type == "number" ? new Adapters.IntFieldAdapter()
                : new Adapters.SliderAdapter { IsTimeline = type == "timeline" };
            field.enabledInHierarchy = mode != "disabled";
            bool invalid = mode is "NaN" or "Infinity" or "-Infinity" or "1e100";
            string request = invalid ? mode : mode == "clamped" ? "11" : mode == "same" ? "2" : "5";
            string response;
            try { response = new Fixture { El = field }.SetValue(request); }
            catch (Exception e) { response = e.GetType().Name; }
            bool sent = !invalid && mode != "disabled";
            bool success = sent && mode is not ("refused" or "before" or "screen" or "read" or "read-screen" or "read-timeline" or "disposed");
            string actual = field.Value.ToString(CultureInfo.InvariantCulture);
            string expected = type == "timeline" ? "Playback position selected."
                : "Set to " + actual + (type == "slider" && mode != "label" ? "x" : "");
            bool ok = field.Writes == (sent ? 1 : 0) && float.IsFinite(field.Value)
                && (success ? response == expected : !response.StartsWith("Set to ") && !response.StartsWith("Playback"))
                && !response.Contains("Exception");
            if (mode is "disposed" or "read-screen" or "read-timeline") ok &= field.Reads == 1;
            if (mode is "read-once" or "read-after") ok &= field.Reads == 2;
            if (mode == "read") ok &= field.Reads == 2;
            Console.WriteLine($"type={type} mode={mode} writes={field.Writes} reads={field.Reads} result={response} pass={ok}");
            if (!ok) failures++;
        }
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$handler,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
