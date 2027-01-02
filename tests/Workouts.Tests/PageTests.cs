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

    /// <summary>The browser keeps the number of the last one it saw, so a number that doesn't go up would hide the news.</summary>
    [Fact]
    public void The_news_is_numbered_and_leads_to_what_there_is()
    {
        Assert.Equal(Enumerable.Range(1, News.All.Count).Reverse(), News.All.Select(n => n.Id));
        Assert.All(News.All, n =>
        {
            Assert.All(new[] { n.Title.En, n.Title.He, n.About.En, n.About.He }, Assert.NotEmpty);
            Assert.True(n.Workout is null || ReadyWorkouts.All.Any(w => w.Name.En == n.Workout), n.Workout);
            Assert.True(n.Page is null or "standing" or "challenge" or "guide", n.Page);
        });
    }

    [Fact]
    public void A_tip_leads_to_something_and_is_in_both_languages() => Assert.All(Tips.All, x =>
    {
        Assert.NotEmpty(x.About.En);
        Assert.NotEmpty(x.About.He);
        Assert.Contains(x.Page, new[] { "", "standing", "new", "build", "exercises" });
        Assert.True(x.Page != "" || x.Spot is not null, x.About.En);
        // a name of a class that nothing has would show nothing
        Assert.All(Regex.Matches(x.Spot ?? "", @"\.([a-z-]+)").Select(m => m.Groups[1].Value), name => Assert.Contains(name, File.ReadAllText(Path.Combine(Root, "page", "app.js")) + File.ReadAllText(Path.Combine(Root, "page", "ui.js"))));
    });

    [Fact]
    public void Every_word_of_a_drawing_has_a_text() => Assert.All(Enum.GetValues<MoveWord>(), w => Assert.NotEmpty(PageTexts.Of(w).He));

    /// <summary>A changed text needs a new recording: change lines.json and record the line again.</summary>
    [Fact]
    public void Every_recorded_line_has_its_text_and_says_the_name_of_the_exercise()
    {
        var lines = JsonSerializer.Deserialize<Dictionary<string, Dictionary<string, string>>>(File.ReadAllText(Path.Combine(Root, "tools", "voice", "lines.json")))!;
        var texts = lines.SelectMany(l => l.Value.Keys.Select(name => $"{l.Key}/{name}")).Order(StringComparer.Ordinal);
        Assert.Equal(texts, Page.Sounds(Path.Combine(Root, "page")).Where(s => s.Contains('/')));
        Assert.Equal(lines["he"].Keys.Order(), lines["en"].Keys.Order());
        Assert.All(lines["en"].Where(l => int.TryParse(l.Key, out _)), l => Assert.Equal($"Next exercise: {Exercises.Get((ExerciseId)int.Parse(l.Key)).Name.En}.", l.Value));
        foreach (var (name, text) in lines["he"].Where(l => int.TryParse(l.Key, out _)))
        {
            // vowel marks are only for the voice, where it misreads a word
            Assert.Equal("התרגיל הבא: " + Exercises.Get((ExerciseId)int.Parse(name)).Name.He, Regex.Replace(text, "[\u0591-\u05C7]", ""));
        }
    }

    /// <summary>The files have only numbers, so the list beside them is how a person finds a song.</summary>
    [Fact]
    public void Every_song_is_in_the_list_beside_the_files()
    {
        var songs = Page.Sounds(Path.Combine(Root, "page")).Where(s => !s.Contains('/') && s is not ("beat" or "count-he" or "count-en" or "bell-start" or "bell-end" or "lets-go")).ToList(); // the count of the routines, the bells and the shout
        var list = File.ReadAllText(Path.Combine(Root, "page", "sound", "README.md"));
        var titles = Regex.Matches(File.ReadAllText(Path.Combine(Root, "page", "spoken.js")), @"'?([\w-]+)'?: \['([^']+)', \d+, '\w+'\]").ToDictionary(m => m.Groups[1].Value, m => m.Groups[2].Value);
        Assert.Equal(songs.Order(), titles.Keys.Order());
        Assert.All(titles, t => Assert.Contains($"| {t.Value} | [{t.Key}.mp3]({t.Key}.mp3) |", list));
    }

    /// <summary>One exercise without a recording takes the voice, which is the main way to start, from every workout it is in.</summary>
    [Fact]
    public void Every_exercise_can_be_heard()
    {
        var sounds = Page.Sounds(Path.Combine(Root, "page"));
        Assert.All(Exercises.All.Select(e => (int)e.Id), number => Assert.All(new[] { "he", "en" }, l => Assert.Contains($"{l}/{number}", sounds)));
    }

    [Fact]
    public void Every_ready_workout_can_be_heard()
    {
        var sounds = Page.Sounds(Path.Combine(Root, "page"));
        Assert.All(ReadyWorkouts.All.SelectMany(w => w.Workout.Steps).Select(s => (int)s.Exercise).Distinct(), number =>
        {
            Assert.Contains($"he/{number}", sounds);
            Assert.Contains($"he/{number}-how", sounds);
            Assert.Contains($"en/{number}", sounds);
            Assert.Contains($"en/{number}-how", sounds);
        });
        var lines = JsonSerializer.Deserialize<Dictionary<string, Dictionary<string, string>>>(File.ReadAllText(Path.Combine(Root, "tools", "voice", "lines.json")))!;
        Assert.All(ReadyWorkouts.All, w =>
        {
            var opening = "open-" + Regex.Replace(w.Name.En.ToLowerInvariant(), "[^a-z0-9]+", "-"); // spoken.js finds it by the same rule
            Assert.Equal($"מתחילים אימון {PageTexts.Of(w.Goal).He}: {w.Name.He}", Regex.Replace(lines["he"][opening], "[\u0591-\u05C7]", ""));
            Assert.Equal($"Starting a workout. {PageTexts.Of(w.Goal).En}: {w.Name.En}.", lines["en"][opening]);
        });
        Assert.All(PageTexts.Kinds.Keys, kind => Assert.Contains($"he/open-{kind}", sounds));
    }

    [Fact]
    public void Every_exercise_shows_where_it_is_felt() => Assert.All(Exercises.All.Where(e => e.Id != ExerciseId.PelvicFloor), e =>
    {
        var (main, also) = Muscles.Of(e.Id);
        Assert.NotEmpty(main);
        Assert.Empty(main.Intersect(also));
        Assert.All(main.Concat(also), p => Assert.Contains("part-" + p.ToString().ToLowerInvariant(), PageTexts.Texts.Keys));
    });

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
