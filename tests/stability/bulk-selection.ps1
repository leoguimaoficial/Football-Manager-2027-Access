$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$source = Get-Content -Raw (Join-Path $root 'FM27Access.Plugin/Contexts/TableContext.cs')
$work = Join-Path $root ('artifacts/bulk-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$start = $source.IndexOf('    public string SelectAllRows()')
$end = $source.IndexOf('    /// <summary>', $source.IndexOf('    private static int SelectedCount(', $start))
if ($start -lt 0 -or $end -le $start) { throw 'Missing selection range methods.' }
$selection = $source.Substring($start, $end - $start)
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Navigation/TablePaging.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Navigation;
using static Fixture;
namespace Il2CppSystem { class Object { public IntPtr Pointer => IntPtr.Zero; } }
static class Speech
{
    public static class Degrade
    {
        public static void Note(string message) {}
        public static string Value(string message) => "unavailable";
    }
}
namespace SI.UI
{
    class Selection<T>
    {
        public int Count => Selected.Count;
        public U Cast<U>() => (U)(object)this;
    }
    class VirtualisedList
    {
        public VirtualisedList(IntPtr ptr) { }
        public enum SelectionModes { Many, One }
        public SelectionModes SelectionMode => Mode == "single" ? SelectionModes.One : SelectionModes.Many;
        public Selection<int> Selection => Mode == "unavailable" ? null : new();
        public List<int> SelectionInternal => Selected;
        public VirtualisedList Controller => this;
        public void UpdateSelection(bool toggle, bool range, int index)
        {
            Writes++;
            if (!range)
            {
                if (Mode == "anchor-before") throw new InvalidOperationException();
                if (Mode == "anchor-refused") return;
                Selected = [index];
                if (Mode == "anchor-after") throw new InvalidOperationException();
                return;
            }
            if (Mode == "range-before") throw new InvalidOperationException();
            int start = Selected[0];
            int count = index-start+1;
            Selected = Enumerable.Range(start, Mode == "capped" ? 5 : count).ToList();
            if (Mode == "range-after") throw new InvalidOperationException();
        }
        public void ClearSelection()
        {
            Writes++;
            if (Mode == "clear-before") throw new InvalidOperationException();
            Selected.Clear();
            if (Mode == "clear-after") throw new InvalidOperationException();
        }
    }
}
class Fixture
{
    public static string Mode;
    public static int Writes;
    public static List<int> Selected;
    Il2CppSystem.Object GetVirtualisedList() => new();
    int RowCount() => Mode == "empty" ? 0 : Mode == "one" ? 1 : 103;
'@
$tests = @'
    static int Main()
    {
        int failed = 0;
        foreach (var mode in new[]{"all","page","capped","one","empty","single","anchor-before","anchor-after","anchor-refused","range-before","range-after","clear","clear-before","clear-after","unavailable"})
        {
            Mode = mode;
            Writes = 0;
            Selected = [5,6];
            var fixture = new Fixture();
            string result;
            try
            {
                result = mode.StartsWith("clear") ? fixture.ClearRowSelection()
                    : mode == "page" ? fixture.SelectPageRows(2,50) : fixture.SelectAllRows();
            }
            catch (Exception ex) { result = ex.GetType().Name; }
            bool ok = mode switch
            {
                "all" or "range-after" => result == "103 selected" && Writes == 2 && Selected.Count == 103,
                "page" => result == "3 selected" && Writes == 2 && Selected.SequenceEqual(new[]{100,101,102}),
                "capped" => result == "5 selected" && Writes == 2,
                "one" => result == "1 selected" && Writes == 1,
                "empty" => result == "no rows" && Writes == 0,
                "single" => Writes == 0 && !result.Contains("selected"),
                "anchor-before" or "anchor-refused" => Writes == 1 && result == "2 selected" && Selected.SequenceEqual(new[]{5,6}),
                "anchor-after" or "range-before" => Writes == (mode == "anchor-after" ? 1 : 2) && result == "1 selected",
                "clear" or "clear-after" => Writes == 1 && result == "selection cleared" && Selected.Count == 0,
                "clear-before" => Writes == 1 && result == "2 still selected",
                _ => result.StartsWith("selected count unavailable")
            };
            Console.WriteLine($"mode={mode} writes={Writes} count={Selected.Count} response={result} pass={ok}");
            if (!ok) failed++;
        }
        return failed;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value ($program,$selection,$tests -join [Environment]::NewLine) -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
