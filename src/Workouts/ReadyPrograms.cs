namespace Workouts;

/// <summary>A ready program. Its workouts are ready workouts, so in each language it has a code of its own, with their names.</summary>
public sealed record ReadyProgram(WorkoutGoal Goal, WorkoutLevel Level, Text Name, Text About, TrainingProgram He, TrainingProgram En);

/// <summary>Programs of four weeks, without equipment. The choice, the order and how they grow are our judgement (DESIGN.md §4).</summary>
public static class ReadyPrograms
{
    public static IReadOnlyList<ReadyProgram> All { get; } =
    [
        Of(WorkoutGoal.Whole, WorkoutLevel.Easy, new("Four easy weeks", "ארבעה שבועות להתחלה"), new("The whole body, three times a week. From the third week each exercise is five seconds longer.", "כל הגוף, שלוש פעמים בשבוע. מהשבוע השלישי כל תרגיל ארוך בחמש שניות."),
            "From head to toe", "All of it standing", "From head to toe"),
        Of(WorkoutGoal.Whole, WorkoutLevel.Medium, new("Four stronger weeks", "ארבעה שבועות חזקים"), new("The whole body twice a week and the belly once. From the third week each exercise is five seconds longer.", "כל הגוף פעמיים בשבוע, ובטן פעם אחת. מהשבוע השלישי כל תרגיל ארוך בחמש שניות."),
            "Push, pull and legs", "Quick belly", "A little faster"),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Four weeks of belly", "ארבעה שבועות בטן"), new("Three short belly workouts a week. From the third week each exercise is five seconds longer.", "שלושה אימוני בטן קצרים בשבוע. מהשבוע השלישי כל תרגיל ארוך בחמש שניות."),
            "First belly", "Core and back", "Easy mixed belly"),
    ];

    private static ReadyProgram Of(WorkoutGoal goal, WorkoutLevel level, Text name, Text about, params string[] week)
    {
        var ready = week.Distinct().Select(n => ReadyWorkouts.All.Single(w => w.Name.En == n)).ToList();
        int[] order = [.. week.Select(n => ready.FindIndex(w => w.Name.En == n) + 1)];
        TrainingProgram In(Func<Text, string> language) => new(4, [.. ready.Select(w => w.Workout with { Name = language(w.Name) })], order, language(name), new More(3, 5));
        return new(goal, level, name, about, In(t => t.He), In(t => t.En));
    }
}
