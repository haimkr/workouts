namespace Workouts;

public enum WorkoutLevel
{
    Easy = 1,
    Medium = 2,
    Hard = 3,
}

/// <summary>
/// The proposed belly and core workout: five exercises, one of each kind of work (the front of the belly moving, a hold, the
/// back, the sides, and the front once more), by time. The same day gives the same workout, and after <see cref="CycleDays"/>
/// days they start again. The kinds and the times are our own choice, for a healthy adult.
/// </summary>
public static class DailyCore
{
    public const int CycleDays = 6;

    private static readonly ExerciseId[] Moving = [ExerciseId.HeelTap, ExerciseId.CurlUp, ExerciseId.DeadBug, ExerciseId.LegLower];
    private static readonly ExerciseId[] Holds = [ExerciseId.KneePlank, ExerciseId.Plank, ExerciseId.MountainClimber, ExerciseId.HollowHold];
    private static readonly ExerciseId[] Back = [ExerciseId.BirdDog, ExerciseId.BackExtension, ExerciseId.Bridge];
    private static readonly ExerciseId[] SidesOfBelly = [ExerciseId.KneeSidePlank, ExerciseId.SidePlank, ExerciseId.SidePlankDip];

    /// <param name="day">The day by the person's own clock.</param>
    public static Workout On(DateOnly day, WorkoutLevel level, int rounds = 1) => At(day.DayNumber % CycleDays, level, rounds);

    /// <param name="place">The place in the cycle, from 0.</param>
    public static Workout At(int place, WorkoutLevel level, int rounds = 1)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(place);
        var moving = Fitting(Moving, level);
        var first = place % moving.Count;
        var second = (first + 1 + (place / moving.Count % (moving.Count - 1))) % moving.Count;
        var (work, rest) = level switch
        {
            WorkoutLevel.Easy => (30, 20),
            WorkoutLevel.Medium => (40, 20),
            _ => (45, 15),
        };
        ExerciseId[] exercises = [moving[first], Of(Holds), Of(Back), Of(SidesOfBelly), moving[second]];
        return new Workout(Workout.Core, Amount.Seconds(work), rest, rounds, [.. exercises.Select(e => new WorkoutStep(e, Revision: Exercises.Get(e).Revision))]);

        ExerciseId Of(ExerciseId[] kind)
        {
            var fitting = Fitting(kind, level);
            return fitting[place % fitting.Count];
        }
    }

    /// <summary>The exercises of the level and the one below it, so there is something to change.</summary>
    private static List<ExerciseId> Fitting(ExerciseId[] all, WorkoutLevel level)
    {
        var kind = all.Where(e => Exercises.Get(e).NotRecommended is null).ToList();
        var fitting = kind.Where(e => Exercises.Get(e).Level is var l && (l == (int)level || l == (int)level - 1)).ToList();
        return fitting.Count > 0 ? fitting : kind;
    }
}
