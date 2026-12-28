namespace Workouts;

/// <summary>What an exercise prepares in a warm-up.</summary>
public enum WarmUpFor
{
    /// <summary>Gets the whole body moving, so it comes first.</summary>
    Moving,
    Legs,
    Upper,
    Core,
}

/// <summary>The exercises that suit a warm-up: easy movement without equipment, and nothing that is held or tires. The choice is our judgement (DESIGN.md §4).</summary>
public static class WarmUps
{
    public static IReadOnlyList<WarmUpFor> Of(ExerciseId exercise) => exercise switch
    {
        ExerciseId.MarchInPlace or ExerciseId.JogInPlace or ExerciseId.ButtKicks or ExerciseId.HighKnees => [WarmUpFor.Moving],
        ExerciseId.LegSwing or ExerciseId.AnkleRock or ExerciseId.HeelRaiseBoth or ExerciseId.Squat or ExerciseId.HipHingeTwo => [WarmUpFor.Legs],
        ExerciseId.WallSlide or ExerciseId.WallPushUp or ExerciseId.PronePull or ExerciseId.CrawlArms => [WarmUpFor.Upper],
        ExerciseId.BackRotation => [WarmUpFor.Upper, WarmUpFor.Core],
        ExerciseId.CatCow or ExerciseId.BirdDog or ExerciseId.Bridge => [WarmUpFor.Core],
        _ => [],
    };
}
