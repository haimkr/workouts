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
            Assert.Equal(code, WorkoutCode.Write(w));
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
                const string code = "1.c.s40p20.3.5-12r10.z";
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
        Assert.Equal("1.c.s40p20.1.14.z", WorkoutCode.Write(workout));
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

    [Theory]
    [InlineData(WorkoutLevel.Easy)]
    [InlineData(WorkoutLevel.Medium)]
    [InlineData(WorkoutLevel.Hard)]
    public void The_daily_workout_changes_every_day_and_keeps_to_its_level(WorkoutLevel level)
    {
        var day = new DateOnly(2027, 1, 1);
        for (var i = 0; i < 60; i++)
        {
            var code = WorkoutCode.Write(DailyCore.On(day.AddDays(i), level));
            var steps = WorkoutCode.Read(code).Workout!.Steps;
            Assert.All(steps, s => Assert.True(Exercises.Get(s.Exercise).Level <= (int)level));
            Assert.NotEqual(code, WorkoutCode.Write(DailyCore.On(day.AddDays(i + 1), level)));
            Assert.Equal(code, WorkoutCode.Write(DailyCore.On(day.AddDays(i + DailyCore.CycleDays), level)));
        }
    }

    [Fact]
    public void Every_ready_workout_keeps_to_its_level_ends_with_a_plank_and_its_name_fits_a_link()
    {
        ExerciseId[] planks = [ExerciseId.KneePlank, ExerciseId.Plank, ExerciseId.KneeSidePlank, ExerciseId.SidePlank];
        var codes = new List<string>();
        foreach (var focus in Enum.GetValues<CoreFocus>())
        {
            foreach (var level in Enum.GetValues<WorkoutLevel>())
            {
                var workout = ReadyCore.Of(focus, level);
                Assert.All(workout.Steps, s => Assert.True(Exercises.Get(s.Exercise) is { NotRecommended: null } e && e.Level <= (int)level, $"{focus} {level}: {s.Exercise}"));
                Assert.Contains(workout.Steps[^1].Exercise, planks);
                Assert.True(workout.Steps.Zip(workout.Steps.Skip(1)).All(p => p.First.Exercise != p.Second.Exercise), $"{focus} {level}: twice in a row");
                codes.Add(WorkoutCode.Write(workout));
                foreach (var name in new[] { ReadyCore.NameOf(focus).He, ReadyCore.NameOf(focus).En })
                {
                    Assert.Equal(name, WorkoutCode.Read(WorkoutCode.Write(workout with { Name = name })).Workout!.Name);
                }
            }
        }
        Assert.Equal(codes.Count, codes.Distinct().Count());
    }
}
