namespace Workouts;

/// <param name="Value">Seconds for the whole step, both sides together; or repetitions of each side.</param>
public readonly record struct Amount(int Value, bool IsTime)
{
    public static Amount Seconds(int seconds) => new(seconds, true);
    public static Amount Repetitions(int count) => new(count, false);
}

/// <summary>One exercise of a workout. Without its own amount or rest it has those of the workout.</summary>
/// <param name="Rest">Seconds of rest after it.</param>
/// <param name="Revision">The <see cref="Workouts.Exercise.Revision"/> that the maker of the workout saw.</param>
public sealed record WorkoutStep(ExerciseId Exercise, Amount? Amount = null, int? Rest = null, int Revision = 0);

/// <param name="Kind">One letter, a label only. One that a page doesn't know is shown as a plain workout.</param>
/// <param name="Rest">Seconds after every step but the very last of the workout; so the last step's rest is the one between rounds.</param>
public sealed record Workout(char Kind, Amount Amount, int Rest, int Rounds, IReadOnlyList<WorkoutStep> Steps, string? Name = null)
{
    public const char Core = 'c';
    public const char Strength = 's';
    public const char Mobility = 'm';
    public const char WarmUp = 'w';
    /// <summary>Quick rounds, which the voice counts on the beat of the music.</summary>
    public const char Beat = 'b';

    public Amount AmountOf(WorkoutStep step) => step.Amount ?? Amount;

    public int RestOf(WorkoutStep step) => step.Rest ?? Rest;
}
