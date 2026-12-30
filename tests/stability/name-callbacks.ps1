$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '../..')
$work = Join-Path $root ('artifacts/name-callbacks-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $work | Out-Null
$project = @'
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>
  <ItemGroup>
    <Compile Include="../../FM27Access.Plugin/Server/Features/PlayerNameRequests.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/EntityLinkName.cs" />
    <Compile Include="../../FM27Access.Plugin/Server/NativeValueRevision.cs" />
    <Compile Include="../../FM27Access.Speech/Degrade.cs" />
  </ItemGroup>
</Project>
'@
$program = @'
using FM27Access.Plugin.Server;
using SI.Bindable;
using SI.Bindable.Bindings;
using SI.Core;
namespace Il2CppSystem
{
    class Object
    {
        public T TryCast<T>() where T : class => this as T;
    }
}
namespace FM.UI
{
    class DatabaseRecordReference(int id) : Il2CppSystem.Object
    {
        public int CombinedIndexAndType => id;
    }
}
namespace SI.Core
{
    class TypedValue(int reference, string text = null) : Il2CppSystem.Object
    {
        public int Reference => reference;
        public Il2CppSystem.Object Get() => new FM.UI.DatabaseRecordReference(reference);
        public string AsString() => text;
    }
    static class GameSubsystems
    {
        public static T Get<T>() where T : new() => new();
    }
}
namespace SI.Translation
{
    static class TranslationManager { public static string CurrentLanguage = "English"; }
}
namespace SI.Bindable.Bindings
{
    record struct Key(ulong m_key);
    class ValueChangedCallback(Action<Key, TypedValue> callback)
    {
        public static implicit operator ValueChangedCallback(Action<Key, TypedValue> callback) => new(callback);
        public void Fire(Key key, TypedValue value) => callback(key, value);
    }
}
namespace SI.Bindable
{
    class BindingRoot : Il2CppSystem.Object { public Key Key { get; set; } = new(1); }
    class BindingSubsystem
    {
        public bool TryGetNode(ref Key key, out BindingRoot node)
        {
            node = new BindingRoot { Key = key };
            return true;
        }
    }
    static class BindingUtils
    {
        public static int Requests;
        public static bool Synchronous;
        public static ValueChangedCallback Callback;
        public static Key Request(BindingSubsystem system, Key parent, TypedValue entity,
            string path, Il2CppSystem.Object owner, ValueChangedCallback callback)
        {
            Requests++;
            Callback = callback;
            if (Synchronous) Deliver(parent, entity.Reference, "Cached " + entity.Reference);
            return parent;
        }
        public static void Deliver(Key key, int id, string name)
        {
            var bytes = new byte[] { 102,101,114,100 }.Concat(BitConverter.GetBytes(id)).ToArray();
            Callback.Fire(key, new TypedValue(id, "\u0001" + Convert.ToBase64String(bytes) + "\u0002" + name + "\u0001"));
        }
    }
}
namespace FM27Access.Speech
{
    static class Log { public static void Warn(string text) { } }
}
namespace FM27Access.Plugin.Server
{
    static class InteractivePanels
    {
        public class Panel { public IntPtr Pointer => new(73); public BindingRoot m_bindingRoot = new(); }
        public record PanelView(Panel Panel);
        public static Panel Instance = new();
        public static IReadOnlyList<PanelView> Current() => new[] { new PanelView(Instance) };
    }
    static class BindingRecords
    {
        public static FM.UI.DatabaseRecordReference PersonOf(TypedValue person) => new(person.Reference);
        public static BindingRoot FindNode(BindingRoot root, string path, int depth) => root;
    }
    static class SyntheticTables { public static string CleanOrNull(string text) => text?.Trim(); }
    static class ActionScreen { public static bool Matches(string a, string b) => a == b; }
}
static class Program
{
    static int failures;
    static void Check(string label, bool valid)
    {
        Console.WriteLine($"{label} pass={valid}");
        if (!valid) failures++;
    }
    static string Name(ulong key, int reference)
        => PlayerNameRequests.NameFor("test", new Key(key), new TypedValue(reference));
    static int Main()
    {
        Check("initial request", Name(10,1) == null);
        BindingUtils.Deliver(new Key(10), 1, "Ana");
        Check("verified answer", Name(10,1) == "Ana");
        Check("one request", BindingUtils.Requests == 1);
        Name(11,2);
        BindingUtils.Deliver(new Key(11), 99, "Previous");
        Check("foreign answer ignored", Name(11,2) == null);
        BindingUtils.Deliver(new Key(11), 2, "Bia");
        Check("matching answer after stale key", Name(11,2) == "Bia");
        Name(12,3);
        BindingUtils.Synchronous = true;
        Name(12,4);
        BindingUtils.Synchronous = false;
        Check("synchronous answer on reused key", Name(12,4) == "Cached 4");
        BindingUtils.Deliver(new Key(12),3,"Cris");
        Check("prior request still owned", Name(12,3) == "Cris");
        Name(13,5);
        InteractivePanels.Instance.m_bindingRoot.Key = new(7);
        Name(13,6);
        BindingUtils.Deliver(new Key(13),5,"Stale");
        BindingUtils.Deliver(new Key(13),6,"Daniel");
        Check("replacement root", Name(13,6) == "Daniel");
        BindingUtils.Deliver(new Key(13),6,"Duplicate");
        Check("duplicate ignored", Name(13,6) == "Daniel");
        Name(14,7);
        Name(14,8);
        BindingUtils.Deliver(new Key(14),8,"Elisa");
        BindingUtils.Deliver(new Key(14),7,"Filipe");
        Check("shared key different records", Name(14,7) == "Filipe" && Name(14,8) == "Elisa");
        var random = new Random(3211);
        int completed = 0;
        for (int round = 0; round < 100; round++)
        {
            InteractivePanels.Instance.m_bindingRoot.Key = new((ulong)(100 + round));
            var pending = Enumerable.Range(1,100).Select(n => (Key: new Key((ulong)(n % 7)), Id: n)).ToArray();
            foreach (var item in pending) Name(item.Key.m_key, item.Id);
            foreach (var item in pending.OrderBy(_ => random.Next()))
            {
                BindingUtils.Deliver(item.Key, 9000, "Foreign");
                BindingUtils.Deliver(item.Key, item.Id, "Player " + item.Id);
                BindingUtils.Deliver(item.Key, item.Id, "Duplicate");
                if (Name(item.Key.m_key, item.Id) == "Player " + item.Id) completed++;
            }
        }
        Check($"seed 3211 names={completed}", completed == 10000);
        return failures;
    }
}
'@
Set-Content -LiteralPath (Join-Path $work 'Fixture.csproj') -Value $project -Encoding utf8
Set-Content -LiteralPath (Join-Path $work 'Program.cs') -Value $program -Encoding utf8
& (Join-Path $root '.tools/dotnet/dotnet.exe') run --project (Join-Path $work 'Fixture.csproj') -c Release
exit $LASTEXITCODE
