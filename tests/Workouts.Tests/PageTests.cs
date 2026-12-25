using System.Text.RegularExpressions;
using Workouts.PageBuilder;

namespace Workouts.Tests;

public class PageTests
{
    [Fact]
    public void Every_word_the_page_asks_for_is_there()
    {
        var root = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(root!.FullName, "Workouts.slnx")))
        {
            root = root.Parent;
        }
        var script = string.Concat(Directory.GetFiles(Path.Combine(root.FullName, "page"), "*.js").Select(File.ReadAllText));
        var asked = Regex.Matches(script, @"\bt\('([a-zA-Z0-9]+)'\s*[,)]").Select(m => m.Groups[1].Value).ToHashSet();
        Assert.True(asked.Count > 20);
        Assert.Empty(asked.Except(PageTexts.Texts.Keys));
    }

    [Fact]
    public void A_text_has_the_same_blanks_in_both_languages() => Assert.All(PageTexts.Texts, t =>
        Assert.Equal(Regex.Matches(t.Value.En, @"\{\d\}").Select(m => m.Value).Order(), Regex.Matches(t.Value.He, @"\{\d\}").Select(m => m.Value).Order()));

    [Fact]
    public void Every_word_of_a_drawing_has_a_text() => Assert.All(Enum.GetValues<MoveWord>(), w => Assert.NotEmpty(PageTexts.Of(w).He));
}
