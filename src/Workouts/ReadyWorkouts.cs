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
}

/// <param name="Workout">Without a name: whoever shows it knows the language.</param>
public sealed record ReadyWorkout(WorkoutGoal Goal, WorkoutLevel Level, Text Name, Text About, Workout Workout)
{
    /// <summary>All that is needed at home for it.</summary>
    public IReadOnlyList<Equipment> Needs => [.. Workout.Steps.SelectMany(s => Exercises.Get(s.Exercise).Needs).Distinct().Order()];
}

/// <summary>
/// The ready workouts, by time. The belly ones are done lying down and end with a plank: a focus means more exercises of one kind,
/// since the parts of the belly don't work alone. Those for runners start standing and end on the floor. The choice, the order and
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
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Quick belly", "בטן מהירה"), new("Six different exercises in about five minutes.", "שישה תרגילים שונים בערך בחמש דקות."), 40, 15, 1,
            ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Centre of the belly", "בטן מרכזית"), new("Mostly crunches of different kinds.", "בעיקר כפיפות בטן מסוגים שונים."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.ReverseCrunch, ExerciseId.LegsUpCrunch, ExerciseId.HeelTap, ExerciseId.ToeReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Sides of the belly", "צדי הבטן"), new("Diagonals, turns and a side plank.", "אלכסונים, סיבובים ופלאנק צד."), 40, 15, 2,
            ExerciseId.ObliqueCrunch, ExerciseId.DeadBug, ExerciseId.SeatedTwist, ExerciseId.HeelReach, ExerciseId.Bicycle, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Belly with a ball", "בטן עם כדור"), new("Starts on the ball and continues on the floor.", "מתחילים על הכדור וממשיכים על הרצפה."), 40, 15, 2,
            ExerciseId.BallCrunch, ExerciseId.BallLegCurl, ExerciseId.DeadBug, ExerciseId.ReverseCrunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Long belly", "בטן ארוכה"), new("Ten exercises, twice, at a steady pace.", "עשרה תרגילים, פעמיים, בקצב רגוע."), 40, 20, 2,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.Bridge, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.BackExtension, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Short and strong", "קצר וחזק"), new("Short and hard, for those with practice.", "קצר וקשה, למי שכבר מתאמנים."), 45, 15, 1,
            ExerciseId.LegsUpCrunch, ExerciseId.LegLower, ExerciseId.Bicycle, new(ExerciseId.HollowHold, 30), ExerciseId.HeelReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Legs in the air", "רגליים באוויר"), new("Straight leg movements and scissors.", "תנועות ברגליים ישרות ומספריים."), 45, 15, 2,
            ExerciseId.ReverseCrunch, ExerciseId.SingleLegLower, ExerciseId.Crunch, ExerciseId.Scissors, ExerciseId.HeelReach, ExerciseId.LegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, WorkoutLevel.Hard, new("Belly challenge", "אתגר בטן"), new("Long and hard, with a plank to finish.", "ארוך וקשה, עם פלאנק לסיום."), 45, 15, 2,
            ExerciseId.LegsUpCrunch, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.Scissors, ExerciseId.ToeReach, ExerciseId.DeadBug, ExerciseId.SidePlankDip, ExerciseId.Plank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("First strength", "חיזוק להתחלה"), new("A first taste of strength work for the legs.", "היכרות ראשונה עם חיזוק לרגליים."), 40, 20, 1,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Before a run", "לפני הריצה"), new("Light movement before going out.", "תנועה קלה לפני שיוצאים."), 30, 10, 1,
            new(ExerciseId.LegSwing, 40), new(ExerciseId.AnkleRock, 40), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Squat, ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Easy strength", "חיזוק קל"), new("Legs, calves and hips, without equipment.", "רגליים, שוקיים ואגן, בלי ציוד."), 40, 20, 2,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, new(ExerciseId.SideLegRaise, 60)),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Hips and core", "אגן וליבה"), new("All on the floor, for the hips and the belly.", "הכול על הרצפה, לאגן ולבטן."), 40, 20, 2,
            ExerciseId.Bridge, new(ExerciseId.Clamshell, 60), ExerciseId.HeelTap, new(ExerciseId.SideLegRaise, 60), ExerciseId.BackExtension, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("Long and easy", "ארוך וקל"), new("Simple exercises, three rounds.", "תרגילים פשוטים, שלושה סיבובים."), 40, 20, 3,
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
    ];

    /// <summary>The proposed workout of a day: those that need no equipment, in turn.</summary>
    /// <param name="day">The day by the person's own clock.</param>
    public static ReadyWorkout On(DateOnly day, WorkoutGoal goal, WorkoutLevel level)
    {
        var fitting = All.Where(w => w.Goal == goal && w.Level == level && w.Needs.Count == 0).ToList();
        return fitting[day.DayNumber % fitting.Count];
    }

    /// <summary>An exercise with its own seconds of work or rest, or without them when only its name is written.</summary>
    private readonly record struct Step(ExerciseId Exercise, int? Work = null, int? Rest = null)
    {
        public static implicit operator Step(ExerciseId exercise) => new(exercise);
    }

    private static ReadyWorkout Of(WorkoutGoal goal, WorkoutLevel level, Text name, Text about, int work, int rest, int rounds, params Step[] steps) =>
        new(goal, level, name, about, new Workout(goal == WorkoutGoal.Belly ? Workout.Core : Workout.Strength, Amount.Seconds(work), rest, rounds,
            [.. steps.Select(s => new WorkoutStep(s.Exercise, s.Work is { } own ? Amount.Seconds(own) : null, s.Rest, Exercises.Get(s.Exercise).Revision))]));
}
