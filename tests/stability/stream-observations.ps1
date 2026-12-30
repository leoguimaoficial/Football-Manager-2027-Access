param([ValidateRange(2,16)][int]$Workers = 8, [ValidateRange(10,100000)][int]$Rounds = 20000)
$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/SseStreamer.cs')
$work = Join-Path $root ('artifacts/stream-observations-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
function Extract([string]$start, [string]$stop) {
    $begin = $source.IndexOf($start)
    if ($begin -lt 0) { throw "Cannot locate $start" }
    $end = $source.IndexOf($stop, $begin)
    if ($end -le $begin) { throw "Cannot locate $stop" }
    $source.Substring($begin, $end - $begin)
}
$fields = Extract '    private sealed record StreamNotice' '    // The structural shape'
$arm = Extract '    public static void ArmSettleAfterAction(' '    // --- SSE stream'
$initial = Extract '            int seenEpoch = ' '            bool settleForced'
$observe = Extract '                var actionNotice = _actionNotice;' '                // Hold a provisional'
$shape = Extract '                        settleSig = actionNotice.Value;' '                        stableTicks = 0;'
$simulation = Extract '                var arrivalNotice = _simArrival;' '                // Turnover confirmation'
$simulation = $simulation.Replace('                    var simToken =', '                    if (crossing) NotifySimArrival("arrival-B"); var simToken =')
$simulation = $simulation.Replace('WriteSse(stream, $"event: simarrive\ndata: {ServerText.SseEscape(simToken)}\n\n");', 'arrival = simToken;')
$simulation = $simulation.Replace('EventLog.Record("simarrive", simToken);','')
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
static class Fixture
{
'@
$reader = @'
    sealed class Observer
    {
'@
$tick = @'
        public (string, string) Tick(bool fullTick, bool crossing)
        {
            string settleSig = null, arrival = null;
            bool sent = false;
'@
$cross = @'
            if (actionArmed)
            {
                if (crossing) ArmSettleAfterAction("shape-B");
'@
$continue = @'
            }
'@
$run = @'
            if (sent != (arrival != null)) throw new Exception("Incorrect send flag");
            return (settleSig, arrival);
        }
    }

    public static void Main(string[] args)
    {
        int workers = int.Parse(args[0]), rounds = int.Parse(args[1]);
        var first = new Observer();
        var second = new Observer();
        ArmSettleAfterAction("shape-A");
        var partial = first.Tick(false, false);
        NotifySimArrival("arrival-A");
        var during = first.Tick(true, true);
        var next = first.Tick(true, false);
        var idle = first.Tick(true, false);
        var independent = second.Tick(true, false);
        Console.WriteLine($"partial={partial} during={during} next={next} idle={idle} independent={independent}");
        bool ok = partial == (null, null) && during == ("shape-A", "arrival-A")
            && next == ("shape-B", "arrival-B") && idle == (null, null) && independent == next;
        var reconnect = new Observer();
        ok &= reconnect.Tick(true, false) == (null, null);
        ArmSettleAfterAction("shape-B");
        NotifySimArrival("arrival-B");
        ok &= reconnect.Tick(false, false) == (null, "arrival-B");
        ok &= reconnect.Tick(true, false) == ("shape-B", null);
        ArmSettleAfterAction(null);
        NotifySimArrival(null);
        ok &= reconnect.Tick(true, false) == (null, null);
        ok &= reconnect.Tick(true, false) == (null, null);
        int before = _actionNotice.Epoch;
        using var start = new Barrier(workers);
        var actors = Enumerable.Range(0, workers).Select(worker => Task.Factory.StartNew(() =>
        {
            if (!start.SignalAndWait(5000)) throw new TimeoutException("start");
            for (int i = 0; i < rounds; i++) ArmSettleAfterAction("shape-" + worker);
        }, CancellationToken.None, TaskCreationOptions.LongRunning, TaskScheduler.Default)).ToArray();
        Task.WhenAll(actors).WaitAsync(TimeSpan.FromSeconds(15)).GetAwaiter().GetResult();
        Console.WriteLine($"workers={workers} expected={workers * rounds} observed={_actionNotice.Epoch - before}");
        if (!ok || _actionNotice.Epoch - before != workers * rounds)
            throw new Exception("Split notification or missing publication");
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program, $fields, $arm, $reader, $initial, $tick, $observe, $cross, $shape, $continue, $simulation, $run -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release -- $Workers $Rounds
exit $LASTEXITCODE
