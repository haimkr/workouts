namespace Workouts;

public enum WorkoutLevel
{
    Easy = 1,
    Medium = 2,
    Hard = 3,
}

/// <summary>What a ready workout is mainly about. The value is its place in the list and in the days.</summary>
public enum CoreFocus
{
    Mixed,
    Lower,
    Steady,
    Sides,
    Short,
    Centre,
}

/// <summary>
/// The ready belly workouts, for each level. They are done lying down, by time: small crunches or an easy movement first, then
/// the harder kinds, and a plank to finish. A focus means more exercises of one kind: the parts of the belly don't work alone.
/// The choice, the order and the times are our own, for a healthy adult.
/// </summary>
public static class ReadyCore
{
    public static Text NameOf(CoreFocus focus) => focus switch
    {
        CoreFocus.Mixed => new("Belly, mixed", "בטן משולבת"),
        CoreFocus.Lower => new("Lower belly", "בטן תחתונה"),
        CoreFocus.Steady => new("Core and back", "ליבה וגב"),
        CoreFocus.Sides => new("Sides of the belly", "צדי הבטן"),
        CoreFocus.Short => new("Belly, short", "בטן קצר"),
        CoreFocus.Centre => new("Centre of the belly", "בטן מרכזית"),
        _ => throw new ArgumentOutOfRangeException(nameof(focus), focus, null),
    };

    public static Text AboutOf(CoreFocus focus) => focus switch
    {
        CoreFocus.Mixed => new("Crunches, diagonals and legs, and a plank to finish.", "כפיפות, אלכסונים ורגליים, ופלאנק לסיום."),
        CoreFocus.Lower => new("Mostly leg movements while the lower back stays on the floor, and a plank to finish.", "בעיקר תנועות רגליים כשהגב התחתון צמוד לרצפה, ופלאנק לסיום."),
        CoreFocus.Steady => new("Without crunches: the belly keeps the body steady, and the back works too.", "בלי כפיפות בטן: הבטן שומרת על גוף יציב, וגם הגב עובד."),
        CoreFocus.Sides => new("Mostly diagonals and turns, and a plank to finish.", "בעיקר אלכסונים וסיבובים, ופלאנק לסיום."),
        CoreFocus.Short => new("Four exercises, for a day without time.", "ארבעה תרגילים, ליום שאין בו זמן."),
        CoreFocus.Centre => new("Mostly crunches of a few kinds, and a plank to finish.", "בעיקר כפיפות בטן מכמה סוגים, ופלאנק לסיום."),
        _ => throw new ArgumentOutOfRangeException(nameof(focus), focus, null),
    };

    /// <summary>Without a name: whoever shows it knows the language.</summary>
    public static Workout Of(CoreFocus focus, WorkoutLevel level, int rounds = 1)
    {
        var (work, rest) = level switch
        {
            WorkoutLevel.Easy => (30, 15),
            WorkoutLevel.Medium => (40, 15),
            _ => (45, 10),
        };
        return new Workout(Workout.Core, Amount.Seconds(work), rest, rounds, [.. ExercisesOf(focus, level).Select(e => new WorkoutStep(e, Revision: Exercises.Get(e).Revision))]);
    }

    private static ExerciseId[] ExercisesOf(CoreFocus focus, WorkoutLevel level) => (focus, level) switch
    {
        (CoreFocus.Mixed, WorkoutLevel.Easy) => [ExerciseId.Crunch, ExerciseId.HeelReach, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.KneeTuck, ExerciseId.KneePlank],
        (CoreFocus.Mixed, WorkoutLevel.Medium) => [ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank],
        (CoreFocus.Mixed, _) => [ExerciseId.LegsUpCrunch, ExerciseId.Bicycle, ExerciseId.Scissors, ExerciseId.ReverseCrunch, ExerciseId.HollowHold, ExerciseId.Plank],

        (CoreFocus.Lower, WorkoutLevel.Easy) => [ExerciseId.HeelTap, ExerciseId.KneeTuck, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.KneeTuck, ExerciseId.KneePlank],
        (CoreFocus.Lower, WorkoutLevel.Medium) => [ExerciseId.KneeTuck, ExerciseId.SingleLegLower, ExerciseId.ReverseCrunch, ExerciseId.HeelTap, ExerciseId.DeadBug, ExerciseId.Plank],
        (CoreFocus.Lower, _) => [ExerciseId.ReverseCrunch, ExerciseId.Scissors, ExerciseId.SingleLegLower, ExerciseId.LegLower, ExerciseId.DeadBug, ExerciseId.Plank],

        (CoreFocus.Steady, WorkoutLevel.Easy) => [ExerciseId.HeelTap, ExerciseId.BirdDog, ExerciseId.Bridge, ExerciseId.KneeSidePlank, ExerciseId.BackExtension, ExerciseId.KneePlank],
        (CoreFocus.Steady, WorkoutLevel.Medium) => [ExerciseId.DeadBug, ExerciseId.BirdDog, ExerciseId.Bridge, ExerciseId.SidePlank, ExerciseId.BackExtension, ExerciseId.Plank],
        (CoreFocus.Steady, _) => [ExerciseId.DeadBug, ExerciseId.MountainClimber, ExerciseId.BirdDog, ExerciseId.SidePlankDip, ExerciseId.BackExtension, ExerciseId.Plank],

        (CoreFocus.Sides, WorkoutLevel.Easy) => [ExerciseId.ObliqueCrunch, ExerciseId.HeelReach, ExerciseId.Crunch, ExerciseId.ObliqueCrunch, ExerciseId.HeelReach, ExerciseId.KneeSidePlank],
        (CoreFocus.Sides, WorkoutLevel.Medium) => [ExerciseId.ObliqueCrunch, ExerciseId.HeelReach, ExerciseId.Bicycle, ExerciseId.DeadBug, ExerciseId.ObliqueCrunch, ExerciseId.SidePlank],
        (CoreFocus.Sides, _) => [ExerciseId.ObliqueCrunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.SidePlankDip, ExerciseId.Bicycle, ExerciseId.Plank],

        (CoreFocus.Short, WorkoutLevel.Easy) => [ExerciseId.Crunch, ExerciseId.HeelReach, ExerciseId.KneeTuck, ExerciseId.KneePlank],
        (CoreFocus.Short, WorkoutLevel.Medium) => [ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.Plank],
        (CoreFocus.Short, _) => [ExerciseId.LegsUpCrunch, ExerciseId.Bicycle, ExerciseId.Scissors, ExerciseId.Plank],

        (CoreFocus.Centre, WorkoutLevel.Easy) => [ExerciseId.Crunch, ExerciseId.CurlUp, ExerciseId.KneeTuck, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.KneePlank],
        (CoreFocus.Centre, WorkoutLevel.Medium) => [ExerciseId.Crunch, ExerciseId.LegsUpCrunch, ExerciseId.ReverseCrunch, ExerciseId.CurlUp, ExerciseId.Bicycle, ExerciseId.Plank],
        (CoreFocus.Centre, _) => [ExerciseId.Crunch, ExerciseId.LegsUpCrunch, ExerciseId.ReverseCrunch, ExerciseId.Bicycle, ExerciseId.HollowHold, ExerciseId.Plank],
        _ => throw new ArgumentOutOfRangeException(nameof(focus), focus, null),
    };
}
