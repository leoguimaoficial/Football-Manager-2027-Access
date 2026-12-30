$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$dropdown = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Server/DropdownSession.cs')
$start = $dropdown.IndexOf('    internal static string CloseForOpenOnMainThread(')
$end = $dropdown.IndexOf('    public static string Open(string id,', $start)
if ($start -lt 0 -or $end -le $start) { throw 'Missing popup closure guard.' }
$close = $dropdown.Substring($start, $end - $start)
$work = Join-Path $root ('artifacts/search-session-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/SearchDropdownSession.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/SearchFilterProgress.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/DropdownReadback.cs" />
    <Compile Include="../../FM27Access.Navigation/DropdownHtml.cs" />
    <Compile Include="../../FM27Access.Speech/TextFilters.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
    <Compile Include="../../FM27Access.Speech/Degrade.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Adapters;
using FM27Access.Plugin.Server;
using System.Reflection;

namespace FM27Access.Plugin.Adapters
{
    internal sealed class SearchableDropdownAdapter
    {
        public (IntPtr Pointer, int Identity) BackingElement => (new IntPtr(1), 1);
        public bool HasNativeFilter, Empty;
        public int Hides, Picks, Opens;
        public void ShowPopup() => Opens++;
        public bool IsPopupVisible() => true;
        public void HideDropdown() => Hides++;
        public void SetSearchText(string text) { }
        public SearchFilterProgress BeginFilter(string text, SearchFilterProgress last) => new(text, IntPtr.Zero, false);
        public List<string> ReadNativeFilter(SearchFilterProgress progress) => new() { "Porto" };
        public List<string> ReadFilteredChoices() => Empty ? new() : new() { "Porto" };
        public bool MatchesFilterChoice(SearchFilterProgress progress, int index, string value) => true;
        public string Mode, Caption = "Por";
        public void ConfirmSelection(int index)
        {
            Picks++;
            if (Mode is "before" or "same") throw new InvalidOperationException("before");
            Caption = "Porto";
            if (Mode == "screen") ServerHandles.Screen = "other";
            if (Mode == "after") throw new InvalidOperationException("after");
        }
        public int Reads;
        public string ReadSelectionText()
        {
            if (Picks > 0 && (Mode == "unreadable" || Mode == "read" && ++Reads == 1))
                throw new InvalidOperationException("Read interrupted");
            return Caption;
        }
    }
}
namespace FM27Access.Plugin.Server
{
    static class MainThreadDispatcher
    {
        internal static int Calls, Interrupt, NullReads;
        public static T Invoke<T>(Func<T> work)
        {
            // Simulate a render interleaved on the main thread before the
            // request thread's next dispatched slice, outside SessionGate.
            if (++Calls == Interrupt) DropdownSessionManager.CloseCurrentOnMainThread();
            try { return work(); }
            catch (NullReferenceException) { NullReads++; throw; }
        }
    }
    static class DropdownSessionManager
    {
        // CloseForOpen
        public static object SessionGate = new();
        public static bool HasOpenSession => SearchDropdownSession.HasOpenSession;
        public static bool ChangeOwner;
        public static void CloseCurrentOnMainThread()
        {
            SearchDropdownSession.CloseOnMainThread();
            if (ChangeOwner) ServerHandles.Screen = "another";
        }
    }
    static class ServerHandles
    {
        public static SearchableDropdownAdapter Adapter;
        public static string Screen = "one";
        public static string ValidateScreen(string expected) =>
            expected == null || expected == Screen ? null : "The screen changed.";
        public static SearchableDropdownAdapter ResolveSearchDropdownHandle(string id, out string error)
        {
            error = null;
            return Adapter;
        }
    }
    static class ServerText
    {
        public static string Failure(string message, Exception ex) => throw new InvalidOperationException(message, ex);
    }
    static class Program
    {
        static int Failures;
        static void Case(string name, bool native, int openAt, int filterAt, bool success, bool empty = false)
        {
            var adapter = ServerHandles.Adapter = new() { HasNativeFilter = native, Empty = empty };
            MainThreadDispatcher.Calls = MainThreadDispatcher.NullReads = 0;
            MainThreadDispatcher.Interrupt = openAt;
            string opened = SearchDropdownSession.Open("city");
            string result = opened;
            if (opened == "")
            {
                MainThreadDispatcher.Calls = 0;
                MainThreadDispatcher.Interrupt = filterAt;
                result = SearchDropdownSession.Filter("Por", "city");
            }
            MainThreadDispatcher.Interrupt = 0;
            bool displayed = result.StartsWith("<li");
            var choices = (List<string>)typeof(SearchDropdownSession).GetField("_choices",
                BindingFlags.NonPublic | BindingFlags.Static).GetValue(null);
            int retained = choices.Count;
            string selected = SearchDropdownSession.Select(0, "city");
            bool ok = success == displayed && MainThreadDispatcher.NullReads == 0 &&
                retained == (success ? 1 : 0) && adapter.Picks == (success ? 1 : 0) &&
                adapter.Hides == (success ? 0 : 1) && (selected == "Porto selected") == success &&
                (success || !result.StartsWith("Error:"));
            Console.WriteLine($"{name} ok={ok} nullReads={MainThreadDispatcher.NullReads} retained={retained} picks={adapter.Picks} status={result}");
            if (!ok) Failures++;
            SearchDropdownSession.Close("city");
        }

        static void Selection(string mode, bool native)
        {
            var adapter = ServerHandles.Adapter = new() { HasNativeFilter = native, Mode = mode };
            if (mode == "same") adapter.Caption = "Porto";
            ServerHandles.Screen = "one";
            MainThreadDispatcher.Interrupt = 0;
            string opened = SearchDropdownSession.Open("city", "one");
            string filtered = SearchDropdownSession.Filter("Por", "city");
            if (mode == "stale") ServerHandles.Screen = "other";
            var result = SearchDropdownSession.Select(0, "city");
            var duplicate = SearchDropdownSession.Select(0, "city");
            bool ok = opened == "" && filtered.StartsWith("<li") && (result == "Porto selected") == (mode is "after" or "read")
                && !result.StartsWith("Error:") && adapter.Picks == (mode == "stale" ? 0 : 1)
                && adapter.Hides == (mode is "screen" or "read" or "unreadable" ? 0 : 1)
                && !duplicate.EndsWith(" selected");
            Console.WriteLine($"mode={mode} native={native} ok={ok} picks={adapter.Picks} hides={adapter.Hides} result={result}");
            if (!ok) Failures++;
            SearchDropdownSession.Close("city");
        }

        static int Main()
        {
            var initial = ServerHandles.Adapter = new();
            string initialOpen = SearchDropdownSession.Open("city", "one");
            var replacement = ServerHandles.Adapter = new();
            DropdownSessionManager.ChangeOwner = true;
            string stale = SearchDropdownSession.Open("city", "one");
            bool correct = initialOpen == "" && initial.Hides == 1 && replacement.Opens == 0
                && stale.Contains("screen changed") && !SearchDropdownSession.HasOpenSession;
            Console.WriteLine($"popup close changed screen ok={correct} opens={replacement.Opens} status={stale}");
            if (!correct) Failures++;
            DropdownSessionManager.ChangeOwner = false;
            SearchDropdownSession.Close("city");
            ServerHandles.Screen = "one";
            Case("native", true, 0, 0, true);
            Case("legacy", false, 0, 0, true);
            Case("visibility", true, 2, 0, false);
            Case("set-text", false, 0, 1, false);
            Case("legacy-read", false, 0, 2, false);
            Case("legacy-retry", false, 0, 3, false, empty: true);
            Case("legacy-publish", false, 0, 3, false);
            Case("native-read", true, 0, 2, false);
            foreach (bool native in new[] { true, false })
            foreach (string mode in new[] { "after", "before", "same", "stale", "screen", "read", "unreadable" })
                Selection(mode, native);
            return Failures == 0 ? 0 : 1;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program.Replace('// CloseForOpen', $close) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
