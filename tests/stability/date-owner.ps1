$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/date-owner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/DateSelectorSession.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/DateGridProgress.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/ActionScreen.cs" />
    <Compile Include="../../FM27Access.Navigation/DateFieldText.cs" />
    <Compile Include="../../FM27Access.Speech/Log.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Adapters;
using FM27Access.Plugin.Server;
namespace FM27Access.Plugin.Adapters
{
    internal sealed class DateSelectorAdapter
    {
        public int Picks, Confirmations, Cancels, Opens;
        public int Reads;
        public string Mode;
        public bool Visible, Selected, Committed, Enabled = true;
        private static long next;
        public (long Pointer, bool Present) BackingElement { get; } = (++next, true);
        public bool NeedsCalendarInitialization => false;
        public bool IsUnset => !Committed;
        public bool TryGetCalendarView(out int d, out int m, out int y) => TryGetSelectedDateTime(out d,out m,out y);
        public bool TryGetSelectedDateTime(out int d, out int m, out int y)
        {
            if (Committed && (Mode == "unreadable" || Mode == "read" && ++Reads == 1))
                throw new InvalidOperationException("Date temporarily unavailable");
            d = 29; m = 2; y = 2028;
            return Committed;
        }
        public bool IsDateEnabled(int year, int month, int day) => Enabled;
        public void ShowPopup() { Opens++; Visible = true; }
        public bool IsPopupVisible() => Visible;
        public void HidePopup() => Visible = false;
        public void ClickCancel() { Cancels++; Visible = false; }
        public void ClickConfirm()
        {
            Confirmations++;
            if (Mode == "before") throw new InvalidOperationException("before");
            Committed = Selected;
            Visible = false;
            if (Mode == "after") throw new InvalidOperationException("after");
        }
        public void SetYearDropdown(int index) => throw new InvalidOperationException();
        public void ClickNextMonth() => throw new InvalidOperationException();
        public void ClickPreviousMonth() => throw new InvalidOperationException();
        public DateGridProgress.Action ObserveGrid(DateGridProgress progress, out int index)
        {
            index = -1;
            return DateGridProgress.Action.Select;
        }
        public bool SelectDate(int year, int month, int day)
        {
            Picks++;
            return Selected = Enabled;
        }
        public string GetLabel() => Mode == "label" ? throw new InvalidOperationException("unavailable") : "29/02/2028";
    }
}
namespace FM27Access.Plugin.Server
{
    static class MainThreadDispatcher
    {
        public static Action BeforeSlice;
        public static T Invoke<T>(Func<T> work)
        {
            BeforeSlice?.Invoke();
            return work();
        }
    }
    static class ServerHandles
    {
        public static string Token = "form";
        public static DateSelectorAdapter Field;
        public static bool Condition, Changed;
        public static string ValidateScreen(string expected)
            => ActionScreen.Matches(expected, Token) ? null : "Changed screen";
        public static DateSelectorAdapter ResolveDateHandle(string id, out string err, string context)
        {
            err = null;
            return Field;
        }
        public static Func<string> CaptureConditionValidation(string id) =>
            Condition ? () => Changed ? "Changed row" : null : null;
        public static Func<string> CaptureConditionValueValidation(string id) => null;
        public static bool DispatchesAcrossFrames(string id) => false;
    }
    static class DropdownSessionManager
    {
        public static bool HasOpenSession => ServerHandles.Field.Mode.StartsWith("popup");
        public static void CloseCurrentOnMainThread()
        {
            if (ServerHandles.Field.Mode == "popup-screen") ServerHandles.Token = "other";
            if (ServerHandles.Field.Mode == "popup-field") ServerHandles.Field = new() { Mode = "other" };
            if (ServerHandles.Field.Mode == "popup-condition") ServerHandles.Changed = true;
        }
    }
    static class ServerText
    {
        public static string Failure(string message, Exception ex) => throw new InvalidOperationException(message, ex);
        public static void LogBackground(string text) { }
    }
    static class Test
    {
        static int failures;
        static void Run(string mode, bool success, int cancels)
        {
            ServerHandles.Token = "form";
            ServerHandles.Condition = mode.StartsWith("condition");
            ServerHandles.Changed = false;
            var field = ServerHandles.Field = new() { Mode = mode };
            MainThreadDispatcher.BeforeSlice = () =>
            {
                if (!field.Selected || field.Committed) return;
                if (mode == "closed") field.Visible = false;
                if (mode == "changed") ServerHandles.Token = "other";
                if (mode == "disabled") field.Enabled = false;
                if (mode == "replaced") ServerHandles.Field = new();
                if (mode == "condition-changed") ServerHandles.Changed = true;
            };
            string response;
            try { response = DateSelectorSession.Apply("date", "29/02/2028", "form"); }
            catch (Exception ex) { response = ex.GetType().Name; }
            bool passed = response.StartsWith("Set to ") == success && field.Picks == 1
                && field.Confirmations == (success || mode == "before" ? 1 : 0) && field.Cancels == cancels
                && !response.Contains("Exception") && (mode != "before" || response.Contains("could not be confirmed"));
            if (mode == "label") passed &= response == "Set to 29/02/2028";
            if (mode == "unreadable") passed = response.Contains("could not be confirmed") && field.Confirmations == 1 && field.Cancels == 0;
            if (!passed) failures++;
            Console.WriteLine($"{mode} passed={passed} confirmations={field.Confirmations} cancels={field.Cancels} reply={response}");
        }
        static int Main()
        {
            foreach (var mode in new[]{"popup-screen","popup-field","popup-condition"})
            {
                ServerHandles.Token = "form";
                ServerHandles.Condition = mode == "popup-condition";
                ServerHandles.Changed = false;
                var original = ServerHandles.Field = new() { Mode = mode };
                var result = DateSelectorSession.Apply("date", "29/02/2028", "form");
                bool ok = original.Opens == 0 && original.Picks == 0 && original.Confirmations == 0
                    && !result.StartsWith("Set to ");
                Console.WriteLine($"{mode} opens={original.Opens} result={result} pass={ok}");
                if (!ok) failures++;
            }
            Run("normal", true, 0);
            Run("changed", false, 0);
            Run("closed", false, 0);
            Run("disabled", false, 1);
            Run("replaced", false, 0);
            Run("condition", true, 0);
            Run("condition-changed", false, 0);
            Run("after", true, 0);
            Run("before", false, 1);
            Run("read", true, 0);
            Run("label", true, 0);
            Run("unreadable", false, 0);
            return failures;
        }
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
