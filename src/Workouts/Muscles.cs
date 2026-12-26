namespace Workouts;

/// <summary>A part of the body as a person points at it, not the name of a muscle.</summary>
public enum BodyPart
{
    Shoulders,
    Chest,
    FrontArm,
    BackArm,
    Forearm,
    Belly,
    Sides,
    HipFront,
    HipSide,
    Buttocks,
    ThighFront,
    ThighBack,
    UpperBack,
    LowerBack,
    Calves,
    Feet,
    InnerThigh,
}

/// <summary>Where an exercise is felt: general anatomy, for a small picture of the body. It isn't a measurement of how hard each muscle works.</summary>
public static class Muscles
{
    /// <summary>The parts that do most of the work, or that are stretched or rolled, and the ones that help.</summary>
    public static (IReadOnlyList<BodyPart> Main, IReadOnlyList<BodyPart> Also) Of(ExerciseId exercise) => exercise switch
    {
        ExerciseId.HeelRaise or ExerciseId.HeelRaiseBent or ExerciseId.HeelHold or ExerciseId.HeelRaiseBoth
            or ExerciseId.WeightedHeelRaise or ExerciseId.RollCalf => ([BodyPart.Calves], []),
        ExerciseId.Hops or ExerciseId.JumpRope or ExerciseId.RopeBeside or ExerciseId.RopeFrontBack
            or ExerciseId.RopeOneLeg => ([BodyPart.Calves], [BodyPart.ThighFront]),
        ExerciseId.RopeRun => ([BodyPart.Calves], [BodyPart.HipFront, BodyPart.ThighFront]),
        ExerciseId.RopeHighKnees => ([BodyPart.Calves, BodyPart.HipFront], [BodyPart.ThighFront]),
        ExerciseId.Squat => ([BodyPart.ThighFront, BodyPart.Buttocks], [BodyPart.LowerBack]),
        ExerciseId.SplitSquat or ExerciseId.StepUp or ExerciseId.BandSquat or ExerciseId.ChairSplitSquat
            or ExerciseId.BenchStepUp => ([BodyPart.ThighFront, BodyPart.Buttocks], [BodyPart.HipSide]),
        ExerciseId.ReverseLunge => ([BodyPart.ThighFront, BodyPart.Buttocks], [BodyPart.ThighBack, BodyPart.HipSide]),
        ExerciseId.GobletSquat => ([BodyPart.ThighFront, BodyPart.Buttocks], [BodyPart.Belly]),
        ExerciseId.DiscSquat => ([BodyPart.ThighFront, BodyPart.Buttocks], [BodyPart.Calves]),
        ExerciseId.SitToStand => ([BodyPart.ThighFront, BodyPart.Buttocks], []),
        ExerciseId.StepDown => ([BodyPart.ThighFront], [BodyPart.Buttocks, BodyPart.HipSide]),
        ExerciseId.HipHinge => ([BodyPart.ThighBack, BodyPart.Buttocks], [BodyPart.LowerBack, BodyPart.HipSide]),
        ExerciseId.HipHingeTwo or ExerciseId.WeightedHinge => ([BodyPart.ThighBack, BodyPart.Buttocks], [BodyPart.LowerBack]),
        ExerciseId.Bridge or ExerciseId.WeightedBridge or ExerciseId.BallBridge or ExerciseId.DiscBridge => ([BodyPart.Buttocks], [BodyPart.ThighBack]),
        ExerciseId.ChairBridge => ([BodyPart.Buttocks, BodyPart.ThighBack], []),
        ExerciseId.SingleLegBridge or ExerciseId.ChairSingleBridge => ([BodyPart.Buttocks], [BodyPart.ThighBack, BodyPart.HipSide]),
        ExerciseId.BandBridge => ([BodyPart.Buttocks, BodyPart.HipSide], [BodyPart.ThighBack]),
        ExerciseId.BallLegCurl => ([BodyPart.ThighBack], [BodyPart.Buttocks]),
        ExerciseId.SideLegRaise or ExerciseId.PelvicDrop => ([BodyPart.HipSide], []),
        ExerciseId.Clamshell or ExerciseId.BandSideWalk => ([BodyPart.HipSide], [BodyPart.Buttocks]),
        ExerciseId.SingleLegStand or ExerciseId.DiscBalance => ([BodyPart.HipSide], [BodyPart.Calves]),
        ExerciseId.Plank or ExerciseId.KneePlank or ExerciseId.BallPlank or ExerciseId.DiscPlank => ([BodyPart.Belly], [BodyPart.Sides, BodyPart.Shoulders]),
        ExerciseId.SidePlank or ExerciseId.KneeSidePlank or ExerciseId.SidePlankDip => ([BodyPart.Sides], [BodyPart.HipSide, BodyPart.Shoulders]),
        ExerciseId.BirdDog => ([BodyPart.LowerBack, BodyPart.Buttocks], [BodyPart.Belly, BodyPart.Shoulders]),
        ExerciseId.AnkleRock => ([BodyPart.Calves], []),
        ExerciseId.HipFlexor => ([BodyPart.HipFront], [BodyPart.ThighFront]),
        ExerciseId.LegSwing => ([BodyPart.HipFront, BodyPart.ThighBack], []),
        ExerciseId.CatCow => ([BodyPart.UpperBack, BodyPart.LowerBack], [BodyPart.Belly]),
        ExerciseId.HeelTap or ExerciseId.DeadBug or ExerciseId.LegLower or ExerciseId.HollowHold
            or ExerciseId.LegsUpCrunch or ExerciseId.KneeTuck or ExerciseId.ReverseCrunch or ExerciseId.SingleLegLower
            or ExerciseId.Scissors => ([BodyPart.Belly], [BodyPart.HipFront]),
        ExerciseId.CurlUp or ExerciseId.Crunch or ExerciseId.BallCrunch or ExerciseId.WeightedCrunch
            or ExerciseId.ChairCrunch => ([BodyPart.Belly], [BodyPart.Sides]),
        ExerciseId.ToeReach => ([BodyPart.Belly], []),
        ExerciseId.MountainClimber => ([BodyPart.Belly], [BodyPart.HipFront, BodyPart.Shoulders]),
        ExerciseId.BackExtension => ([BodyPart.LowerBack], [BodyPart.UpperBack, BodyPart.Buttocks]),
        ExerciseId.ObliqueCrunch or ExerciseId.HeelReach => ([BodyPart.Sides, BodyPart.Belly], []),
        ExerciseId.Bicycle => ([BodyPart.Belly, BodyPart.Sides], [BodyPart.HipFront]),
        ExerciseId.SeatedTwist or ExerciseId.WeightedTwist => ([BodyPart.Sides], [BodyPart.Belly, BodyPart.HipFront]),
        ExerciseId.WallPushUp or ExerciseId.FloorPress or ExerciseId.NegativeDip or ExerciseId.Dip => ([BodyPart.Chest, BodyPart.BackArm], [BodyPart.Shoulders]),
        ExerciseId.KneePushUp or ExerciseId.PushUp or ExerciseId.BenchPushUp => ([BodyPart.Chest, BodyPart.BackArm], [BodyPart.Shoulders, BodyPart.Belly]),
        ExerciseId.ShoulderTap => ([BodyPart.Belly, BodyPart.Shoulders], [BodyPart.Sides, BodyPart.BackArm]),
        ExerciseId.PronePull => ([BodyPart.UpperBack], [BodyPart.LowerBack, BodyPart.Shoulders]),
        ExerciseId.PikePushUp => ([BodyPart.Shoulders, BodyPart.BackArm], [BodyPart.Chest]),
        ExerciseId.BandPullApart => ([BodyPart.UpperBack, BodyPart.Shoulders], []),
        ExerciseId.BandRow or ExerciseId.DumbbellRow or ExerciseId.LowBarRow => ([BodyPart.UpperBack], [BodyPart.FrontArm]),
        ExerciseId.BandPress or ExerciseId.DumbbellPress => ([BodyPart.Shoulders, BodyPart.BackArm], []),
        ExerciseId.BandCurl or ExerciseId.DumbbellCurl => ([BodyPart.FrontArm], [BodyPart.Forearm]),
        ExerciseId.RollThighBack => ([BodyPart.ThighBack], []),
        ExerciseId.RollThighFront => ([BodyPart.ThighFront], []),
        ExerciseId.RollGlute or ExerciseId.BallGlute => ([BodyPart.Buttocks], []),
        ExerciseId.RollUpperBack or ExerciseId.BallUpperBack => ([BodyPart.UpperBack], []),
        ExerciseId.BallFoot => ([BodyPart.Feet], []),
        ExerciseId.HamstringStretch => ([BodyPart.ThighBack], [BodyPart.Calves]),
        ExerciseId.ChildPose => ([BodyPart.LowerBack], [BodyPart.UpperBack, BodyPart.Buttocks]),
        ExerciseId.ChestStretch => ([BodyPart.Chest], [BodyPart.Shoulders]),
        ExerciseId.BackRotation => ([BodyPart.UpperBack], [BodyPart.Shoulders]),
        ExerciseId.WallSlide => ([BodyPart.Shoulders], [BodyPart.UpperBack]),
        ExerciseId.SideStretch => ([BodyPart.Sides], [BodyPart.UpperBack]),
        ExerciseId.InnerThighStretch => ([BodyPart.InnerThigh], []),
        ExerciseId.GluteStretch => ([BodyPart.Buttocks], []),
        ExerciseId.ThighFrontStretch => ([BodyPart.ThighFront], [BodyPart.HipFront]),
        ExerciseId.CalfStretch => ([BodyPart.Calves], []),
        ExerciseId.MarchInPlace => ([BodyPart.HipFront], [BodyPart.ThighFront]),
        ExerciseId.JogInPlace => ([BodyPart.Calves], [BodyPart.ThighFront]),
        ExerciseId.ButtKicks => ([BodyPart.ThighBack], [BodyPart.Calves]),
        ExerciseId.HighKnees or ExerciseId.SkipInPlace => ([BodyPart.HipFront, BodyPart.Calves], [BodyPart.ThighFront]),
        ExerciseId.DeadHang => ([BodyPart.Forearm], [BodyPart.UpperBack, BodyPart.Shoulders]),
        ExerciseId.ScapularPull => ([BodyPart.UpperBack], [BodyPart.Forearm]),
        ExerciseId.NegativePullUp or ExerciseId.ChinUp or ExerciseId.PullUp => ([BodyPart.UpperBack, BodyPart.FrontArm], [BodyPart.Forearm]),
        ExerciseId.HangingKneeRaise => ([BodyPart.Belly, BodyPart.HipFront], [BodyPart.Forearm]),
        ExerciseId.BarSupport => ([BodyPart.BackArm], [BodyPart.Chest, BodyPart.Shoulders, BodyPart.UpperBack]),
        ExerciseId.SupportKneeRaise => ([BodyPart.Belly, BodyPart.HipFront], [BodyPart.BackArm, BodyPart.Shoulders]),
        _ => ([], []), // the pelvic floor can't be seen from outside
    };
}
