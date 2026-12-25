using System.Text.Json;
using System.Text.RegularExpressions;
using Workouts.PageBuilder;

namespace Workouts.Tests;

public class PageTests
{
    [Fact]
    public void Every_word_the_page_asks_for_is_there()
    {
        var script = string.Concat(Directory.GetFiles(Path.Combine(Root, "page"), "*.js").Select(File.ReadAllText));
        var asked = Regex.Matches(script, @"\bt\('([a-zA-Z0-9]+)'\s*[,)]").Select(m => m.Groups[1].Value).ToHashSet();
        Assert.True(asked.Count > 20);
        Assert.Empty(asked.Except(PageTexts.Texts.Keys));
    }

    [Fact]
    public void A_text_has_the_same_blanks_in_both_languages() => Assert.All(PageTexts.Texts, t =>
        Assert.Equal(Regex.Matches(t.Value.En, @"\{\d\}").Select(m => m.Value).Order(), Regex.Matches(t.Value.He, @"\{\d\}").Select(m => m.Value).Order()));

    [Fact]
    public void All_the_equipment_has_a_name() => Assert.All(Enum.GetValues<Equipment>(), e => Assert.Contains("needs-" + e.ToString().ToLowerInvariant(), PageTexts.Texts.Keys));

    [Fact]
    public void Every_word_of_a_drawing_has_a_text() => Assert.All(Enum.GetValues<MoveWord>(), w => Assert.NotEmpty(PageTexts.Of(w).He));

    /// <summary>A changed text needs a new recording: change lines.json and record the line again.</summary>
    [Fact]
    public void Every_recorded_line_has_its_text_and_says_the_name_of_the_exercise()
    {
        var lines = JsonSerializer.Deserialize<Dictionary<string, Dictionary<string, string>>>(File.ReadAllText(Path.Combine(Root, "tools", "voice", "lines.json")))!;
        var texts = lines.SelectMany(l => l.Value.Keys.Select(name => $"{l.Key}/{name}")).Order(StringComparer.Ordinal);
        Assert.Equal(texts, Page.Sounds(Path.Combine(Root, "page")).Where(s => s.Contains('/')));
        foreach (var (name, text) in lines["he"].Where(l => int.TryParse(l.Key, out _)))
        {
            Assert.Equal("התרגיל הבא: " + Exercises.Get((ExerciseId)int.Parse(name)).Name.He, text);
        }
    }

    [Fact]
    public void Every_ready_workout_can_be_heard_in_Hebrew()
    {
        var sounds = Page.Sounds(Path.Combine(Root, "page"));
        Assert.All(ReadyWorkouts.All.SelectMany(w => w.Workout.Steps).Select(s => (int)s.Exercise).Distinct(), number =>
        {
            Assert.Contains($"he/{number}", sounds);
            Assert.Contains($"he/{number}-how", sounds);
        });
    }

    private static string Root { get; } = FindRoot();

    private static string FindRoot()
    {
        var root = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(root!.FullName, "Workouts.slnx")))
        {
            root = root.Parent;
        }
        return root.FullName;
    }
}
