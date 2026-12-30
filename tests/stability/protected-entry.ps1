$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/protected-entry-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
</Project>
'@
# Exercise the production route lambda and text handlers with a disposable
# field and a synthetic input. No network or game access.
$routes = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/AccessibilityServer.cs')
$handles = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/ServerHandles.cs')
function Read-Section([string]$source, [string]$from, [string]$to) {
    $start = $source.IndexOf($from, [StringComparison]::Ordinal)
    if ($start -lt 0) { throw "Missing $from" }
    $end = $source.IndexOf($to, $start, [StringComparison]::Ordinal)
    if ($end -lt 0) { throw "Missing $to" }
    $source.Substring($start, $end - $start)
}
$entry = Read-Section $routes '["/settext"] = ' '["/setvalue"]'
$entry = $entry.Substring($entry.IndexOf('Action(')).Trim().TrimEnd(',')
$base = Read-Section $handles '        public virtual string SetText(' '        public virtual string SetValue('
$stop = Read-Section $handles '        public override string SetText(' '        public override string SetValue('
$conditionStart = $handles.IndexOf('    internal sealed class ConditionRowHandle')
$condition = Read-Section $handles.Substring($conditionStart) '        public override string SetText(' '        public override VisualElement ContextMenuElement()'
$program = @'
using Request = System.Collections.Generic.Dictionary<string,string>;
static class MainThreadDispatcher { public static string Invoke(Func<string> f) => f(); }
static class Contexts
{
    public class ConditionTableContext(Adapters.TextFieldAdapter field)
    {
        public class Rule
        {
            public string NativeIdentity, CommandContext;
            public List<(string SlotKey, string Kind, string Value)> Values = new();
        }
        public Rule ReadRow(int row) => new() {
            NativeIdentity = field.Replaced && field.Writes > 0 ? "other" : "rule",
            CommandContext = field.Value,
            Values = { ("slot", "textfield", field.DifferentSlot && field.Writes > 0 ? "Previous" : field.Value) }
        };
        public static string AdjustmentContext(Rule row, string slot) => row.NativeIdentity;
    }
}
namespace Adapters
{
    class FM27ShortcutCaptureAdapter
    {
        public string Current;
        public void SetText(string text) => Current = text;
        public string GetCurrentText() => Current;
    }
    class TextFieldAdapter
    {
        public TextFieldAdapter() {}
        public TextFieldAdapter(TextFieldAdapter field) => Target = field;
        TextFieldAdapter Target;
        public TextFieldAdapter GetIl2CppType() => this;
        public string Name => "BindableTextEditBox";
        static int next;
        public IntPtr Pointer { get; } = new(++next);
        public bool IsPassword { get => Target?.IsPassword ?? password; set => password = value; }
        bool password;
        public TextFieldAdapter BackingElement => Target ?? this;
        public bool enabledInHierarchy = true;
        public bool Throws;
        public bool ClearProtectionOnWrite;
        public bool Succeeds = true;
        public int Writes;
        public string Value;
        public bool Interrupted, Refused, Replaced, ReadFailed, DifferentSlot, ProtectAfterWrite;
        public bool Transient, ProtectOnRead, DisposedOnRead;
        public int Reads;
        public string GetCurrentText()
        {
            if (Target != null) return Target.GetCurrentText();
            Reads++;
            if (DisposedOnRead) throw new ObjectDisposedException("field");
            if (Transient && Reads == 1)
            {
                if (ProtectOnRead) IsPassword = true;
                throw new InvalidOperationException(Value);
            }
            if (ReadFailed) throw new InvalidOperationException(Value);
            return Value;
        }
        public bool SetText(string text)
        {
            if (Target != null) return Target.SetText(text);
            if (Throws) throw new InvalidOperationException(text);
            Writes++;
            if (!Refused) Value = text;
            if (ProtectAfterWrite) IsPassword = true;
            if (Interrupted) throw new InvalidOperationException(text);
            if (ClearProtectionOnWrite) IsPassword = false;
            return Succeeds;
        }
    }
}
static class Degrade
{
    public static string Last;
    public static void Note(string message) => Last = message;
}
static class Query
{
    public static string Str(Request request, string key) => request.GetValueOrDefault(key);
}
static class ServerHandles
{
    internal class Handle
    {
        public bool ChangedOwner;
        protected bool ValidateActionOwner(out string error)
        {
            error = ChangedOwner ? "Screen changed." : null;
            return !ChangedOwner;
        }
        protected bool TryValidate(out string error) { error = null; return true; }
        // Base
    }
    internal class StopHandle : Handle
    {
        public object El;
        // Stop
    }
    internal class ConditionRowHandle : Handle
    {
        public Adapters.TextFieldAdapter Field;
        Adapters.TextFieldAdapter List => Field;
        readonly int Row = 0;
        readonly string ColumnKey = "slot", NativeIdentity = "rule", RuleContext = "Previous";
        const int RealizeBudgetMs = 100, RealizeStepMs = 1;
        Adapters.TextFieldAdapter RealizeCell() => Field;
        // Condition
    }
    internal static Handle Current;
    public static string Run(string id, Func<Handle,string> action, string screen, string context, bool editing)
        => editing ? action(Current) : throw new InvalidOperationException("Missing edit owner");
}
static class Program
{
    static Func<Request,string,string> Action(Func<Request,string,string> handler) => handler;
    static int failures;
    static void Check(string label, bool valid)
    {
        Console.WriteLine($"{label} pass={valid}");
        if (!valid) failures++;
    }
    static int Main()
    {
        var route = /* Route */;
        var input = "fixture-only-sentinel";
        var request = new Request { ["id"] = "field", ["screen"] = "same", ["protected"] = "1" };
        var field = new Adapters.TextFieldAdapter { IsPassword = true };
        ServerHandles.Current = new ServerHandles.StopHandle { El = field };
        request["context"] = ServerHandles.StopHandle.ProtectedFieldContext(field);
        var response = route(request, input);
        Check("protected confirmation", response == "Password updated." && field.Value == input);
        Check("protected clearing", route(request, "") == "Password updated." && field.Value == "");
        var second = new Adapters.TextFieldAdapter { IsPassword = true };
        var prior = ServerHandles.Current;
        ServerHandles.Current = new ServerHandles.StopHandle { El = second };
        response = route(request, input);
        Check("replacement password blocked", second.Writes == 0 && !response.Contains(input));
        ServerHandles.Current = prior;
        request.Remove("context");
        field.Writes = 0;
        Check("missing owner refused", !route(request, input).Contains(input) && field.Writes == 0);
        request["context"] = ServerHandles.StopHandle.ProtectedFieldContext(field);
        request.Remove("protected");
        request["value"] = "Ordinary";
        Check("ordinary write cannot reach protected field", !route(request, "").Contains("Ordinary") && field.Writes == 0);
        request["protected"] = "1";
        request.Remove("value");
        field.ClearProtectionOnWrite = true;
        Check("type change during write", !route(request, input).Contains(input));
        var other = new Adapters.TextFieldAdapter();
        ServerHandles.Current = new ServerHandles.StopHandle { El = other };
        response = route(request, input);
        Check("replaced ordinary field", other.Writes == 0 && !response.Contains(input));
        var shortcut = new Adapters.FM27ShortcutCaptureAdapter();
        ServerHandles.Current = new ServerHandles.StopHandle { El = shortcut };
        response = route(request, input);
        Check("replaced shortcut", shortcut.Current == null && !response.Contains(input));
        field = new Adapters.TextFieldAdapter { IsPassword = true, Succeeds = false };
        request["context"] = ServerHandles.StopHandle.ProtectedFieldContext(field);
        ServerHandles.Current = new ServerHandles.StopHandle { El = field };
        Check("failure stays private", !route(request, input).Contains(input));
        field.Succeeds = true;
        field.enabledInHierarchy = false;
        field.Writes = 0;
        Check("disabled field", !route(request, input).Contains(input) && field.Writes == 0);
        field.enabledInHierarchy = true;
        field.Throws = true;
        try
        {
            response = route(request, input);
            Check("private diagnostic", !response.Contains(input) && Degrade.Last != null && !Degrade.Last.Contains(input));
        }
        catch (InvalidOperationException) { Check("private diagnostic", false); }
        ServerHandles.Current = new ServerHandles.Handle();
        Check("unsupported handler", !route(request, input).Contains(input));
        request.Remove("protected");
        request.Remove("context");
        request["value"] = "Ordinary";
        ServerHandles.Current = new ServerHandles.StopHandle { El = other };
        Check("ordinary edit", route(request, "") == "Set to Ordinary" && other.Value == "Ordinary");
        ServerHandles.Current = new ServerHandles.StopHandle { El = shortcut };
        Check("shortcut capture", route(request, "") == "Set to Ordinary");
        foreach (var condition in new[] {false, true})
        {
            foreach (var mode in new[] {"normal","after","before","refused","disabled","read","changed","protected","type","slot","transient","read-after","protect-read","disposed-read"})
            {
                if (!condition && mode is "changed" or "protected" or "slot") continue;
                var editable = new Adapters.TextFieldAdapter {
                    Value = "Previous", Interrupted = mode is "after" or "before" or "read-after",
                    Transient = mode is "transient" or "read-after" or "protect-read",
                    ProtectOnRead = mode == "protect-read", DisposedOnRead = mode == "disposed-read",
                    Refused = mode is "refused" or "before", ReadFailed = mode == "read",
                    enabledInHierarchy = mode != "disabled", Replaced = mode == "changed",
                    IsPassword = mode == "protected", ProtectAfterWrite = mode == "type",
                    DifferentSlot = mode == "slot"
                };
                ServerHandles.Current = condition ? new ServerHandles.ConditionRowHandle { Field = editable }
                    : new ServerHandles.StopHandle { El = editable };
                try
                {
                    var result = route(request, "");
                    bool expected = mode is "normal" or "after" or "transient" or "read-after";
                    Check((condition ? "condition " : "ordinary ") + mode,
                        (result == "Set to Ordinary") == expected && (expected || !result.Contains("Ordinary"))
                        && editable.Writes == (mode is "disabled" or "protected" ? 0 : 1)
                        && (mode is not ("transient" or "read-after" or "read") || editable.Reads == 2)
                        && (mode is not ("protect-read" or "disposed-read") || editable.Reads == 1));
                }
                catch (Exception) { Check((condition ? "condition " : "ordinary ") + mode, false); }
            }
        }
        var changedOwner = new Adapters.TextFieldAdapter();
        ServerHandles.Current = new ServerHandles.StopHandle { El = changedOwner, ChangedOwner = true };
        Check("ordinary screen changed", !route(request, "").Contains("Ordinary") && changedOwner.Writes == 1);
        return failures;
    }
}
'@
$program = $program.Replace('// Base', $base).Replace('// Stop', $stop).Replace('// Condition', $condition).Replace('/* Route */', $entry)
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
