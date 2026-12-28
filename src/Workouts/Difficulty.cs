namespace Workouts;

/// <summary>
/// How hard a workout is, from what is in it: how hard its exercises are and for how long each is done, how much of the time is rest, and how long all of it takes.
/// The numbers are our own judgement and not a measurement.
/// </summary>
public static class Difficulty
{
    private const double UsualWork = 0.65;    // of the time, when 40 seconds of work have 20 of rest
    private const double UsualMinutes = 10;
    private const int SecondsOfOne = 3;       // for a repetition

    /// <summary>About 1 to 5. More rest makes it easier, a round more makes it harder.</summary>
    public static double Score(Workout workout)
    {
        double work = 0, rest = 0, hard = 0;
        foreach (var step in workout.Steps)
        {
            var amount = step.Amount ?? workout.Amount;
            var seconds = amount.IsTime ? amount.Value : amount.Value * SecondsOfOne;
            work += seconds;
            rest += step.Rest ?? workout.Rest;
            hard += seconds * Exercises.Get(step.Exercise).Level;
        }
        var minutes = (work + rest) * workout.Rounds / 60;
        return (hard / work) + (2 * ((work / (work + rest)) - UsualWork)) + (0.4 * Math.Log2(Math.Max(3, minutes) / UsualMinutes));
    }

    /// <summary>One that has a hard exercise is never more than one level easier than it, whatever the others are. Two of the hardest, such as pull-ups and dips, make it one of the hardest.</summary>
    public static WorkoutLevel Of(Workout workout)
    {
        var levels = workout.Steps.Select(s => s.Exercise).Distinct().Select(e => Exercises.Get(e).Level).ToList();
        return levels.Count(l => l == Exercise.MaxLevel) > 1 ? WorkoutLevel.VeryHard : Of(Math.Max(Score(workout), levels.Max() - 1));
    }

    internal static WorkoutLevel Of(double score) => (WorkoutLevel)Math.Clamp((int)Math.Round(score), 1, Exercise.MaxLevel);
}
