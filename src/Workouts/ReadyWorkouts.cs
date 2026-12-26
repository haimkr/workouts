namespace Workouts;

public enum WorkoutLevel
{
    Easy = 1,
    Medium = 2,
    Hard = 3,
}

/// <summary>What a ready workout is for.</summary>
public enum WorkoutGoal
{
    Belly,
    Run,
    /// <summary>For those who skate on wheels or on ice, done at home and without the skates.</summary>
    Skate,
    Upper,
    /// <summary>Easy movement, stretches and rolling. All of it is of one level.</summary>
    Release,
    /// <summary>With what is found outside: a pull-up bar, parallel bars and a bench. All of it needs some of them.</summary>
    Park,
}

/// <param name="Workout">Without a name: whoever shows it knows the language.</param>
public sealed record ReadyWorkout(WorkoutGoal Goal, WorkoutLevel Level, Text Name, Text About, Workout Workout)
{
    /// <summary>All that is needed at home for it.</summary>
    public IReadOnlyList<Equipment> Needs => [.. Workout.Steps.SelectMany(s => Exercises.Get(s.Exercise).Needs).Distinct().Order()];
}

/// <summary>
/// The ready workouts, by time. The belly ones are done lying down and end with a plank: a focus means more exercises of one kind,
/// since the parts of the belly don't work alone. Those for runners, for skaters and for the upper body start standing and end on the floor, and in the latter pushing and pulling take turns. The choice, the order and
/// the times are our own judgement, for a healthy adult.
/// </summary>
public static class ReadyWorkouts
{
    public static readonly IReadOnlyList<ReadyWorkout> All =
    [
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("First belly", "בטן להתחלה"), new("Small, simple movements, all on the floor.", "תנועות קטנות ופשוטות, הכול על הרצפה."), 30, 15, 1,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.HeelReach, ExerciseId.Bridge, ExerciseId.KneeTuck, ExerciseId.ObliqueCrunch, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Easy mixed belly", "בטן משולבת קלה"), new("A little of everything, at an easy level.", "קצת מהכול, ברמה קלה."), 30, 15, 2,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.KneeTuck, ExerciseId.HeelReach, ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Easy lower belly", "בטן תחתונה קלה"), new("Mostly leg movements with bent knees.", "בעיקר תנועות רגליים בברכיים כפופות."), 30, 15, 2,
            ExerciseId.HeelTap, ExerciseId.KneeTuck, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.Bridge, ExerciseId.KneeTuck, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Core and back", "ליבה וגב"), new("Without crunches: steady holds, and work for the back.", "בלי כפיפות בטן: החזקות יציבות ועבודה לגב."), 30, 15, 3,
            ExerciseId.HeelTap, ExerciseId.Bridge, new(ExerciseId.KneeSidePlank, 40), ExerciseId.BackExtension, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Quick belly", "בטן מהירה"), new("Six different exercises, for a short workout.", "שישה תרגילים שונים, לאימון קצר."), 40, 15, 1,
            ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Centre of the belly", "בטן מרכזית"), new("Mostly crunches of different kinds.", "בעיקר כפיפות בטן מסוגים שונים."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.ReverseCrunch, ExerciseId.LegsUpCrunch, ExerciseId.HeelTap, ExerciseId.ToeReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Sides of the belly", "צדי הבטן"), new("Diagonals, turns and a side plank.", "אלכסונים, סיבובים ופלאנק צד."), 40, 15, 2,
            ExerciseId.ObliqueCrunch, ExerciseId.DeadBug, ExerciseId.SeatedTwist, ExerciseId.HeelReach, ExerciseId.Bicycle, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Belly with a ball", "בטן עם כדור"), new("Starts on the ball and continues on the floor.", "מתחילים על הכדור וממשיכים על הרצפה."), 40, 15, 2,
            ExerciseId.BallCrunch, ExerciseId.BallLegCurl, ExerciseId.DeadBug, ExerciseId.ReverseCrunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Long belly", "בטן ארוכה"), new("Ten exercises, at a steady pace.", "עשרה תרגילים, בקצב רגוע."), 40, 20, 2,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.Bridge, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.BackExtension, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Short and strong", "קצר וחזק"), new("Short and hard, for those with practice.", "קצר וקשה, למי שכבר מתאמנים."), 45, 15, 1,
            ExerciseId.LegsUpCrunch, ExerciseId.LegLower, ExerciseId.Bicycle, new(ExerciseId.HollowHold, 30), ExerciseId.HeelReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Legs in the air", "רגליים באוויר"), new("Straight leg movements and scissors.", "תנועות ברגליים ישרות ומספריים."), 45, 15, 2,
            ExerciseId.ReverseCrunch, ExerciseId.SingleLegLower, ExerciseId.Crunch, ExerciseId.Scissors, ExerciseId.HeelReach, ExerciseId.LegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Belly challenge", "אתגר בטן"), new("Long and hard, with a plank to finish.", "ארוך וקשה, עם פלאנק לסיום."), 45, 15, 2,
            ExerciseId.LegsUpCrunch, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.Scissors, ExerciseId.ToeReach, ExerciseId.DeadBug, ExerciseId.SidePlankDip, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Plank before lunch", "פלאנק לפני האוכל"), new("Four planks of a minute each, and a side plank to finish.", "ארבעה פלאנקים של דקה, ופלאנק צד לסיום."), 60, 45, 1,
            ExerciseId.Plank, ExerciseId.Plank, ExerciseId.Plank, ExerciseId.Plank, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Belly and hips with a band", "בטן וישבן עם גומייה"), new("A band for the bridge, and simple belly movements.", "גומייה בגשר, ותנועות בטן פשוטות."), 30, 15, 2,
            ExerciseId.BandBridge, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.BandBridge, ExerciseId.HeelReach, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("All on the ball", "הכול על הכדור"), new("Four exercises, all of them with the ball.", "ארבעה תרגילים, כולם עם הכדור."), 40, 20, 2,
            ExerciseId.BallBridge, ExerciseId.BallCrunch, ExerciseId.BallLegCurl, ExerciseId.BallPlank, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Quick belly with a weight", "בטן מהירה עם משקולת"), new("Five exercises and one light dumbbell.", "חמישה תרגילים ומשקולת קלה אחת."), 40, 15, 1,
            ExerciseId.WeightedCrunch, ExerciseId.HeelTap, ExerciseId.WeightedTwist, ExerciseId.WeightedBridge, ExerciseId.ReverseCrunch, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Belly with a weight", "בטן עם משקולת"), new("One light dumbbell, for the front and the sides.", "משקולת קלה אחת, לקדמת הבטן ולצדדים."), 40, 20, 2,
            ExerciseId.WeightedCrunch, ExerciseId.DeadBug, ExerciseId.WeightedTwist, ExerciseId.WeightedBridge, ExerciseId.HeelReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Ball challenge", "אתגר כדור"), new("The ball between hard exercises on the floor.", "הכדור בין תרגילים קשים על הרצפה."), 45, 15, 2,
            ExerciseId.BallCrunch, ExerciseId.SingleLegLower, ExerciseId.BallLegCurl, ExerciseId.Bicycle, ExerciseId.BallPlank, ExerciseId.LegsUpCrunch, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Strong belly with a weight", "בטן חזקה עם משקולת"), new("Weight, straight legs and scissors.", "משקל, רגליים ישרות ומספריים."), 45, 15, 2,
            ExerciseId.WeightedCrunch, ExerciseId.LegLower, ExerciseId.WeightedTwist, ExerciseId.Scissors, ExerciseId.WeightedBridge, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Belly with a chair", "בטן עם כיסא"), new("The legs rest on a chair for some of it.", "בחלק מהאימון הרגליים נחות על כיסא."), 30, 15, 2,
            ExerciseId.ChairCrunch, ExerciseId.HeelTap, ExerciseId.ChairBridge, ExerciseId.HeelReach, ExerciseId.BackExtension, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Belly with a disc", "בטן עם פיתה"), new("Steady holds over a balance disc, and crunches between them.", "החזקות יציבות על פיתה, וכפיפות בטן ביניהן."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.DiscBridge, ExerciseId.Bicycle, ExerciseId.DiscPlank, ExerciseId.HeelReach, ExerciseId.SidePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("First strength", "חיזוק להתחלה"), new("A first taste of strength work for the legs.", "היכרות ראשונה עם חיזוק לרגליים."), 40, 20, 1,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Before a run", "לפני הריצה"), new("Light movement before going out.", "תנועה קלה לפני שיוצאים."), 30, 10, 1,
            new(ExerciseId.LegSwing, 40), new(ExerciseId.AnkleRock, 40), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Squat, ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Warm-up with running drills", "חימום עם תרגילי ריצה"), new("From marching to skips, all in place.", "מצעידה ועד דילוגים, הכול במקום."), 30, 15, 1,
            new(ExerciseId.MarchInPlace, 40), new(ExerciseId.LegSwing, 40), new(ExerciseId.AnkleRock, 40), new(ExerciseId.JogInPlace, 40), ExerciseId.ButtKicks, ExerciseId.SkipInPlace, new(ExerciseId.HighKnees, 20)),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Easy strength", "חיזוק קל"), new("Legs, calves and hips, without equipment.", "רגליים, שוקיים ואגן, בלי ציוד."), 40, 20, 2,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, new(ExerciseId.SideLegRaise, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Hips and core", "אגן וליבה"), new("All on the floor, for the hips and the belly.", "הכול על הרצפה, לאגן ולבטן."), 40, 20, 2,
            ExerciseId.Bridge, new(ExerciseId.Clamshell, 60), ExerciseId.HeelTap, new(ExerciseId.SideLegRaise, 60), ExerciseId.BackExtension, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Long and easy", "ארוך וקל"), new("Simple exercises, with time for each one.", "תרגילים פשוטים, עם זמן לכל אחד."), 40, 20, 3,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Quick strength", "חיזוק קצר"), new("Five exercises, for a day without time.", "חמישה תרגילים, ליום שאין בו זמן."), 40, 20, 1,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, new(ExerciseId.SplitSquat, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.SidePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Hips with a band", "אגן עם גומייה"), new("Side steps and hip work with a loop band.", "צעדי צד ותרגילי אגן עם גומיית לולאה."), 40, 20, 2,
            ExerciseId.BandSideWalk, ExerciseId.Squat, new(ExerciseId.SideLegRaise, 60), ExerciseId.Bridge, new(ExerciseId.Clamshell, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Strength with a step", "חיזוק עם מדרגה"), new("Standing work with one low step.", "עבודה בעמידה עם מדרגה נמוכה אחת."), 40, 20, 2,
            new(ExerciseId.StepUp, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.HipHingeTwo, new(ExerciseId.PelvicDrop, 60), ExerciseId.Squat, new(ExerciseId.HeelRaiseBent, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Full strength", "חיזוק מלא"), new("Each leg works by itself, and a plank to finish.", "כל רגל עובדת לבד, ופלאנק לסיום."), 40, 20, 3,
            new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SingleLegBridge, 60), ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Strength with weights", "חיזוק עם משקולות"), new("Longer rests, to work well with the weight.", "מנוחות ארוכות יותר, כדי לעבוד טוב עם המשקל."), 40, 40, 3,
            ExerciseId.GobletSquat, ExerciseId.WeightedHinge, new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Strong legs", "רגליים חזקות"), new("One-leg work and balance, for those with practice.", "עבודה על רגל אחת ושיווי משקל, למי שכבר מתאמנים."), 45, 20, 2,
            ExerciseId.ReverseLunge, ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.SidePlankDip),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Hops and strength", "קפיצות וחיזוק"), new("Starts with small hops, then one-leg strength.", "מתחילים בקפיצות קטנות, ואז כוח על רגל אחת."), 45, 20, 3,
            new(ExerciseId.Hops, 20, 40), new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("First band workout", "גומייה להתחלה"), new("A first taste of the band, for the legs and hips.", "היכרות עם הגומייה, לרגליים ולאגן."), 40, 20, 1,
            ExerciseId.BandSquat, ExerciseId.HeelRaiseBoth, ExerciseId.BandBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("First step workout", "מדרגה להתחלה"), new("One low step, and simple exercises around it.", "מדרגה נמוכה אחת, ותרגילים פשוטים סביבה."), 40, 20, 2,
            new(ExerciseId.StepUp, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Band for legs and hips", "רגליים ואגן עם גומייה"), new("Three exercises with the band, and more for the calves and belly.", "שלושה תרגילים עם הגומייה, ועוד לשוקיים ולבטן."), 40, 20, 3,
            ExerciseId.BandSquat, ExerciseId.BandSideWalk, ExerciseId.HeelRaiseBoth, ExerciseId.BandBridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Ball for runners", "כדור לרצים"), new("Starts standing, and continues with the ball on the floor.", "מתחילים בעמידה, וממשיכים עם הכדור על הרצפה."), 40, 20, 2,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.BallBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.BallLegCurl, ExerciseId.BallPlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Quick weights", "משקולות קצר"), new("Five exercises with dumbbells, for a short day.", "חמישה תרגילים עם משקולות, ליום קצר."), 40, 30, 1,
            ExerciseId.GobletSquat, ExerciseId.WeightedHeelRaise, ExerciseId.WeightedHinge, ExerciseId.WeightedBridge, ExerciseId.WeightedTwist),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Step and weights", "מדרגה ומשקולות"), new("One leg at a time on the step, and weight for both.", "כל רגל לבד על המדרגה, ומשקל לשתיהן."), 40, 30, 2,
            ExerciseId.GobletSquat, new(ExerciseId.HeelRaise, 60), ExerciseId.WeightedHinge, new(ExerciseId.StepUp, 60), ExerciseId.WeightedBridge),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Full weights", "משקולות מלא"), new("Weight for the whole leg, with time to rest.", "משקל לכל הרגל, עם זמן לנוח."), 45, 30, 3,
            ExerciseId.GobletSquat, ExerciseId.WeightedHeelRaise, ExerciseId.WeightedHinge, new(ExerciseId.SplitSquat, 60), ExerciseId.WeightedBridge),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Strong step", "מדרגה חזקה"), new("One leg at a time, almost all of it on the step.", "כל רגל לבד, כמעט הכול על המדרגה."), 45, 20, 2,
            new(ExerciseId.StepUp, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.ReverseLunge, new(ExerciseId.PelvicDrop, 60), new(ExerciseId.HeelRaiseBent, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Strong band", "גומייה חזקה"), new("The band, one-leg work and a side plank.", "הגומייה, עבודה על רגל אחת ופלאנק צד."), 45, 20, 2,
            ExerciseId.BandSquat, ExerciseId.BandSideWalk, new(ExerciseId.SplitSquat, 60), ExerciseId.BandBridge, new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Rope and strength", "חבל וחיזוק"), new("Short jumps with a rope, and then strength.", "קפיצות קצרות בחבל, ואז חיזוק."), 45, 20, 2,
            new(ExerciseId.JumpRope, 20, 40), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, new(ExerciseId.SplitSquat, 60), ExerciseId.Bridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("First jumps with a rope", "חבל להתחלה"), new("The rope turns at the side, with simple strength between the jumps.", "החבל מסתובב בצד, וחיזוק פשוט בין הקפיצות."), 40, 20, 2,
            new(ExerciseId.RopeBeside, 30, 40), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.Bridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("The rope in many ways", "חבל בהרבה דרכים"), new("Four kinds of jumps, short ones with a long rest.", "ארבעה סוגי קפיצות, קצרות ועם מנוחה ארוכה."), 45, 20, 2,
            new(ExerciseId.JumpRope, 20, 40), new(ExerciseId.RopeRun, 20, 40), ExerciseId.Squat, new(ExerciseId.RopeFrontBack, 20, 40), new(ExerciseId.RopeHighKnees, 20, 40), ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Rope, leg by leg", "חבל רגל רגל"), new("Jumps from foot to foot and on one leg, and one-leg strength.", "קפיצות מרגל לרגל ועל רגל אחת, וחיזוק של כל רגל לבד."), 45, 20, 2,
            new(ExerciseId.RopeRun, 20, 40), new(ExerciseId.SplitSquat, 60), new(ExerciseId.RopeOneLeg, 20, 40), new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Balance and strength", "שיווי משקל וחיזוק"), new("Standing on one leg, and simple strength without equipment.", "עמידה על רגל אחת, וחיזוק פשוט בלי ציוד."), 40, 15, 2,
            new(ExerciseId.SingleLegStand, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SideLegRaise, 60), ExerciseId.Bridge),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Strength with a chair", "חיזוק עם כיסא"), new("Standing up, bridges and calves, with one chair.", "קימה, גשר ושוקיים, עם כיסא אחד."), 40, 20, 2,
            ExerciseId.SitToStand, ExerciseId.HeelRaiseBoth, ExerciseId.ChairBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.ChairCrunch),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Steady on a disc", "יציבות על פיתה"), new("Balance for the ankle and hip, on a balance disc.", "שיווי משקל לקרסול ולאגן, על פיתה."), 40, 20, 2,
            new(ExerciseId.DiscBalance, 60), ExerciseId.DiscSquat, ExerciseId.HeelRaiseBoth, ExerciseId.DiscBridge, new(ExerciseId.Clamshell, 60), ExerciseId.DiscPlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Disc and step", "פיתה ומדרגה"), new("Going down slowly from a step, and balance on a disc.", "ירידה איטית ממדרגה, ושיווי משקל על פיתה."), 40, 20, 2,
            new(ExerciseId.StepDown, 60), new(ExerciseId.DiscBalance, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.DiscBridge, ExerciseId.SidePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Step and chair", "מדרגה וכיסא"), new("What almost every home has: a step and a chair.", "מה שיש כמעט בכל בית: מדרגה וכיסא."), 40, 20, 2,
            new(ExerciseId.StepUp, 60), ExerciseId.SitToStand, new(ExerciseId.HeelRaise, 60), new(ExerciseId.StepDown, 60), ExerciseId.ChairBridge),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Strong chair", "כיסא חזק"), new("One leg at a time, with a foot on a chair.", "כל רגל לבד, עם רגל על כיסא."), 45, 20, 2,
            new(ExerciseId.ChairSplitSquat, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.ChairSingleBridge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Hard, new("Strong disc", "פיתה חזקה"), new("Balance on a disc, and one-leg strength on the floor.", "שיווי משקל על פיתה, וכוח על רגל אחת על הרצפה."), 45, 20, 2,
            new(ExerciseId.DiscBalance, 60), ExerciseId.DiscSquat, new(ExerciseId.SplitSquat, 60), ExerciseId.DiscBridge, new(ExerciseId.HipHinge, 60), ExerciseId.DiscPlank),
        Of(WorkoutGoal.Skate, WorkoutLevel.Easy, new("Skating basics", "בסיס להחלקה"), new("Legs, balance and a steady middle, at an easy level.", "רגליים, שיווי משקל וליבה יציבה, ברמה קלה."), 30, 15, 2,
            ExerciseId.Squat, new(ExerciseId.SingleLegStand, 40), ExerciseId.HeelRaiseBoth, new(ExerciseId.SideLegRaise, 40), ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Skate, WorkoutLevel.Easy, new("Hips and balance", "אגן ושיווי משקל"), new("For the side of the hip, and for standing on one leg.", "לצד הירך, ולעמידה על רגל אחת."), 30, 15, 2,
            ExerciseId.HipHingeTwo, new(ExerciseId.SingleLegStand, 40), ExerciseId.Squat, new(ExerciseId.Clamshell, 40), ExerciseId.Bridge, new(ExerciseId.KneeSidePlank, 40)),
        Of(WorkoutGoal.Skate, WorkoutLevel.Medium, new("Strong push", "דחיפה חזקה"), new("Squats, lunges and work for the buttocks.", "סקוואטים, מכרעים ועבודה לישבן."), 40, 20, 2,
            ExerciseId.Squat, ExerciseId.ReverseLunge, new(ExerciseId.SideLegRaise, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.Plank),
        Of(WorkoutGoal.Skate, WorkoutLevel.Medium, new("Steady on one leg", "יציבים על רגל אחת"), new("Almost all of it is one leg at a time.", "כמעט הכול על רגל אחת בכל פעם."), 40, 20, 2,
            new(ExerciseId.SplitSquat, 60), new(ExerciseId.SingleLegStand, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.Clamshell, 60), ExerciseId.SidePlank),
        Of(WorkoutGoal.Skate, WorkoutLevel.Hard, new("Low and long", "נמוך ולאורך זמן"), new("Long work with bent knees, and then the middle.", "עבודה ארוכה בברכיים כפופות, ואז הליבה."), 45, 15, 2,
            ExerciseId.Squat, new(ExerciseId.SplitSquat, 60), new(ExerciseId.HipHinge, 60), new(ExerciseId.SingleLegBridge, 60), new(ExerciseId.SidePlankDip, 40), ExerciseId.Plank),
        Of(WorkoutGoal.Skate, WorkoutLevel.Hard, new("Skaters' challenge", "אתגר מחליקים"), new("Lunges, small hops and one leg at a time.", "מכרעים, קפיצות קטנות ועבודה על רגל אחת."), 45, 15, 2,
            ExerciseId.Squat, ExerciseId.ReverseLunge, new(ExerciseId.Hops, 20), new(ExerciseId.HipHinge, 60), new(ExerciseId.SideLegRaise, 60), new(ExerciseId.SingleLegBridge, 60), new(ExerciseId.SidePlankDip, 40)),
        Of(WorkoutGoal.Upper, WorkoutLevel.Easy, new("First upper body", "גוף עליון להתחלה"), new("Push-ups on the wall and on the knees, and work for the back.", "שכיבות סמיכה על הקיר ועל הברכיים, ועבודה לגב."), 30, 20, 1,
            ExerciseId.WallPushUp, ExerciseId.BirdDog, ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.BackExtension, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Easy, new("On the way to push-ups", "בדרך לשכיבות סמיכה"), new("For those who can't do a full push-up yet.", "למי שעוד לא עושים שכיבת סמיכה מלאה."), 30, 25, 2,
            ExerciseId.WallPushUp, ExerciseId.KneePlank, ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.BirdDog),
        Of(WorkoutGoal.Upper, WorkoutLevel.Easy, new("Band for the arms", "גומייה לידיים"), new("Pulling and opening a long band, at an easy level.", "משיכה ופתיחה של גומייה ארוכה, ברמה קלה."), 30, 20, 2,
            ExerciseId.BandPullApart, ExerciseId.WallPushUp, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Easy, new("First dumbbells", "משקולות להתחלה"), new("Light weights for the chest, the back and the arms.", "משקל קל לחזה, לגב ולידיים."), 30, 30, 2,
            ExerciseId.DumbbellCurl, new(ExerciseId.DumbbellRow, 60), ExerciseId.FloorPress, ExerciseId.PronePull, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("Quick upper body", "גוף עליון קצר"), new("Six exercises without equipment, for a day without time.", "שישה תרגילים בלי ציוד, ליום שאין בו זמן."), 30, 20, 1,
            ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BirdDog, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("Push-ups and back", "שכיבות סמיכה וגב"), new("Every push has work for the back after it.", "אחרי כל דחיפה יש עבודה לגב."), 30, 25, 2,
            ExerciseId.PushUp, ExerciseId.PronePull, ExerciseId.KneePushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("Whole upper body with a band", "גוף עליון עם גומייה"), new("Pushing, pulling and arms with a long band.", "דחיפה, משיכה וידיים עם גומייה ארוכה."), 40, 20, 2,
            ExerciseId.BandPress, ExerciseId.BandPullApart, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.KneePushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("Dumbbells for the upper body", "גוף עליון עם משקולות"), new("Shoulders, back, chest and arms.", "כתפיים, גב, חזה וידיים."), 40, 30, 2,
            ExerciseId.DumbbellPress, new(ExerciseId.DumbbellRow, 60), ExerciseId.DumbbellCurl, ExerciseId.FloorPress, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("Whole body with dumbbells", "כל הגוף עם משקולות"), new("Legs, back, chest and shoulders in one workout.", "רגליים, גב, חזה וכתפיים באימון אחד."), 40, 30, 2,
            ExerciseId.GobletSquat, ExerciseId.DumbbellPress, ExerciseId.WeightedHinge, new(ExerciseId.DumbbellRow, 60), ExerciseId.FloorPress, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Hard, new("Strong and quick", "חזק וקצר"), new("Shoulders, chest and back without equipment.", "כתפיים, חזה וגב בלי ציוד."), 40, 20, 1,
            new(ExerciseId.PikePushUp, 30), ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Hard, new("Push-up challenge", "אתגר שכיבות סמיכה"), new("Four kinds of work on the hands, with the back in between.", "ארבעה סוגים של עבודה על הידיים, והגב ביניהם."), 40, 25, 2,
            new(ExerciseId.PikePushUp, 30), ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.KneePushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Hard, new("Strong upper body with a band", "גומייה חזקה לגוף עליון"), new("Push-ups together with a long band.", "שכיבות סמיכה יחד עם גומייה ארוכה."), 45, 20, 2,
            ExerciseId.BandPress, ExerciseId.BandPullApart, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.PushUp, new(ExerciseId.PikePushUp, 30), ExerciseId.Plank),
        Of(WorkoutGoal.Upper, WorkoutLevel.Hard, new("Full upper body with dumbbells", "גוף עליון מלא"), new("Dumbbells, and push-ups to finish.", "משקולות, ושכיבות סמיכה לסיום."), 45, 30, 2,
            ExerciseId.DumbbellPress, new(ExerciseId.DumbbellRow, 60), ExerciseId.DumbbellCurl, ExerciseId.FloorPress, ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Short mobility", "מוביליטי קצר"), new("Light movement for the back, hips and ankles.", "תנועה קלה לגב, לאגן ולקרסוליים."), 40, 10, 1,
            ExerciseId.CatCow, new(ExerciseId.LegSwing, 60), new(ExerciseId.AnkleRock, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Quiet stretches", "מתיחות רגועות"), new("All on the floor, for the end of a day.", "הכול על הרצפה, לסוף היום."), 45, 10, 1,
            ExerciseId.CatCow, new(ExerciseId.HipFlexor, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.BirdDog, ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("After a run", "אחרי הריצה"), new("Ankles, hips and the back of the thighs.", "קרסוליים, אגן וירך אחורית."), 45, 10, 1,
            new(ExerciseId.AnkleRock, 60), new(ExerciseId.HipFlexor, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.CatCow, ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Shoulders and chest", "כתפיים וחזה"), new("Stretches and turns for the upper body, standing and then on the floor.", "מתיחות וסיבובים לגוף העליון, בעמידה ואחר כך על הרצפה."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.SideStretch, 60), new(ExerciseId.BackRotation, 60), ExerciseId.CatCow, ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("A break from sitting", "הפסקה מישיבה"), new("All standing, beside a wall. No mat is needed.", "הכול בעמידה, ליד קיר. לא צריך מזרן."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.SideStretch, 60), new(ExerciseId.LegSwing, 60), new(ExerciseId.CalfStretch, 60), new(ExerciseId.ThighFrontStretch, 60)),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Range of movement, whole body", "טווח תנועה לכל הגוף"), new("From the shoulders to the calves, standing and then on the floor.", "מהכתפיים ועד השוקיים, בעמידה ואחר כך על הרצפה."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.CalfStretch, 60), new(ExerciseId.ThighFrontStretch, 60), new(ExerciseId.BackRotation, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.InnerThighStretch, new(ExerciseId.GluteStretch, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Legs on a roller", "רגליים על גליל"), new("Slow rolling for the calves, thighs and buttocks.", "גלגול איטי לשוקיים, לירכיים ולישבן."), 45, 15, 1,
            ExerciseId.RollCalf, ExerciseId.RollThighBack, new(ExerciseId.RollGlute, 60), ExerciseId.RollThighFront, new(ExerciseId.HamstringStretch, 60)),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Back and hips on a roller", "גב ואגן על גליל"), new("For those who sat all day.", "למי שישבו כל היום."), 45, 15, 1,
            ExerciseId.CatCow, ExerciseId.RollUpperBack, new(ExerciseId.RollGlute, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Release with a tennis ball", "שחרור עם כדור טניס"), new("Feet, buttocks and upper back, standing beside a wall.", "כפות רגליים, ישבן וגב עליון, בעמידה ליד קיר."), 45, 10, 1,
            new(ExerciseId.BallFoot, 60), new(ExerciseId.BallGlute, 60), new(ExerciseId.BallUpperBack, 60), new(ExerciseId.AnkleRock, 60), ExerciseId.CatCow),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Full release", "שחרור מלא"), new("A roller and a tennis ball, for the whole body.", "גליל וכדור טניס, לכל הגוף."), 45, 15, 1,
            new(ExerciseId.BallFoot, 60), new(ExerciseId.BallUpperBack, 60), ExerciseId.RollCalf, ExerciseId.RollThighBack, ExerciseId.RollThighFront, new(ExerciseId.RollGlute, 60), ExerciseId.RollUpperBack, new(ExerciseId.HamstringStretch, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Park, WorkoutLevel.Easy, new("First time at the outdoor gym", "גינת כושר להתחלה"), new("A little of everything: a bar, parallel bars, a bench and legs.", "קצת מהכול: מתח, מקבילים, ספסל ורגליים."), 30, 30, 2,
            ExerciseId.Squat, new(ExerciseId.DeadHang, 15), ExerciseId.BenchPushUp, new(ExerciseId.LowBarRow, 20), ExerciseId.HeelRaiseBoth, new(ExerciseId.BarSupport, 15)),
        Of(WorkoutGoal.Park, WorkoutLevel.Easy, new("Getting to know the bars", "להכיר את המוטות"), new("Hanging and holding, with the toes on the floor when it is hard.", "תלייה והחזקה, וכשקשה קצות האצבעות על הרצפה."), 20, 30, 3,
            new(ExerciseId.DeadHang, 15), ExerciseId.LowBarRow, new(ExerciseId.BarSupport, 15), new(ExerciseId.SingleLegStand, 40)),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("Only a bench", "רק ספסל"), new("For a garden without bars: legs and push-ups.", "לגינה בלי מתח: רגליים ושכיבות סמיכה."), 30, 20, 2,
            new(ExerciseId.BenchStepUp, 60), ExerciseId.BenchPushUp, new(ExerciseId.SplitSquat, 60), ExerciseId.PushUp, ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("A stop in the middle of a run", "עצירה באמצע ריצה"), new("Five exercises, once each, and on with the run.", "חמישה תרגילים, פעם אחת כל אחד, וממשיכים לרוץ."), 30, 20, 1,
            new(ExerciseId.BenchStepUp, 60), new(ExerciseId.DeadHang, 20), ExerciseId.BenchPushUp, ExerciseId.LowBarRow, new(ExerciseId.SupportKneeRaise, 20)),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("On the way to the first pull-up", "בדרך למתח הראשון"), new("For those who can't do a pull-up yet.", "למי שעוד לא עושים מתח אחד."), 20, 45, 2,
            ExerciseId.DeadHang, ExerciseId.ScapularPull, ExerciseId.NegativePullUp, new(ExerciseId.LowBarRow, 30), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("On the way to dips", "בדרך למקבילים"), new("For those who can't do dips yet.", "למי שעוד לא עושים מקבילים."), 20, 45, 2,
            ExerciseId.BarSupport, ExerciseId.NegativeDip, new(ExerciseId.BenchPushUp, 30), ExerciseId.SupportKneeRaise, new(ExerciseId.PushUp, 30)),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("Bars and legs", "מוטות ורגליים"), new("The arms rest while the legs work.", "הידיים נחות כשהרגליים עובדות."), 40, 30, 2,
            new(ExerciseId.NegativePullUp, 20), ExerciseId.Squat, new(ExerciseId.NegativeDip, 20), ExerciseId.ReverseLunge, new(ExerciseId.LowBarRow, 30), ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("Belly on the bars", "בטן על המוטות"), new("Knee raises, and a plank to finish.", "הרמות ברכיים, ופלאנק לסיום."), 20, 40, 2,
            ExerciseId.HangingKneeRaise, ExerciseId.BarSupport, ExerciseId.SupportKneeRaise, new(ExerciseId.ShoulderTap, 30), new(ExerciseId.Plank, 40)),
        Of(WorkoutGoal.Park, WorkoutLevel.Hard, new("Short and strong on the bars", "מוטות קצר וחזק"), new("Once through, for those who already do pull-ups and dips.", "סיבוב אחד, למי שכבר עושים מתח ומקבילים."), 20, 45, 1,
            ExerciseId.ChinUp, ExerciseId.Dip, ExerciseId.PullUp, new(ExerciseId.PushUp, 40), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, WorkoutLevel.Hard, new("Pull-ups and dips", "מתח ומקבילים"), new("Pulling and pushing in turn, with a long rest.", "משיכה ודחיפה בתורות, עם מנוחה ארוכה."), 20, 60, 2,
            ExerciseId.PullUp, ExerciseId.Dip, new(ExerciseId.LowBarRow, 40), new(ExerciseId.PushUp, 40), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, WorkoutLevel.Hard, new("The whole outdoor gym", "גינת כושר מלאה"), new("Everything: a bar, parallel bars, a bench and legs.", "הכול: מתח, מקבילים, ספסל ורגליים."), 20, 45, 2,
            ExerciseId.ChinUp, new(ExerciseId.BenchStepUp, 60), ExerciseId.Dip, new(ExerciseId.SplitSquat, 60), ExerciseId.NegativePullUp, ExerciseId.SupportKneeRaise),
    ];

    /// <summary>The proposed workout of a day: those that need no equipment, in turn. A goal without that level gives what it has, and one that always needs equipment gives a workout with it.</summary>
    /// <param name="day">The day by the person's own clock.</param>
    public static ReadyWorkout On(DateOnly day, WorkoutGoal goal, WorkoutLevel level)
    {
        var all = All.Where(w => w.Goal == goal && w.Needs.Count == 0).ToList();
        all = all.Count > 0 ? all : [.. All.Where(w => w.Goal == goal)];
        var fitting = all.Exists(w => w.Level == level) ? all.FindAll(w => w.Level == level) : all;
        return fitting[day.DayNumber % fitting.Count];
    }

    /// <summary>An exercise with its own seconds of work or rest, or without them when only its name is written.</summary>
    private readonly record struct Step(ExerciseId Exercise, int? Work = null, int? Rest = null)
    {
        public static implicit operator Step(ExerciseId exercise) => new(exercise);
    }

    private static ReadyWorkout Of(WorkoutGoal goal, WorkoutLevel level, Text name, Text about, int work, int rest, int rounds, params Step[] steps) =>
        new(goal, level, name, about, new Workout(goal switch { WorkoutGoal.Belly => Workout.Core, WorkoutGoal.Release => Workout.Mobility, _ => Workout.Strength }, Amount.Seconds(work), rest, rounds,
            [.. steps.Select(s => new WorkoutStep(s.Exercise, s.Work is { } own ? Amount.Seconds(own) : null, s.Rest, Exercises.Get(s.Exercise).Revision))]));
}
