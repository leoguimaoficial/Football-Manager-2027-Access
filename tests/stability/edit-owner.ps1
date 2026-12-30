$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/NativeEditSessionRefresh.cs')
$work = Join-Path $root ('artifacts/edit-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('internal static class NativeEditSessionRefresh')
$end = $source.IndexOf('    private static void RenewValues(', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Cannot locate native edit orchestration' }
$methods = $source.Substring($start, $end - $start)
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
using SI.Bindable;
using UnityEngine.UIElements;
namespace UnityEngine
{
    static class Time { public static int frameCount; }
    namespace UIElements
    {
        class VisualElement
        {
            public object panel = new();
            public IntPtr Pointer;
            public (VisualElement parent, int Count) hierarchy;
        }
    }
}
namespace SI.Bindable
{
    sealed class Panel : VisualElement { public (ulong m_key, int Count) Key; }
    sealed class SIButton : VisualElement
    {
        public List<EventToPluginContext> Events = new();
        public bool enabledInHierarchy = true;
    }
}
enum InteropEventIDs { EventFmxRevert, EventFmxUndo, EventFmxRedo, Other }
sealed class EventToPluginContext
{
    public InteropEventIDs m_id;
    public object m_targetReference = new();
    public IntPtr Pointer = (IntPtr)1;
    public T TryCast<T>() where T : class => this as T;
}
static class FM27PanelCatalog
{
    public static Panel Foreground;
    public static Panel GetForegroundPanel() => Foreground;
}
static class Speech
{
    public static class Log
    {
        public static void Error(string message) => throw new InvalidOperationException(message);
    }
}
'@
$test = @'
    static int failures, renewals;
    private static void RenewValues(VisualElement element, InteropEventIDs operation) => renewals++;
    static void Check(string name, InteropEventIDs operation, int expected)
    {
        Clear();
        renewals = 0;
        var panel = FM27PanelCatalog.Foreground = new Panel { Pointer = (IntPtr)10, Key = (1,1) };
        var command = new EventToPluginContext { m_id = operation };
        var button = new SIButton { Pointer = (IntPtr)20, hierarchy = (panel, 1) };
        button.Events.Add(command);
        BeforeActivate(button);
        DrainPending();
        if (renewals != 0) throw new InvalidOperationException("Reentered the click");
        UnityEngine.Time.frameCount++;
        if (name == "scope") panel.Key = (2,1);
        if (name == "detached") button.panel = null;
        if (name == "moved") button.hierarchy = (new Panel { Pointer = (IntPtr)11 }, 1);
        if (name == "changed-command") command.m_id = InteropEventIDs.Other;
        if (name == "replaced-command") button.Events[0] = new EventToPluginContext { m_id = operation, Pointer = (IntPtr)2 };
        if (name == "clean") button.enabledInHierarchy = false;
        if (name == "other-panel") FM27PanelCatalog.Foreground = new Panel { Pointer = (IntPtr)11 };
        DrainPending();
        DrainPending();
        Console.WriteLine($"{name} renewals={renewals} expected={expected}");
        if (renewals != expected) failures++;
    }
    public static int Main()
    {
        Check("undo", InteropEventIDs.EventFmxUndo, 1);
        Check("redo", InteropEventIDs.EventFmxRedo, 1);
        Check("clean", InteropEventIDs.EventFmxRevert, 1);
        Check("still-enabled", InteropEventIDs.EventFmxRevert, 0);
        Check("scope", InteropEventIDs.EventFmxUndo, 0);
        Check("other-panel", InteropEventIDs.EventFmxUndo, 0);
        Check("detached", InteropEventIDs.EventFmxUndo, 0);
        Check("moved", InteropEventIDs.EventFmxUndo, 0);
        Check("changed-command", InteropEventIDs.EventFmxUndo, 0);
        Check("replaced-command", InteropEventIDs.EventFmxUndo, 0);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$methods,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
