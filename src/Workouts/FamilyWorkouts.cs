namespace Workouts;

public sealed record FamilyWorkout(Text Name, Text About, Workout Workout);

/// <summary>
/// Workouts for a few people before one television: easy, without equipment, and with little getting up and down. Each has a video that was made
/// beforehand (tools/video), because a television plays a file. A new one goes at the end: the videos are named by the place in the list.
/// </summary>
public static class FamilyWorkouts
{
    public static readonly IReadOnlyList<FamilyWorkout> All =
    [
        Of(new("All together", "כולם ביחד"), new("Starts standing and ends on the floor, once through.", "מתחילים בעמידה ומסיימים על הרצפה, סיבוב אחד."),
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.SingleLegStand, ExerciseId.BirdDog, ExerciseId.Bridge, ExerciseId.CatCow, ExerciseId.ChildPose),
    ];

    private static FamilyWorkout Of(Text name, Text about, params ExerciseId[] exercises) =>
        new(name, about, new Workout(Workout.Strength, Amount.Seconds(30), 15, 1, [.. exercises.Select(e => new WorkoutStep(e, null, null, Exercises.Get(e).Revision))]));
}
