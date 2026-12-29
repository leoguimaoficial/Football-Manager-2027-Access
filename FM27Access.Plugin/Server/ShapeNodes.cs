#nullable enable
using FM27Access.Navigation;

namespace FM27Access.Plugin.Server;

// Record the common prefix and ordinary controls once. A streamed table
// contributes its own node to both signatures, but its recycled descendants
// belong only to the complete shape. Some tables additionally expose a
// stable header in the walk signature.
internal sealed class ShapeNodes
{
    private readonly List<(string name, int childCount)> _nodes;
    internal ShapeNodes? Projection { get; }
    internal bool ExcludeStreamedRows { get; }

    internal ShapeNodes(bool excludeStreamedRows = false, bool captureBoth = false)
    {
        _nodes = new();
        ExcludeStreamedRows = excludeStreamedRows;
        if (captureBoth) Projection = new ShapeNodes(excludeStreamedRows: true);
    }

    internal void Add((string name, int childCount) node)
    {
        _nodes.Add(node);
        Projection?._nodes.Add(node);
    }

    internal ShapeNodes? TableChildren()
    {
        if (ExcludeStreamedRows) return null;
        return Projection == null ? this : new ShapeNodes(_nodes);
    }

    private ShapeNodes(List<(string name, int childCount)> nodes) => _nodes = nodes;

    internal string Signature() => ScreenShape.Compose(_nodes);
}
