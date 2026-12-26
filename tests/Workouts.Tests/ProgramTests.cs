using System.Text.Json;

namespace Workouts.Tests;

public class ProgramTests
{
    private static readonly JsonElement Examples = JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "programs.json"))).RootElement;

    /// <summary>The same list is read by tests/js/program.test.mjs.</summary>
    [Fact]
    public void Every_example_program_is_read_as_agreed() => Assert.All(Examples.EnumerateArray(), example =>
    {
        var code = example.GetProperty("code").GetString()!;
        var read = ProgramCode.Read(code);
        Assert.Equal(example.GetProperty("result").GetString(), read.Status switch
        {
            CodeStatus.Ok => "ok", CodeStatus.Newer => "newer", CodeStatus.UnknownExercise => "unknown", _ => "bad",
        });
        Assert.Equal(example.TryGetProperty("at", out var at) ? at.GetInt32() : 0, read.UnknownAt);
        if (read.Program is not { } p)
        {
            return;
        }
        var agreed = example.GetProperty("program");
        Assert.Equal(agreed.GetProperty("name").GetString(), p.Name);
        Assert.Equal(agreed.GetProperty("weeks").GetInt32(), p.Weeks);
        Assert.Equal(agreed.GetProperty("week").EnumerateArray().Select(x => x.GetInt32()), p.Week);
        Assert.Equal(agreed.GetProperty("codes").EnumerateArray().Select(x => WorkoutCode.Write(WorkoutCode.Read(x.GetString()).Workout!)), p.Workouts.Select(WorkoutCode.Write));
        Assert.Equal((More(agreed.GetProperty("seconds")), More(agreed.GetProperty("rounds"))), (p.MoreSeconds, p.MoreRounds));
        Assert.Equal(code, ProgramCode.Write(p));
        Assert.Equal(CodeStatus.Newer, WorkoutCode.Read(code).Status);
    });

    [Fact]
    public void A_program_grows_from_its_week_on()
    {
        var program = ProgramCode.Read(Examples[1].GetProperty("code").GetString()).Program!;
        Assert.Equal(program.Workouts[0], ProgramCode.At(program, 1, 1));
        var third = ProgramCode.At(program, 3, 2);
        Assert.Equal((2, "45 70 45"), (third.Rounds, string.Join(' ', third.Steps.Select(s => third.AmountOf(s).Value)))); // the split squat has two sides
        Assert.Equal(4, ProgramCode.At(program, 5, 4).Rounds);
    }

    private static More? More(JsonElement rule) => rule.ValueKind == JsonValueKind.Null ? null : new More(rule.GetProperty("from").GetInt32(), rule.GetProperty("amount").GetInt32());
}
