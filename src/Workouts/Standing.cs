namespace Workouts;

/// <summary>What is done on the feet all the time, so that nobody needs a mat or lies down. A hand on a wall or a chair is still standing.</summary>
public static class Standing
{
    private static readonly HashSet<ExerciseId> OnTheFeet =
    [
        ExerciseId.HeelRaise, ExerciseId.HeelRaiseBent, ExerciseId.HeelHold, ExerciseId.HeelRaiseBoth, ExerciseId.WeightedHeelRaise, ExerciseId.PelvicDrop, ExerciseId.StepUp, ExerciseId.StepDown, ExerciseId.BenchStepUp,
        ExerciseId.Squat, ExerciseId.SplitSquat, ExerciseId.ReverseLunge, ExerciseId.GobletSquat, ExerciseId.BandSquat, ExerciseId.DiscSquat, ExerciseId.ChairSplitSquat, ExerciseId.SupportedPistol,
        ExerciseId.HipHinge, ExerciseId.HipHingeTwo, ExerciseId.WeightedHinge, ExerciseId.BandSideWalk, ExerciseId.SingleLegStand, ExerciseId.DiscBalance,
        ExerciseId.AnkleRock, ExerciseId.LegSwing, ExerciseId.ChestStretch, ExerciseId.WallSlide, ExerciseId.SideStretch, ExerciseId.ThighFrontStretch, ExerciseId.CalfStretch,
        ExerciseId.BallFoot, ExerciseId.BallGlute, ExerciseId.BallUpperBack,
        ExerciseId.WallPushUp, ExerciseId.BandPullApart, ExerciseId.BandPress, ExerciseId.BandCurl, ExerciseId.BandTurnOut, ExerciseId.DumbbellRow, ExerciseId.DumbbellRowBoth, ExerciseId.DumbbellPress,
        ExerciseId.DumbbellCurl, ExerciseId.SideRaise, ExerciseId.BackpackRow, ExerciseId.BackpackPress, ExerciseId.BackpackCurl, ExerciseId.ArrowOnToes, ExerciseId.CrawlArms,
        ExerciseId.MarchInPlace, ExerciseId.JogInPlace, ExerciseId.ButtKicks, ExerciseId.HighKnees, ExerciseId.SkipInPlace, ExerciseId.JumpingJack, ExerciseId.StepJack, ExerciseId.SplitJack, ExerciseId.CrossJack,
        ExerciseId.StandingCross, ExerciseId.Hops, ExerciseId.JumpRope, ExerciseId.RopeBeside, ExerciseId.RopeRun, ExerciseId.RopeFrontBack, ExerciseId.RopeHighKnees, ExerciseId.RopeOneLeg,
        ExerciseId.BoardBalance, ExerciseId.BoardQuarterTurn, ExerciseId.BoardHalfTurn, ExerciseId.BoardSpin,
        ExerciseId.WristRaise, ExerciseId.ForearmStretch,
    ];

    public static bool Is(ExerciseId exercise) => OnTheFeet.Contains(exercise);

    public static bool Is(Workout workout) => workout.Steps.All(s => Is(s.Exercise));
}
