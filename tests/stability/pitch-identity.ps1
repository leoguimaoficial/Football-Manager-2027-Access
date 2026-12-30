$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$names = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Tactics/PitchNames.cs')
$work = Join-Path $root ('artifacts/pitch-identity-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $names.IndexOf('    private static FM.UI.FMTacticsShirt FindShirt(')
$end = $names.IndexOf('    private static string NameFromKit(', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Cannot locate shirt lookup.' }
$lookup = $names.Substring($start, $end - $start)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/PitchMoveSourceHandle.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/Features/PitchActionHandle.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using UnityEngine.UIElements;
using FM27Access.Plugin.Server;
namespace UnityEngine.UIElements
{
    public class VisualElement
    {
        public object panel = new();
        public bool Visible = true;
        public IntPtr Pointer;
        public string name;
        public VisualElement parent;
        public Children hierarchy = new();
        public sealed class Children
        {
            public int childCount => 0;
            public VisualElement this[int i] => throw new IndexOutOfRangeException();
        }
        public T TryCast<T>() where T : class => this as T;
    }
}
namespace FM.UI
{
    public sealed class PersonReference { public string Id; }
    public sealed class FMTacticsShirt : VisualElement { public PersonReference Person; }
}
namespace FM27Access.Plugin.Adapters
{
    internal sealed class TacticsPlayerAdapter
    {
        public VisualElement BackingElement = new();
        public VisualElement Indicator;
        public int Actions;
        public VisualElement FindAncestorIndicator() => Indicator;
        public void ActivateRoleButton() => Actions++;
        public void ActivateShirtButton() => Actions++;
    }
}
namespace FM27Access.Plugin.Tactics
{
    internal static class PitchMoveEngine
    {
        public static bool? Phase;
        public static bool? ReadPossession(VisualElement pitch) => Phase;
    }
    internal static class PitchNameLookup
    {
        public static FM.UI.PersonReference PersonForShirt(VisualElement indicator) => FindShirt(indicator)?.Person;
'@
$test = @'
    }
}
namespace FM27Access.Plugin.Server
{
    static class ServerHandles
    {
        public abstract class Handle
        {
            public abstract bool TryValidate(out string error);
            public abstract string Activate();
        }
    }
    static class ElementBridge { public static bool IsVisibleInHierarchy(VisualElement el) => el.Visible; }
    static class BindingRecords { public static string ReferenceIdentity(FM.UI.PersonReference person) => person.Id; }
    static class NativeTacticContext { public static string Context; public static string Read(VisualElement el) => Context; }
    static class Fixture
    {
        static int failures;
        static void Run(string scenario, bool expected, bool phase = true, PitchAction kind = PitchAction.Role)
        {
            var pitch = new VisualElement { Pointer = (IntPtr)1 };
            var shirt = new FM.UI.FMTacticsShirt { parent = pitch, name = "MC", Person = new() { Id = "Ana" } };
            var adapter = new Adapters.TacticsPlayerAdapter { Indicator = shirt };
            Tactics.PitchMoveEngine.Phase = phase ? true : null;
            NativeTacticContext.Context = "team:1";
            if (scenario == "absent") adapter.Indicator = null;
            if (scenario == "missing-person") shirt.Person = null;
            if (scenario == "missing-reference") shirt.Person.Id = null;
            try
            {
                var source = PitchMoveSourceHandle.Capture(pitch, adapter, "MC");
                var action = new PitchActionHandle { Adapter = adapter, Action = kind, Source = source };
                if (scenario == "changed-player" || scenario == "changed-player-no-phase") shirt.Person = new() { Id = "Bia" };
                if (scenario == "changed-phase") Tactics.PitchMoveEngine.Phase = false;
                if (scenario == "changed-context") NativeTacticContext.Context = "team:2";
                if (scenario == "changed-slot") shirt.name = "MR";
                if (scenario == "different-pitch") shirt.parent = new VisualElement { Pointer = (IntPtr)2 };
                if (action.TryValidate(out _)) action.Activate();
                bool ok = adapter.Actions == (expected ? 1 : 0);
                if (!ok) failures++;
                Console.WriteLine($"{scenario} expected={expected} actions={adapter.Actions} passed={ok}");
            }
            catch (NullReferenceException)
            {
                failures++;
                Console.WriteLine($"{scenario} unexpected null read");
            }
        }

        public static int Main()
        {
            Run("regular", true);
            Run("no-phase", true, false);
            Run("changed-player", false);
            Run("changed-player-no-phase", false, false);
            Run("changed-phase", false);
            Run("changed-context", false);
            Run("changed-slot", false);
            Run("different-pitch", false);
            Run("absent", false);
            Run("missing-person", false);
            Run("missing-reference", false);
            Run("regular", true, true, PitchAction.Instructions);
            Run("changed-player-no-phase", false, false, PitchAction.Instructions);
            Run("missing-person", false, true, PitchAction.Instructions);
            return failures;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$lookup,$test -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
