$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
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
        public int Hides, Picks;
        public void ShowPopup() { }
        public bool IsPopupVisible() => true;
        public void HideDropdown() => Hides++;
        public void SetSearchText(string text) { }
        public SearchFilterProgress BeginFilter(string text, SearchFilterProgress last) => new(text, IntPtr.Zero, false);
        public List<string> ReadNativeFilter(SearchFilterProgress progress) => new() { "Porto" };
        public List<string> ReadFilteredChoices() => Empty ? new() : new() { "Porto" };
        public bool MatchesFilterChoice(SearchFilterProgress progress, int index, string value) => true;
        public void ConfirmSelection(int index) => Picks++;
        public string ReadSelectionText() => "Porto";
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
        public static object SessionGate = new();
        public static void CloseCurrentOnMainThread() => SearchDropdownSession.CloseOnMainThread();
    }
    static class ServerHandles
    {
        public static SearchableDropdownAdapter Adapter;
        public static string ValidateScreen(string expected) => null;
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

        static int Main()
        {
            Case("native", true, 0, 0, true);
            Case("legacy", false, 0, 0, true);
            Case("visibility", true, 2, 0, false);
            Case("set-text", false, 0, 1, false);
            Case("legacy-read", false, 0, 2, false);
            Case("legacy-retry", false, 0, 3, false, empty: true);
            Case("legacy-publish", false, 0, 3, false);
            Case("native-read", true, 0, 2, false);
            return Failures == 0 ? 0 : 1;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
