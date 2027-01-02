using System.Globalization;
using System.Text.Json;

namespace Workouts.Tests;

public class WorkoutTests
{
    /// <summary>The same list is read by tests/js/code.test.mjs.</summary>
    [Fact]
    public void Every_example_code_is_read_as_agreed()
    {
        using var file = JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "codes.json")));
        Assert.All(file.RootElement.EnumerateArray(), example =>
        {
            var code = example.GetProperty("code").GetString()!;
            var read = WorkoutCode.Read(code);
            Assert.Equal(example.GetProperty("result").GetString(), read.Status switch
            {
                CodeStatus.Ok => "ok", CodeStatus.Newer => "newer", CodeStatus.UnknownExercise => "unknown", _ => "bad",
            });
            Assert.Equal(example.TryGetProperty("at", out var at) ? at.GetInt32() : 0, read.UnknownAt);
            if (read.Workout is not { } w)
            {
                return;
            }
            var agreed = example.GetProperty("workout");
            Assert.Equal(agreed.GetProperty("kind").GetString(), w.Kind.ToString());
            Assert.Equal(agreed.GetProperty("name").GetString(), w.Name);
            Assert.Equal(agreed.GetProperty("rounds").GetInt32(), w.Rounds);
            Assert.Equal((agreed.GetProperty("unit").GetString() == "s", agreed.GetProperty("amount").GetInt32(), agreed.GetProperty("rest").GetInt32()), (w.Amount.IsTime, w.Amount.Value, w.Rest));
            Assert.Equal(
                agreed.GetProperty("steps").EnumerateArray().Select(s => $"{s.GetProperty("exercise")} {s.GetProperty("unit")}{s.GetProperty("amount")} p{s.GetProperty("rest")} v{s.GetProperty("revision")}"),
                w.Steps.Select(s => $"{(int)s.Exercise} {(w.AmountOf(s).IsTime ? 's' : 'r')}{w.AmountOf(s).Value} p{w.RestOf(s)} v{s.Revision}"));
            var now = example.GetProperty("now").GetString();
            Assert.Equal(now, WorkoutCode.Write(w)); // what is written now, and it opens the same workout
            Assert.Equal(now, WorkoutCode.Write(WorkoutCode.Read(now).Workout!));
        });
    }

    [Fact]
    public void A_code_is_the_same_in_every_culture()
    {
        var before = CultureInfo.CurrentCulture;
        try
        {
            foreach (var culture in new[] { "he-IL", "ar-SA", "tr-TR", "fa-IR" })
            {
                CultureInfo.CurrentCulture = new CultureInfo(culture);
                var code = WorkoutCode.Write(WorkoutCode.Read("1.c.s40p20.3.5-12r10.z").Workout!);
                Assert.Equal(code, WorkoutCode.Write(WorkoutCode.Read(code).Workout!));
            }
        }
        finally
        {
            CultureInfo.CurrentCulture = before;
        }
    }

    /// <summary>The page works out the same number in JavaScript (tests/js/clock.test.mjs).</summary>
    [Fact]
    public void The_day_number_is_the_one_the_page_uses() => Assert.Equal(739_981, new DateOnly(2027, 1, 1).DayNumber);

    [Fact]
    public void A_step_that_repeats_the_default_is_written_short()
    {
        var workout = new Workout('c', Amount.Seconds(40), 20, 1, [new(ExerciseId.Plank, Amount.Seconds(40), 20)]);
        Assert.Equal(WorkoutCode.Write(WorkoutCode.Read("1.c.s40p20.1.14.z").Workout!), WorkoutCode.Write(workout));
    }

    [Fact]
    public void What_cannot_be_read_cannot_be_written()
    {
        var good = new Workout('c', Amount.Seconds(40), 20, 1, [new(ExerciseId.Plank)]);
        Workout[] bad =
        [
            good with { Kind = 'C' }, good with { Rounds = 0 }, good with { Steps = [] }, good with { Rest = -1 }, good with { Amount = Amount.Seconds(4) },
            good with { Name = "" }, good with { Name = "a\u202Eb" }, good with { Steps = [new(ExerciseId.PelvicFloor)] }, good with { Steps = [new((ExerciseId)500)] },
        ];
        Assert.All(bad, w => Assert.Throws<ArgumentException>(() => WorkoutCode.Write(w)));
    }

    [Fact]
    public void The_workout_of_the_day_changes_every_day_and_needs_nothing_at_home()
    {
        var day = new DateOnly(2027, 1, 1);
        foreach (var goal in Enum.GetValues<WorkoutGoal>())
        {
            foreach (var level in Enum.GetValues<WorkoutLevel>())
            {
                for (var i = 0; i < 30; i++)
                {
                    var ready = ReadyWorkouts.On(day.AddDays(i), goal, level);
                    Assert.Equal((goal, goal == WorkoutGoal.Park), (ready.Goal, ready.Needs.Count > 0)); // an outdoor gym always needs its bars
                    Assert.NotEqual(ready, ReadyWorkouts.On(day.AddDays(i + 1), goal, level));
                }
            }
        }
    }

    [Fact]
    public void More_work_less_rest_or_a_harder_exercise_never_make_a_workout_easier()
    {
        static Workout Of(int work, int rest, int rounds, params ExerciseId[] steps) => new(Workout.Beat, Amount.Seconds(work), rest, rounds, [.. steps.Select(s => new WorkoutStep(s))]);
        var usual = Difficulty.Score(Of(20, 10, 4, ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.Plank));
        Assert.True(Difficulty.Score(Of(30, 10, 4, ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.Plank)) > usual);
        Assert.True(Difficulty.Score(Of(20, 10, 5, ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.Plank)) > usual);
        Assert.True(Difficulty.Score(Of(20, 10, 4, ExerciseId.LegsUpCrunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.Plank)) > usual);
        Assert.True(Difficulty.Score(Of(20, 20, 4, ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.Plank)) < usual);
        Assert.Equal(WorkoutLevel.Easy, ReadyWorkouts.All.Single(w => w.Name.En == "Four on the beat").Level); // between easy and medium, as people who did it said
        Assert.True(ReadyWorkouts.All.Select(w => w.Level).Distinct().Count() == 5);
    }

    /// <summary>It is what a new visitor sees, at the level that the page begins with (page/app.js).</summary>
    [Fact]
    public void The_whole_body_at_an_easy_level_is_never_a_harder_workout() =>
        Assert.All(Enumerable.Range(0, 30), i => Assert.True(ReadyWorkouts.On(new DateOnly(2027, 1, 1).AddDays(i), WorkoutGoal.Whole, WorkoutLevel.Easy).Level <= WorkoutLevel.Easy));

    /// <summary>The tag promises that nobody lies down or needs a mat.</summary>
    [Fact]
    public void What_is_done_standing_begins_on_the_feet()
    {
        Assert.All(Exercises.All.Where(e => Standing.Is(e.Id)), e => Assert.DoesNotMatch(@"^(Lie|Sit|Kneel|On your|On hands|Hands on the floor|On the)\b", e.How[0].En));
        Assert.All(new[] { "All of it standing", "A break from sitting", "Belly and aerobic, standing" }, name => Assert.True(Standing.Is(ReadyWorkouts.All.Single(w => w.Name.En == name).Workout), name));
        Assert.All(new[] { ExerciseId.Plank, ExerciseId.Crunch, ExerciseId.Bridge, ExerciseId.PushUp, ExerciseId.MountainClimber, ExerciseId.SitToStand }, id => Assert.False(Standing.Is(id)));
        Assert.True(ReadyWorkouts.All.Single(w => w.Name.En == "Belly and aerobic, standing").IsAerobic);
    }

    [Fact]
    public void Every_ready_workout_keeps_to_its_level_and_its_name_fits_a_link()
    {
        ExerciseId[] planks = [ExerciseId.KneePlank, ExerciseId.Plank, ExerciseId.KneeSidePlank, ExerciseId.SidePlank];
        Assert.All(ReadyWorkouts.All, ready =>
        {
            var steps = ready.Workout.Steps;
            Assert.All(steps, s => Assert.True(Exercises.Get(s.Exercise) is { NotRecommended: null } e && e.Level <= (int)ready.Level + 1, $"{s.Exercise}"));
            Assert.True(ready.Name.En == "Plank before lunch" || steps.Zip(steps.Skip(1)).All(p => p.First.Exercise != p.Second.Exercise), "twice in a row"); // there it is the challenge
            Assert.True(ready.Goal != WorkoutGoal.Belly || planks.Contains(steps[^1].Exercise), "a belly workout ends with a plank");
            foreach (var name in new[] { ready.Name.He, ready.Name.En })
            {
                Assert.Equal(name, WorkoutCode.Read(WorkoutCode.Write(ready.Workout with { Name = name })).Workout!.Name);
            }
        });
        Assert.Equal(ReadyWorkouts.All.Count, ReadyWorkouts.All.Select(w => WorkoutCode.Write(w.Workout)).Distinct().Count());
        Assert.Equal(ReadyWorkouts.All.Count, ReadyWorkouts.All.Select(w => w.Name.He).Distinct().Count());
    }

    /// <summary>The work, the rests, and no rest after the last one: from about five minutes to about twenty.</summary>
    [Fact]
    public void A_family_workout_is_easy_and_needs_nothing() => Assert.All(FamilyWorkouts.All.SelectMany(w => w.Workout.Steps).Select(s => Exercises.Get(s.Exercise)), e =>
    {
        Assert.InRange(e.Level, 1, 2);
        Assert.Empty(e.Needs);
    });

    [Fact]
    public void Every_ready_workout_takes_from_four_to_twenty_one_minutes() => Assert.All(ReadyWorkouts.All, ready =>
    {
        var w = ready.Workout;
        var seconds = (w.Rounds * w.Steps.Sum(s => w.AmountOf(s).Value + w.RestOf(s))) - w.RestOf(w.Steps[^1]);
        Assert.InRange(seconds, 240, 21 * 60);
    });
}
