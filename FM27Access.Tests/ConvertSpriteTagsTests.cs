using FM27Access.Speech;

namespace FM27Access.Tests;

public class ConvertSpriteTagsTests : IDisposable
{
    public ConvertSpriteTagsTests()
    {
        TextFilters.ClearSpriteNames();
        TextFilters.RegisterSpriteName("captain", "captain");
        TextFilters.RegisterSpriteName("injury", "injured");
    }

    public void Dispose()
    {
        TextFilters.ClearSpriteNames();
    }

    [Fact]
    public void NoSpriteTags_PassesThrough()
    {
        Assert.Equal("Player scored a goal", TextFilters.ConvertSpriteTags("Player scored a goal"));
    }

    [Fact]
    public void EmptyString_ReturnsEmpty()
    {
        Assert.Equal("", TextFilters.ConvertSpriteTags(""));
    }

    [Fact]
    public void KnownSprite_IsReplaced()
    {
        Assert.Equal("John Smith captain is ready",
            TextFilters.ConvertSpriteTags("John Smith <sprite name=\"captain\"> is ready"));
    }

    [Fact]
    public void MultipleSprites_AllReplaced()
    {
        Assert.Equal("captain John Smith injured",
            TextFilters.ConvertSpriteTags("<sprite name=\"captain\"> John Smith <sprite name=\"injury\">"));
    }

    [Fact]
    public void CaseInsensitive_Matches()
    {
        Assert.Equal("John Smith captain",
            TextFilters.ConvertSpriteTags("John Smith <Sprite Name=\"Captain\">"));
    }

    [Fact]
    public void UnknownSprite_ReplacedWithUnknownSprite()
    {
        Assert.Equal("John Smith Unknown sprite",
            TextFilters.ConvertSpriteTags("John Smith <sprite name=\"never_seen\">"));
    }

    [Fact]
    public void RepeatedReadsKeepTheFallbackAndBoundTheWarnings()
    {
        var original = Log.WarnFn;
        var messages = new System.Collections.Concurrent.ConcurrentQueue<string>();
        Log.WarnFn = messages.Enqueue;
        try
        {
            for (int i = 0; i < 10000; i++)
            {
                var name = i % 2 == 0 ? "Unmapped" : "UNMAPPED";
                Assert.Equal("Player Unknown sprite", TextFilters.CleanForDisplay($"Player <sprite name=\"{name}\">"));
            }
            Assert.Single(messages);
            Assert.Contains("Unmapped", messages.Single());
            Parallel.For(0, 512, _ => Assert.Equal("Unknown sprite", TextFilters.ConvertSpriteTags("<sprite name=\"unknown\">")));
            Assert.Equal(2, messages.Count);
            for (int i = 0; i < 1000; i++)
                Assert.Equal("Unknown sprite", TextFilters.ConvertSpriteTags($"<sprite name=\"icon-{i}\">"));
            Assert.Equal(65, messages.Count);
            Assert.Contains(messages, message => message.Contains("Further unknown sprite"));
            TextFilters.RegisterSpriteName("Unmapped", "substitute");
            Assert.Equal("substitute", TextFilters.ConvertSpriteTags("<sprite name=\"UNMAPPED\">"));
        }
        finally { Log.WarnFn = original; }
    }

    [Fact]
    public void SelfClosingTag_IsMatched()
    {
        Assert.Equal("John Smith captain",
            TextFilters.ConvertSpriteTags("John Smith <sprite name=\"captain\"/>"));
    }

    [Fact]
    public void ExtraWhitespace_IsMatched()
    {
        Assert.Equal("John Smith captain",
            TextFilters.ConvertSpriteTags("John Smith <sprite  name=\"captain\"  />"));
    }

    [Fact]
    public void AdjacentToOtherTags_OnlySpriteConverted()
    {
        Assert.Equal("<color=#FF0000>captain</color>",
            TextFilters.ConvertSpriteTags("<color=#FF0000><sprite name=\"captain\"></color>"));
    }
}
