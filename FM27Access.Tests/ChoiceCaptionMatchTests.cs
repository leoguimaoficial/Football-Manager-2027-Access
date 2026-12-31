using FM27Access.Plugin.Server;

namespace FM27Access.Tests;

public class ChoiceCaptionMatchTests
{
    [Theory]
    [InlineData(2, "Relatórios", 1)]
    [InlineData(2, "Estatísticas", 2)]
    [InlineData(2, "Atributos", 2)]
    [InlineData(2, null, 2)]
    [InlineData(0, "Relatórios", 0)]
    [InlineData(-1, "Relatórios", -1)]
    public void OnlyAVisitedFolderCanYieldToTheVisibleLeaf(int current, string? face, int expected)
        => Assert.Equal(expected, ChoiceCaptionMatch.NavigationCursor(current, face,
            new[] { "Geral", "Relatórios", "Estatísticas" }, new[] { false, false, true }));

    [Fact]
    public void DuplicateOrPartialPopupKeepsTheNativeCursor()
    {
        var folders = new[] { false, false, true };
        Assert.Equal(2, ChoiceCaptionMatch.NavigationCursor(2, "Relatórios",
            new[] { "Relatórios", "Relatórios", "Estatísticas" }, folders));
        Assert.Equal(2, ChoiceCaptionMatch.NavigationCursor(2, "Relatórios",
            new[] { "Relatórios", "Estatísticas" }, folders));
    }

    [Theory]
    [InlineData(0, 0, 0, true, false, "Básico", "Básico")]
    [InlineData(1, 1, 1, false, true, "Detalhado", "Detalhes")]
    [InlineData(1, 1, 0, false, true, "Detalhado", null)]
    [InlineData(1, 0, 1, false, true, "Detalhado", null)]
    [InlineData(1, 1, 1, true, false, "Básico", null)]
    [InlineData(1, 1, 1, true, true, "Detalhado", null)]
    [InlineData(1, 1, 1, false, false, "Detalhado", null)]
    [InlineData(1, 1, 1, false, true, "", null)]
    [InlineData(1, null, 1, false, true, "Detalhado", null)]
    [InlineData(-1, -1, -1, false, true, "Detalhado", null)]
    public void ResultViewRequiresTheLiveBranchAndBothNumericValues(int index, int? selected,
        int? bound, bool basic, bool detailed, string face, string? expected)
        => Assert.Equal(expected, ChoiceCaptionMatch.ResultView(new[] { "Básico", "Detalhes" },
            index, selected, bound, basic, detailed, face));

    [Fact]
    public void RestoredNativeCaptionIdentifiesItsActualOptionRatherThanTheOldCachedOrdinal()
        => Assert.Equal(0, ChoiceCaptionMatch.Unique("Nenhuma Seleccionada", new[]{"Nenhuma Seleccionada","Médio ofensivo (Direito)","Ponta-de-lança (Centro)"}));

    [Fact]
    public void DuplicateOfficialNamesAreAmbiguousEvenIfOneOccupiedTheCachedPosition()
        => Assert.Equal(-1, ChoiceCaptionMatch.Unique("Same", new[]{"Same","Other","Same"}));

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("missing")]
    [InlineData("none")]
    [InlineData(" None ")]
    public void MissingOrDifferentCaptionsNeverGuessACurrentOption(string? caption)
        => Assert.Equal(-1, ChoiceCaptionMatch.Unique(caption, new[]{"None","One"}));

    [Fact]
    public void EmptyUnboundRowsDoNotOffsetTheNativeOptionIndex()
        => Assert.Equal(2, ChoiceCaptionMatch.Unique("Official", new string?[]{null,"", "Official"}));
}
