namespace Workouts;

public enum WorkoutLevel
{
    VeryEasy = 1,
    Easy = 2,
    Medium = 3,
    Hard = 4,
    VeryHard = 5,
}

/// <summary>What a ready workout is for.</summary>
public enum WorkoutGoal
{
    Belly,
    /// <summary>Three or four exercises in quick rounds, with a loud count on the beat of the music. Mostly for the belly.</summary>
    Beat,
    Run,
    /// <summary>Legs, one leg at a time and balance, at home and without equipment.</summary>
    Legs,
    Upper,
    /// <summary>Easy movement, stretches and rolling. All of it is of one level.</summary>
    Release,
    /// <summary>With what is found outside: a pull-up bar, parallel bars and a bench. All of it needs some of them.</summary>
    Park,
    /// <summary>Legs, pushing, pulling and the belly in one workout, without equipment.</summary>
    Whole,
    /// <summary>A few easy minutes before another workout. All of it is of one level.</summary>
    WarmUp,
}

/// <summary>Whom a workout suits by the sport they do. It is a tag and not a goal: a workout can have some, or none.</summary>
public enum Sport
{
    Run,
    /// <summary>On wheels or on ice.</summary>
    Skate,
    Swim,
}

/// <param name="Workout">Without a name: whoever shows it knows the language.</param>
public sealed record ReadyWorkout(WorkoutGoal Goal, WorkoutLevel Level, Text Name, Text About, Workout Workout)
{
    public IReadOnlyList<Sport> Sports { get; init; } = Goal switch { WorkoutGoal.Run => [Sport.Run], WorkoutGoal.Legs => [Sport.Skate], _ => [] };

    private static readonly HashSet<ExerciseId> Aerobic =
    [
        ExerciseId.Hops, ExerciseId.JumpRope, ExerciseId.RopeBeside, ExerciseId.RopeRun, ExerciseId.RopeFrontBack, ExerciseId.RopeHighKnees, ExerciseId.RopeOneLeg, ExerciseId.MountainClimber,
        ExerciseId.MarchInPlace, ExerciseId.JogInPlace, ExerciseId.ButtKicks, ExerciseId.HighKnees, ExerciseId.SkipInPlace, ExerciseId.JumpingJack, ExerciseId.StepJack, ExerciseId.SplitJack, ExerciseId.CrossJack,
    ];

    /// <summary>At least half of it is quick movement of the whole body. A warm-up isn't one, it is too short.</summary>
    public bool IsAerobic => Goal != WorkoutGoal.WarmUp && Workout.Steps.Count(s => Aerobic.Contains(s.Exercise)) * 2 >= Workout.Steps.Count;

    /// <summary>All that is needed at home for it.</summary>
    public IReadOnlyList<Equipment> Needs => [.. Workout.Steps.SelectMany(s => Exercises.Get(s.Exercise).Needs).Distinct().Order()];
}

/// <summary>
/// The ready workouts, by time. The belly ones are done lying down and end with a plank: a focus means more exercises of one kind,
/// since the parts of the belly don't work alone. Those for runners, for the legs and for the upper body start standing and end on the floor, and in the latter pushing and pulling take turns. The choice, the order and
/// the times are our own judgement, for a healthy adult.
/// </summary>
public static class ReadyWorkouts
{
    public static readonly IReadOnlyList<ReadyWorkout> All =
    [
        Of(WorkoutGoal.Belly, new("First belly", "בטן להתחלה"), new("Small, simple movements, all on the floor.", "תנועות קטנות ופשוטות, הכול על הרצפה."), 30, 10, 1,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.HeelReach, ExerciseId.Bridge, ExerciseId.KneeTuck, ExerciseId.ObliqueCrunch, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Easy mixed belly", "בטן משולבת קלה"), new("A little of everything, at an easy level.", "קצת מהכול, ברמה קלה."), 30, 10, 2,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.KneeTuck, ExerciseId.HeelReach, ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Easy lower belly", "בטן תחתונה קלה"), new("Mostly leg movements with bent knees.", "בעיקר תנועות רגליים בברכיים כפופות."), 30, 10, 2,
            ExerciseId.HeelTap, ExerciseId.KneeTuck, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.Bridge, ExerciseId.KneeTuck, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Core and back", "ליבה וגב"), new("Without crunches: steady holds, and work for the back.", "בלי כפיפות בטן: החזקות יציבות ועבודה לגב."), 30, 10, 3,
            ExerciseId.HeelTap, ExerciseId.Bridge, new(ExerciseId.KneeSidePlank, 40), ExerciseId.BackExtension, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Quick belly", "בטן מהירה"), new("Six different exercises, for a short workout.", "שישה תרגילים שונים, לאימון קצר."), 40, 15, 1,
            ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Centre of the belly", "בטן מרכזית"), new("Mostly crunches of different kinds.", "בעיקר כפיפות בטן מסוגים שונים."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.ReverseCrunch, ExerciseId.LegsUpCrunch, ExerciseId.HeelTap, ExerciseId.ToeReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Sides of the belly", "צדי הבטן"), new("Diagonals, turns and a side plank.", "אלכסונים, סיבובים ופלאנק צד."), 40, 15, 2,
            ExerciseId.ObliqueCrunch, ExerciseId.DeadBug, ExerciseId.SeatedTwist, ExerciseId.HeelReach, ExerciseId.Bicycle, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, new("Belly with a ball", "בטן עם כדור"), new("Starts on the ball and continues on the floor.", "מתחילים על הכדור וממשיכים על הרצפה."), 40, 15, 2,
            ExerciseId.BallCrunch, ExerciseId.BallLegCurl, ExerciseId.DeadBug, ExerciseId.ReverseCrunch, ExerciseId.Bicycle, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Belly over a bottle", "בטן מעל בקבוק"), new("Sitting, with the legs over a bottle of water, and a plank to finish.", "בישיבה, עם הרגליים מעל בקבוק מים, ופלאנק לסיום."), 30, 10, 2,
            ExerciseId.SitKneesIn, ExerciseId.SitLegsOver, ExerciseId.SitOpenClose, ExerciseId.SitCircles, new(ExerciseId.Boat, 20), ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Long belly", "בטן ארוכה"), new("Ten exercises, at a steady pace.", "עשרה תרגילים, בקצב רגוע."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.ObliqueCrunch, ExerciseId.Bridge, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.BackExtension, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Short and strong", "קצר וחזק"), new("Short and hard, for those with practice.", "קצר וקשה, למי שכבר מתאמנים."), 45, 15, 1,
            ExerciseId.LegsUpCrunch, ExerciseId.LegLower, ExerciseId.Bicycle, new(ExerciseId.HollowHold, 30), ExerciseId.HeelReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Legs in the air", "רגליים באוויר"), new("Straight leg movements and scissors.", "תנועות ברגליים ישרות ומספריים."), 45, 15, 2,
            ExerciseId.ReverseCrunch, ExerciseId.SingleLegLower, ExerciseId.Crunch, ExerciseId.Scissors, ExerciseId.HeelReach, ExerciseId.LegLower, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Belly challenge", "אתגר בטן"), new("Long and hard, with a plank to finish.", "ארוך וקשה, עם פלאנק לסיום."), 45, 15, 2,
            ExerciseId.LegsUpCrunch, ExerciseId.SingleLegLower, ExerciseId.Bicycle, ExerciseId.ReverseCrunch, ExerciseId.HeelReach, ExerciseId.Scissors, ExerciseId.ToeReach, ExerciseId.DeadBug, ExerciseId.SidePlankDip, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Plank before lunch", "פלאנק לפני האוכל"), new("Four planks of a minute each, and a side plank to finish.", "ארבעה פלאנקים של דקה, ופלאנק צד לסיום."), 60, 30, 1,
            ExerciseId.Plank, ExerciseId.Plank, ExerciseId.Plank, ExerciseId.Plank, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, new("Belly and hips with a band", "בטן וישבן עם גומייה"), new("A band for the bridge, and simple belly movements.", "גומייה בגשר, ותנועות בטן פשוטות."), 30, 10, 2,
            ExerciseId.BandBridge, ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.BandBridge, ExerciseId.HeelReach, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("All on the ball", "הכול על הכדור"), new("Four exercises, all of them with the ball.", "ארבעה תרגילים, כולם עם הכדור."), 40, 15, 2,
            ExerciseId.BallBridge, ExerciseId.BallCrunch, ExerciseId.BallLegCurl, ExerciseId.BallPlank, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Quick belly with a weight", "בטן מהירה עם משקולת"), new("Five exercises and one light dumbbell.", "חמישה תרגילים ומשקולת קלה אחת."), 40, 15, 1,
            ExerciseId.WeightedCrunch, ExerciseId.HeelTap, ExerciseId.WeightedTwist, ExerciseId.WeightedBridge, ExerciseId.ReverseCrunch, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Belly with a weight", "בטן עם משקולת"), new("One light dumbbell, for the front and the sides.", "משקולת קלה אחת, לקדמת הבטן ולצדדים."), 40, 20, 2,
            ExerciseId.WeightedCrunch, ExerciseId.DeadBug, ExerciseId.WeightedTwist, ExerciseId.WeightedBridge, ExerciseId.HeelReach, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Ball challenge", "אתגר כדור"), new("The ball between hard exercises on the floor.", "הכדור בין תרגילים קשים על הרצפה."), 45, 15, 2,
            ExerciseId.BallCrunch, ExerciseId.SingleLegLower, ExerciseId.BallLegCurl, ExerciseId.Bicycle, ExerciseId.BallPlank, ExerciseId.LegsUpCrunch, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Strong belly with a weight", "בטן חזקה עם משקולת"), new("Weight, straight legs and scissors.", "משקל, רגליים ישרות ומספריים."), 45, 15, 2,
            ExerciseId.WeightedCrunch, ExerciseId.LegLower, ExerciseId.WeightedTwist, ExerciseId.Scissors, ExerciseId.WeightedBridge, ExerciseId.Plank),
        Of(WorkoutGoal.Belly, new("Belly with a chair", "בטן עם כיסא"), new("The legs rest on a chair for some of it.", "בחלק מהאימון הרגליים נחות על כיסא."), 30, 10, 2,
            ExerciseId.ChairCrunch, ExerciseId.HeelTap, ExerciseId.ChairBridge, ExerciseId.HeelReach, ExerciseId.BackExtension, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Belly with a disc", "בטן עם פיתה"), new("Steady holds over a balance disc, and crunches between them.", "החזקות יציבות על פיתה, וכפיפות בטן ביניהן."), 40, 15, 2,
            ExerciseId.Crunch, ExerciseId.DiscBridge, ExerciseId.Bicycle, ExerciseId.DiscPlank, ExerciseId.HeelReach, ExerciseId.SidePlank),
        Of(WorkoutGoal.Belly, new("First rolls with a wheel", "גלגל בטן להתחלה"), new("A hold and a short rollout to a wall, between easy movements on the floor.", "החזקה וגלגול קצר עד הקיר, בין תנועות קלות על הרצפה."), 30, 15, 2,
            ExerciseId.HeelTap, new(ExerciseId.WheelHold, 20, 20), ExerciseId.Bridge, new(ExerciseId.WheelShort, 20, 20), ExerciseId.HeelReach, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Belly, new("Wheel challenge", "אתגר גלגל בטן"), new("Full and diagonal rollouts, and between them exercises that let the shoulders rest.", "גלגולים מלאים ובאלכסון, וביניהם תרגילים שנותנים לכתפיים לנוח."), 40, 15, 2,
            new(ExerciseId.WheelRollout, 25, 25), ExerciseId.Bicycle, ExerciseId.Bridge, new(ExerciseId.WheelDiagonal, 25, 25), ExerciseId.ReverseCrunch, ExerciseId.BackExtension, ExerciseId.SidePlank),
        Of(WorkoutGoal.Beat, new("Belly on the wall", "בטן על הקיר"), new("The feet are on a wall, so the legs are held. A good one to begin with.", "הרגליים על הקיר, והוא מחזיק אותן. טוב להתחלה."), 20, 10, 3,
            ExerciseId.WallCrunch, ExerciseId.WallMarch, new(ExerciseId.WallTwist, Rest: 20)),
        Of(WorkoutGoal.Beat, new("First belly on the beat", "בטן ראשונה על הקצב"), new("Four simple exercises that keep coming back.", "ארבעה תרגילים פשוטים שחוזרים על עצמם."), 20, 10, 3,
            ExerciseId.Crunch, ExerciseId.HeelTap, ExerciseId.HeelReach, new(ExerciseId.KneePlank, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Legs and buttocks in rounds", "רגליים וישבן בסיבובים"), new("Standing all the time, with small and simple movements.", "כל הזמן בעמידה, בתנועות פשוטות."), 20, 10, 3,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHingeTwo, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Running in place in rounds", "ריצה במקום בסיבובים"), new("Four ways to run in place. Quick, and with some noise for the neighbours.", "ארבע דרכים לרוץ במקום. מהיר, ועושה קצת רעש לשכנים."), 20, 10, 4,
            ExerciseId.JogInPlace, ExerciseId.ButtKicks, ExerciseId.HighKnees, new(ExerciseId.SkipInPlace, Rest: 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Beat, new("Whole body in rounds", "כל הגוף בסיבובים"), new("Legs standing, and then the hands on the floor.", "רגליים בעמידה, ואז ידיים על הרצפה."), 20, 10, 4,
            ExerciseId.Squat, ExerciseId.ReverseLunge, ExerciseId.ShoulderTap, new(ExerciseId.MountainClimber, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Four on the beat", "ארבעה על הקצב"), new("A crunch, a bicycle, heel touches and a plank.", "כפיפת בטן, אופניים, נגיעות בעקבים ופלאנק."), 20, 10, 4,
            ExerciseId.Crunch, ExerciseId.Bicycle, ExerciseId.HeelReach, new(ExerciseId.Plank, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Lower belly in rounds", "בטן תחתונה בסיבובים"), new("Three exercises in which the legs move and the belly holds.", "שלושה תרגילים שבהם הרגליים זזות והבטן מחזיקה."), 30, 10, 3,
            ExerciseId.ReverseCrunch, ExerciseId.SingleLegLower, new(ExerciseId.KneeTuck, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Side to side on the wall", "מצד לצד על הקיר"), new("For the sides of the belly: from the middle to one side and to the other, with the legs on a wall.", "לצדי הבטן: מהמרכז לצד אחד ולצד השני, עם הרגליים על קיר."), 20, 10, 3,
            ExerciseId.WallTwist, ExerciseId.WallSway, new(ExerciseId.WallSideReach, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Four on the wall", "ארבעה על הקיר"), new("Four exercises, all of them with the legs on a wall.", "ארבעה תרגילים, כולם עם הרגליים על קיר."), 20, 10, 4,
            ExerciseId.WallCrunch, ExerciseId.WallTwist, ExerciseId.WallMarch, new(ExerciseId.WallToeReach, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Hard on the beat", "חזק על הקצב"), new("Half a minute each time and short rests. For those with practice.", "חצי דקה בכל פעם ומנוחות קצרות. למי שכבר מתאמנים."), 30, 10, 3,
            ExerciseId.LegsUpCrunch, ExerciseId.Scissors, ExerciseId.Bicycle, new(ExerciseId.Plank, Rest: 20)),
        Of(WorkoutGoal.Beat, new("No brakes", "בלי ברקסים"), new("Twenty seconds each time, four rounds, and hardly any rest.", "עשרים שניות בכל פעם, ארבעה סיבובים וכמעט בלי מנוחה."), 20, 10, 4,
            ExerciseId.ReverseCrunch, ExerciseId.LegsUpCrunch, ExerciseId.LegLower, new(ExerciseId.Bicycle, Rest: 20)),
        Of(WorkoutGoal.Beat, new("From a march to a run", "מצעידה לריצה"), new("Standing all the time, and the pace goes up little by little.", "כל הזמן בעמידה, והקצב עולה לאט לאט."), 20, 10, 3,
            ExerciseId.MarchInPlace, ExerciseId.HeelRaiseBoth, ExerciseId.Squat, new(ExerciseId.JogInPlace, Rest: 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Beat, new("Runner's legs in rounds", "רגליים לרצים"), new("Strength for the thighs and the buttocks, and quick knees to finish the round.", "כוח לירכיים ולישבן, וברכיים מהירות לסיום הסיבוב."), 20, 10, 4,
            ExerciseId.Squat, ExerciseId.ReverseLunge, ExerciseId.HipHingeTwo, new(ExerciseId.HighKnees, Rest: 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Beat, new("Runner's core in rounds", "ליבה לרצים"), new("All of it on the floor: knees that run, a bicycle, a bridge and a plank.", "הכול על הרצפה: ברכיים שרצות, אופניים, גשר ופלאנק."), 20, 10, 4,
            ExerciseId.MountainClimber, ExerciseId.Bicycle, ExerciseId.Bridge, new(ExerciseId.Plank, Rest: 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Beat, new("Sprint in place", "ספרינט במקום"), new("Half a minute each time and short rests. Quick, and with some noise for the neighbours.", "חצי דקה בכל פעם ומנוחות קצרות. מהיר, ועושה קצת רעש לשכנים."), 30, 10, 3,
            ExerciseId.HighKnees, ExerciseId.SkipInPlace, ExerciseId.ButtKicks, new(ExerciseId.MountainClimber, Rest: 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Beat, new("Coordination without jumps", "תיאום תנועות בלי קפיצות"), new("Arms and legs that move together, quietly and standing all the time.", "ידיים ורגליים שזזות יחד, בשקט וכל הזמן בעמידה."), 20, 10, 3,
            ExerciseId.StepJack, ExerciseId.MarchInPlace, ExerciseId.StandingCross, new(ExerciseId.HeelRaiseBoth, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Belly and aerobic, standing", "בטן ואירובי בעמידה"), new("The knee crosses to the elbow, and quick steps between. No mat and no lying down.", "ברך למרפק הנגדי, ותנועה מהירה ביניהן. בלי מזרן ובלי לשכב."), 30, 10, 3,
            ExerciseId.StandingCross, ExerciseId.StepJack, ExerciseId.StandingCross, new(ExerciseId.HighKnees, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Jacks on the beat", "פיסוקים על הקצב"), new("Feet apart, ahead and back, and crossed. The body moves and the head has to keep up.", "פיסוק, קדימה ואחורה, והצלבה. הגוף זז, והראש צריך להדביק את הקצב."), 20, 10, 4,
            ExerciseId.JumpingJack, ExerciseId.SplitJack, ExerciseId.StandingCross, new(ExerciseId.CrossJack, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Quick feet", "רגליים מהירות"), new("Half a minute each time: jumps in every direction, and quick knees.", "חצי דקה בכל פעם: קפיצות לכל הכיוונים, וברכיים מהירות."), 30, 10, 3,
            ExerciseId.JumpingJack, ExerciseId.CrossJack, ExerciseId.HighKnees, new(ExerciseId.SplitJack, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Animal walks", "הליכות כמו בעלי חיים"), new("A bear, a crab and a lizard: walks on a mat, close to the floor.", "דוב, סרטן ולטאה: הליכות על מזרן, קרוב לרצפה."), 20, 10, 4,
            ExerciseId.BearCrawl, ExerciseId.CrabWalk, new(ExerciseId.LizardCrawl, Rest: 20)),
        Of(WorkoutGoal.Beat, new("First rope on the beat", "חבל ראשון על הקצב"), new("The rope beside the body, a few real jumps, and easy steps between them.", "החבל לצד הגוף, קצת קפיצות של ממש, וצעדים קלים ביניהן."), 20, 10, 3,
            ExerciseId.RopeBeside, ExerciseId.MarchInPlace, ExerciseId.JumpRope, new(ExerciseId.HeelRaiseBoth, Rest: 20)),
        Of(WorkoutGoal.Beat, new("Rope on the beat", "קפיצה בחבל על הקצב"), new("Four ways to jump with a rope, with short rests. For those who jump with ease.", "ארבע דרכים לקפוץ בחבל, עם מנוחות קצרות. למי שקופצים בקלות."), 20, 10, 4,
            ExerciseId.JumpRope, ExerciseId.RopeRun, ExerciseId.RopeFrontBack, new(ExerciseId.RopeHighKnees, Rest: 20)),
        Of(WorkoutGoal.Run, new("First strength", "חיזוק להתחלה"), new("A first taste of strength work for the legs.", "היכרות ראשונה עם חיזוק לרגליים."), 40, 15, 1,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, new("Before a run", "לפני הריצה"), new("Light movement before going out.", "תנועה קלה לפני שיוצאים."), 30, 10, 1,
            new(ExerciseId.LegSwing, 40), new(ExerciseId.AnkleRock, 40), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Squat, ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Run, new("Warm-up with running drills", "חימום עם תרגילי ריצה"), new("From marching to skips, all in place.", "מצעידה ועד דילוגים, הכול במקום."), 30, 10, 1,
            new(ExerciseId.MarchInPlace, 40), new(ExerciseId.LegSwing, 40), new(ExerciseId.AnkleRock, 40), new(ExerciseId.JogInPlace, 40), ExerciseId.ButtKicks, ExerciseId.SkipInPlace, new(ExerciseId.HighKnees, 20)),
        Of(WorkoutGoal.Run, new("Easy strength", "חיזוק קל"), new("Legs, calves and hips, without equipment.", "רגליים, שוקיים ואגן, בלי ציוד."), 40, 15, 2,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, new(ExerciseId.SideLegRaise, 60)),
        Of(WorkoutGoal.Run, new("Hips and core", "אגן וליבה"), new("All on the floor, for the hips and the belly.", "הכול על הרצפה, לאגן ולבטן."), 40, 15, 2,
            ExerciseId.Bridge, new(ExerciseId.Clamshell, 60), ExerciseId.HeelTap, new(ExerciseId.SideLegRaise, 60), ExerciseId.BackExtension, ExerciseId.BirdDog, ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, new("Long and easy", "ארוך וקל"), new("Simple exercises, with time for each one.", "תרגילים פשוטים, עם זמן לכל אחד."), 40, 15, 3,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, new("Quick strength", "חיזוק קצר"), new("Five exercises, for a day without time.", "חמישה תרגילים, ליום שאין בו זמן."), 40, 15, 1,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, new(ExerciseId.SplitSquat, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.SidePlank),
        Of(WorkoutGoal.Run, new("Hips with a band", "אגן עם גומייה"), new("Side steps and hip work with a loop band.", "צעדי צד ותרגילי אגן עם גומיית לולאה."), 40, 15, 2,
            ExerciseId.BandSideWalk, ExerciseId.Squat, new(ExerciseId.SideLegRaise, 60), ExerciseId.Bridge, new(ExerciseId.Clamshell, 60)),
        Of(WorkoutGoal.Run, new("Strength with a step", "חיזוק עם מדרגה"), new("Standing work with one low step.", "עבודה בעמידה עם מדרגה נמוכה אחת."), 40, 15, 2,
            new(ExerciseId.StepUp, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.HipHingeTwo, new(ExerciseId.PelvicDrop, 60), ExerciseId.Squat, new(ExerciseId.HeelRaiseBent, 60)),
        Of(WorkoutGoal.Run, new("Full strength", "חיזוק מלא"), new("Each leg works by itself, and a plank to finish.", "כל רגל עובדת לבד, ופלאנק לסיום."), 40, 15, 3,
            new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SingleLegBridge, 60), ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("Strength with weights", "חיזוק עם משקולות"), new("Longer rests, to work well with the weight.", "מנוחות ארוכות יותר, כדי לעבוד טוב עם המשקל."), 40, 40, 3,
            ExerciseId.GobletSquat, ExerciseId.WeightedHinge, new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("Strong legs", "רגליים חזקות"), new("One-leg work and balance, for those with practice.", "עבודה על רגל אחת ושיווי משקל, למי שכבר מתאמנים."), 45, 15, 2,
            ExerciseId.ReverseLunge, ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.SidePlankDip),
        Of(WorkoutGoal.Run, new("Hops and strength", "קפיצות וחיזוק"), new("Starts with small hops, then one-leg strength.", "מתחילים בקפיצות קטנות, ואז כוח על רגל אחת."), 45, 15, 3,
            new(ExerciseId.Hops, 20, 40), new(ExerciseId.SplitSquat, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, new("First band workout", "גומייה להתחלה"), new("A first taste of the band, for the legs and hips.", "היכרות עם הגומייה, לרגליים ולאגן."), 40, 15, 1,
            ExerciseId.BandSquat, ExerciseId.HeelRaiseBoth, ExerciseId.BandBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, new("First step workout", "מדרגה להתחלה"), new("One low step, and simple exercises around it.", "מדרגה נמוכה אחת, ותרגילים פשוטים סביבה."), 40, 15, 2,
            new(ExerciseId.StepUp, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Run, new("Band for legs and hips", "רגליים ואגן עם גומייה"), new("Three exercises with the band, and more for the calves and belly.", "שלושה תרגילים עם הגומייה, ועוד לשוקיים ולבטן."), 40, 15, 3,
            ExerciseId.BandSquat, ExerciseId.BandSideWalk, ExerciseId.HeelRaiseBoth, ExerciseId.BandBridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("Ball for runners", "כדור לרצים"), new("Starts standing, and continues with the ball on the floor.", "מתחילים בעמידה, וממשיכים עם הכדור על הרצפה."), 40, 15, 2,
            ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.BallBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.BallLegCurl, ExerciseId.BallPlank),
        Of(WorkoutGoal.Run, new("Quick weights", "משקולות קצר"), new("Five exercises with dumbbells, for a short day.", "חמישה תרגילים עם משקולות, ליום קצר."), 40, 30, 1,
            ExerciseId.GobletSquat, ExerciseId.WeightedHeelRaise, ExerciseId.WeightedHinge, ExerciseId.WeightedBridge, ExerciseId.WeightedTwist),
        Of(WorkoutGoal.Run, new("Step and weights", "מדרגה ומשקולות"), new("One leg at a time on the step, and weight for both.", "כל רגל לבד על המדרגה, ומשקל לשתיהן."), 40, 30, 2,
            ExerciseId.GobletSquat, new(ExerciseId.HeelRaise, 60), ExerciseId.WeightedHinge, new(ExerciseId.StepUp, 60), ExerciseId.WeightedBridge),
        Of(WorkoutGoal.Run, new("Full weights", "משקולות מלא"), new("Weight for the whole leg, with time to rest.", "משקל לכל הרגל, עם זמן לנוח."), 45, 30, 3,
            ExerciseId.GobletSquat, ExerciseId.WeightedHeelRaise, ExerciseId.WeightedHinge, new(ExerciseId.SplitSquat, 60), ExerciseId.WeightedBridge),
        Of(WorkoutGoal.Run, new("Strong step", "מדרגה חזקה"), new("One leg at a time, almost all of it on the step.", "כל רגל לבד, כמעט הכול על המדרגה."), 45, 15, 2,
            new(ExerciseId.StepUp, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.ReverseLunge, new(ExerciseId.PelvicDrop, 60), new(ExerciseId.HeelRaiseBent, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, new("Strong band", "גומייה חזקה"), new("The band, one-leg work and a side plank.", "הגומייה, עבודה על רגל אחת ופלאנק צד."), 45, 15, 2,
            ExerciseId.BandSquat, ExerciseId.BandSideWalk, new(ExerciseId.SplitSquat, 60), ExerciseId.BandBridge, new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, new("Rope and strength", "חבל וחיזוק"), new("Short jumps with a rope, and then strength.", "קפיצות קצרות בחבל, ואז חיזוק."), 45, 15, 2,
            new(ExerciseId.JumpRope, 20, 20), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, new(ExerciseId.SplitSquat, 60), ExerciseId.Bridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("First jumps with a rope", "חבל להתחלה"), new("The rope turns at the side, with simple strength between the jumps.", "החבל מסתובב בצד, וחיזוק פשוט בין הקפיצות."), 40, 15, 2,
            new(ExerciseId.RopeBeside, 30, 20), ExerciseId.Squat, ExerciseId.HeelRaiseBoth, ExerciseId.Bridge, ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("The rope in many ways", "חבל בהרבה דרכים"), new("Four kinds of jumps, short ones with a long rest.", "ארבעה סוגי קפיצות, קצרות ועם מנוחה ארוכה."), 45, 15, 2,
            new(ExerciseId.JumpRope, 20, 20), new(ExerciseId.RopeRun, 20, 20), ExerciseId.Squat, new(ExerciseId.RopeFrontBack, 20, 20), new(ExerciseId.RopeHighKnees, 20, 20), ExerciseId.Plank),
        Of(WorkoutGoal.Run, new("Rope, leg by leg", "חבל רגל רגל"), new("Jumps from foot to foot and on one leg, and one-leg strength.", "קפיצות מרגל לרגל ועל רגל אחת, וחיזוק של כל רגל לבד."), 45, 15, 2,
            new(ExerciseId.RopeRun, 20, 20), new(ExerciseId.SplitSquat, 60), new(ExerciseId.RopeOneLeg, 20, 20), new(ExerciseId.HipHinge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, new("Balance and strength", "שיווי משקל וחיזוק"), new("Standing on one leg, and simple strength without equipment.", "עמידה על רגל אחת, וחיזוק פשוט בלי ציוד."), 40, 15, 2,
            new(ExerciseId.SingleLegStand, 60), ExerciseId.HeelRaiseBoth, ExerciseId.HipHingeTwo, new(ExerciseId.SideLegRaise, 60), ExerciseId.Bridge),
        Of(WorkoutGoal.Run, new("Strength with a chair", "חיזוק עם כיסא"), new("Standing up, bridges and calves, with one chair.", "קימה, גשר ושוקיים, עם כיסא אחד."), 40, 15, 2,
            ExerciseId.SitToStand, ExerciseId.HeelRaiseBoth, ExerciseId.ChairBridge, new(ExerciseId.SideLegRaise, 60), ExerciseId.ChairCrunch),
        Of(WorkoutGoal.Run, new("Steady on a disc", "יציבות על פיתה"), new("Balance for the ankle and hip, on a balance disc.", "שיווי משקל לקרסול ולאגן, על פיתה."), 40, 15, 2,
            new(ExerciseId.DiscBalance, 60), ExerciseId.DiscSquat, ExerciseId.HeelRaiseBoth, ExerciseId.DiscBridge, new(ExerciseId.Clamshell, 60), ExerciseId.DiscPlank),
        Of(WorkoutGoal.Run, new("Disc and step", "פיתה ומדרגה"), new("Going down slowly from a step, and balance on a disc.", "ירידה איטית ממדרגה, ושיווי משקל על פיתה."), 40, 15, 2,
            new(ExerciseId.StepDown, 60), new(ExerciseId.DiscBalance, 60), new(ExerciseId.HeelRaise, 60), ExerciseId.DiscBridge, ExerciseId.SidePlank),
        Of(WorkoutGoal.Run, new("Step and chair", "מדרגה וכיסא"), new("What almost every home has: a step and a chair.", "מה שיש כמעט בכל בית: מדרגה וכיסא."), 40, 15, 2,
            new(ExerciseId.StepUp, 60), ExerciseId.SitToStand, new(ExerciseId.HeelRaise, 60), new(ExerciseId.StepDown, 60), ExerciseId.ChairBridge),
        Of(WorkoutGoal.Run, new("Strong chair", "כיסא חזק"), new("One leg at a time, with a foot on a chair.", "כל רגל לבד, עם רגל על כיסא."), 45, 15, 2,
            new(ExerciseId.ChairSplitSquat, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.HipHinge, 60), new(ExerciseId.ChairSingleBridge, 60), new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Run, new("Strong disc", "פיתה חזקה"), new("Balance on a disc, and one-leg strength on the floor.", "שיווי משקל על פיתה, וכוח על רגל אחת על הרצפה."), 45, 15, 2,
            new(ExerciseId.DiscBalance, 60), ExerciseId.DiscSquat, new(ExerciseId.SplitSquat, 60), ExerciseId.DiscBridge, new(ExerciseId.HipHinge, 60), ExerciseId.DiscPlank),
        Of(WorkoutGoal.Legs, new("Skating basics", "בסיס להחלקה"), new("Legs, balance and a steady middle, at an easy level.", "רגליים, שיווי משקל וליבה יציבה, ברמה קלה."), 30, 10, 2,
            ExerciseId.Squat, new(ExerciseId.SingleLegStand, 40), ExerciseId.HeelRaiseBoth, new(ExerciseId.SideLegRaise, 40), ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Legs, new("Hips and balance", "אגן ושיווי משקל"), new("For the side of the hip, and for standing on one leg.", "לצד הירך, ולעמידה על רגל אחת."), 30, 10, 2,
            ExerciseId.HipHingeTwo, new(ExerciseId.SingleLegStand, 40), ExerciseId.Squat, new(ExerciseId.Clamshell, 40), ExerciseId.Bridge, new(ExerciseId.KneeSidePlank, 40)),
        Of(WorkoutGoal.Legs, new("Strong push", "דחיפה חזקה"), new("Squats, lunges and work for the buttocks.", "סקוואטים, מכרעים ועבודה לישבן."), 40, 15, 2,
            ExerciseId.Squat, ExerciseId.ReverseLunge, new(ExerciseId.SideLegRaise, 60), new(ExerciseId.SingleLegBridge, 60), ExerciseId.Plank),
        Of(WorkoutGoal.Legs, new("Steady on one leg", "יציבים על רגל אחת"), new("Almost all of it is one leg at a time.", "כמעט הכול על רגל אחת בכל פעם."), 40, 15, 2,
            new(ExerciseId.SplitSquat, 60), new(ExerciseId.SingleLegStand, 60), ExerciseId.HeelRaiseBoth, new(ExerciseId.Clamshell, 60), ExerciseId.SidePlank),
        Of(WorkoutGoal.Legs, new("Low and long", "נמוך ולאורך זמן"), new("Long work with bent knees, and then the middle.", "עבודה ארוכה בברכיים כפופות, ואז הליבה."), 45, 15, 2,
            ExerciseId.Squat, new(ExerciseId.SplitSquat, 60), new(ExerciseId.HipHinge, 60), new(ExerciseId.SingleLegBridge, 60), new(ExerciseId.SidePlankDip, 40), ExerciseId.Plank),
        Of(WorkoutGoal.Legs, new("Skaters' challenge", "אתגר מחליקים"), new("Lunges, small hops and one leg at a time.", "מכרעים, קפיצות קטנות ועבודה על רגל אחת."), 45, 15, 2,
            ExerciseId.Squat, ExerciseId.ReverseLunge, new(ExerciseId.Hops, 20), new(ExerciseId.HipHinge, 60), new(ExerciseId.SideLegRaise, 60), new(ExerciseId.SingleLegBridge, 60), new(ExerciseId.SidePlankDip, 40)),
        Of(WorkoutGoal.Upper, new("First upper body", "גוף עליון להתחלה"), new("Push-ups on the wall and on the knees, and work for the back.", "שכיבות סמיכה על הקיר ועל הברכיים, ועבודה לגב."), 30, 20, 1,
            ExerciseId.WallPushUp, ExerciseId.BirdDog, ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.BackExtension, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, new("On the way to push-ups", "בדרך לשכיבות סמיכה"), new("For those who can't do a full push-up yet.", "למי שעוד לא עושים שכיבת סמיכה מלאה."), 30, 15, 2,
            ExerciseId.WallPushUp, ExerciseId.KneePlank, ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.BirdDog),
        Of(WorkoutGoal.Upper, new("Band for the arms", "גומייה לידיים"), new("Pulling and opening a long band, at an easy level.", "משיכה ופתיחה של גומייה ארוכה, ברמה קלה."), 30, 10, 2,
            ExerciseId.BandPullApart, ExerciseId.WallPushUp, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, new("First dumbbells", "משקולות להתחלה"), new("Light weights for the chest, the back and the arms.", "משקל קל לחזה, לגב ולידיים."), 30, 30, 2,
            ExerciseId.DumbbellCurl, new(ExerciseId.DumbbellRow, 60), ExerciseId.FloorPress, ExerciseId.PronePull, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, new("Quick upper body", "גוף עליון קצר"), new("Six exercises without equipment, for a day without time.", "שישה תרגילים בלי ציוד, ליום שאין בו זמן."), 30, 20, 1,
            ExerciseId.KneePushUp, ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BirdDog, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Push-ups and back", "שכיבות סמיכה וגב"), new("Every push has work for the back after it.", "אחרי כל דחיפה יש עבודה לגב."), 30, 15, 2,
            ExerciseId.PushUp, ExerciseId.PronePull, ExerciseId.KneePushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Whole upper body with a band", "גוף עליון עם גומייה"), new("Pushing, pulling and arms with a long band.", "דחיפה, משיכה וידיים עם גומייה ארוכה."), 40, 15, 2,
            ExerciseId.BandPress, ExerciseId.BandPullApart, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.KneePushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Dumbbells for the upper body", "גוף עליון עם משקולות"), new("Shoulders, back, chest and arms.", "כתפיים, גב, חזה וידיים."), 40, 30, 2,
            ExerciseId.DumbbellPress, new(ExerciseId.DumbbellRow, 60), ExerciseId.DumbbellCurl, ExerciseId.FloorPress, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Whole body with dumbbells", "כל הגוף עם משקולות"), new("Legs, back, chest and shoulders in one workout.", "רגליים, גב, חזה וכתפיים באימון אחד."), 40, 30, 2,
            ExerciseId.GobletSquat, ExerciseId.DumbbellPress, ExerciseId.WeightedHinge, new(ExerciseId.DumbbellRow, 60), ExerciseId.FloorPress, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Strong and quick", "חזק וקצר"), new("Shoulders, chest and back without equipment.", "כתפיים, חזה וגב בלי ציוד."), 40, 15, 1,
            new(ExerciseId.PikePushUp, 30), ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Push-up challenge", "אתגר שכיבות סמיכה"), new("Four kinds of work on the hands, with the back in between.", "ארבעה סוגים של עבודה על הידיים, והגב ביניהם."), 40, 20, 2,
            new(ExerciseId.PikePushUp, 30), ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.BackExtension, ExerciseId.ShoulderTap, ExerciseId.KneePushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Strong upper body with a band", "גומייה חזקה לגוף עליון"), new("Push-ups together with a long band.", "שכיבות סמיכה יחד עם גומייה ארוכה."), 45, 15, 2,
            ExerciseId.BandPress, ExerciseId.BandPullApart, ExerciseId.BandCurl, ExerciseId.BandRow, ExerciseId.PushUp, new(ExerciseId.PikePushUp, 30), ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Full upper body with dumbbells", "גוף עליון מלא"), new("Dumbbells, and push-ups to finish.", "משקולות, ושכיבות סמיכה לסיום."), 45, 30, 2,
            ExerciseId.DumbbellPress, new(ExerciseId.DumbbellRow, 60), ExerciseId.DumbbellCurl, ExerciseId.FloorPress, ExerciseId.PronePull, ExerciseId.PushUp, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Only a backpack", "רק תיק גב"), new("A few books in a closed backpack, and push-ups on the knees.", "כמה ספרים בתיק סגור, ושכיבות סמיכה על הברכיים."), 30, 25, 2,
            ExerciseId.BackpackRow, ExerciseId.KneePushUp, ExerciseId.BackpackCurl, ExerciseId.ProneRaise, ExerciseId.KneePlank),
        Of(WorkoutGoal.Upper, new("Three kinds of push-ups", "שכיבות סמיכה בשלוש דרכים"), new("Between them the back works, without equipment.", "ביניהן עובד הגב, בלי ציוד."), 40, 20, 2,
            ExerciseId.PushUp, ExerciseId.ProneRaise, ExerciseId.NarrowPushUp, ExerciseId.PronePull, ExerciseId.PlankUpDown, new(ExerciseId.ReversePlank, 30)),
        Of(WorkoutGoal.Upper, new("Dumbbells without a chair", "משקולות בלי כיסא"), new("Row, press, side raises and curls. A lighter weight for the side raises.", "חתירה, לחיצה, הרמות לצדדים וכפיפות. להרמות לצדדים לוקחים משקל קל יותר."), 40, 30, 2,
            ExerciseId.DumbbellRowBoth, ExerciseId.FloorPress, ExerciseId.SideRaise, ExerciseId.PushUp, ExerciseId.DumbbellCurl, ExerciseId.Plank),
        Of(WorkoutGoal.Upper, new("Feet on the chair", "רגליים על הכיסא"), new("Hard push-ups, with the back between them.", "שכיבות סמיכה קשות, ועבודה לגב ביניהן."), 40, 20, 2,
            new(ExerciseId.FeetUpPushUp, 30), ExerciseId.ProneRaise, ExerciseId.NarrowPushUp, ExerciseId.PronePull, ExerciseId.PlankUpDown, new(ExerciseId.ReversePlank, 30)),
        Of(WorkoutGoal.Release, new("Short mobility", "מוביליטי קצר"), new("Light movement for the back, hips and ankles.", "תנועה קלה לגב, לאגן ולקרסוליים."), 40, 10, 1,
            ExerciseId.CatCow, new(ExerciseId.LegSwing, 60), new(ExerciseId.AnkleRock, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, new("Quiet stretches", "מתיחות רגועות"), new("All on the floor, for the end of a day.", "הכול על הרצפה, לסוף היום."), 45, 10, 1,
            ExerciseId.CatCow, new(ExerciseId.HipFlexor, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.BirdDog, ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, new("After a run", "אחרי הריצה"), new("Ankles, hips and the back of the thighs.", "קרסוליים, אגן וירך אחורית."), 45, 10, 1,
            new(ExerciseId.AnkleRock, 60), new(ExerciseId.HipFlexor, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.CatCow, ExerciseId.ChildPose) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Release, new("Shoulders and chest", "כתפיים וחזה"), new("Stretches and turns for the upper body, standing and then on the floor.", "מתיחות וסיבובים לגוף העליון, בעמידה ואחר כך על הרצפה."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.SideStretch, 60), new(ExerciseId.BackRotation, 60), ExerciseId.CatCow, ExerciseId.ChildPose) with { Sports = [Sport.Swim] },
        Of(WorkoutGoal.Release, new("A break from sitting", "הפסקה מישיבה"), new("All standing, beside a wall. No mat is needed.", "הכול בעמידה, ליד קיר. לא צריך מזרן."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.SideStretch, 60), new(ExerciseId.LegSwing, 60), new(ExerciseId.CalfStretch, 60), new(ExerciseId.ThighFrontStretch, 60)),
        Of(WorkoutGoal.Release, new("Range of movement, whole body", "טווח תנועה לכל הגוף"), new("From the shoulders to the calves, standing and then on the floor.", "מהכתפיים ועד השוקיים, בעמידה ואחר כך על הרצפה."), 45, 10, 1,
            ExerciseId.WallSlide, new(ExerciseId.ChestStretch, 60), new(ExerciseId.CalfStretch, 60), new(ExerciseId.ThighFrontStretch, 60), new(ExerciseId.BackRotation, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.InnerThighStretch, new(ExerciseId.GluteStretch, 60), new(ExerciseId.HamstringStretch, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, new("Legs on a roller", "רגליים על גליל"), new("Slow rolling for the calves, thighs and buttocks.", "גלגול איטי לשוקיים, לירכיים ולישבן."), 45, 15, 1,
            ExerciseId.RollCalf, ExerciseId.RollThighBack, new(ExerciseId.RollGlute, 60), ExerciseId.RollThighFront, new(ExerciseId.HamstringStretch, 60)),
        Of(WorkoutGoal.Release, new("Back and hips on a roller", "גב ואגן על גליל"), new("For those who sat all day.", "למי שישבו כל היום."), 45, 15, 1,
            ExerciseId.CatCow, ExerciseId.RollUpperBack, new(ExerciseId.RollGlute, 60), new(ExerciseId.HipFlexor, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Release, new("Release with a tennis ball", "שחרור עם כדור טניס"), new("Feet, buttocks and upper back, standing beside a wall.", "כפות רגליים, ישבן וגב עליון, בעמידה ליד קיר."), 45, 10, 1,
            new(ExerciseId.BallFoot, 60), new(ExerciseId.BallGlute, 60), new(ExerciseId.BallUpperBack, 60), new(ExerciseId.AnkleRock, 60), ExerciseId.CatCow),
        Of(WorkoutGoal.Release, new("Full release", "שחרור מלא"), new("A roller and a tennis ball, for the whole body.", "גליל וכדור טניס, לכל הגוף."), 45, 15, 1,
            new(ExerciseId.BallFoot, 60), new(ExerciseId.BallUpperBack, 60), ExerciseId.RollCalf, ExerciseId.RollThighBack, ExerciseId.RollThighFront, new(ExerciseId.RollGlute, 60), ExerciseId.RollUpperBack, new(ExerciseId.HamstringStretch, 60), ExerciseId.ChildPose),
        Of(WorkoutGoal.Park, new("First time at the outdoor gym", "גינת כושר להתחלה"), new("A little of everything: a bar, parallel bars, a bench and legs.", "קצת מהכול: מתח, מקבילים, ספסל ורגליים."), 30, 30, 2,
            ExerciseId.Squat, new(ExerciseId.DeadHang, 15), ExerciseId.BenchPushUp, new(ExerciseId.LowBarRow, 20), ExerciseId.HeelRaiseBoth, new(ExerciseId.BarSupport, 15)),
        Of(WorkoutGoal.Park, new("Getting to know the bars", "להכיר את המוטות"), new("Hanging and holding, with the toes on the floor when it is hard.", "תלייה והחזקה, וכשקשה קצות האצבעות על הרצפה."), 20, 30, 3,
            new(ExerciseId.DeadHang, 15), ExerciseId.LowBarRow, new(ExerciseId.BarSupport, 15), new(ExerciseId.SingleLegStand, 40)),
        Of(WorkoutGoal.Park, new("Only a bench", "רק ספסל"), new("For a garden without bars: legs and push-ups.", "לגינה בלי מתח: רגליים ושכיבות סמיכה."), 30, 20, 2,
            new(ExerciseId.BenchStepUp, 60), ExerciseId.BenchPushUp, new(ExerciseId.SplitSquat, 60), ExerciseId.PushUp, ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Park, new("A stop in the middle of a run", "עצירה באמצע ריצה"), new("Five exercises, once each, and on with the run.", "חמישה תרגילים, פעם אחת כל אחד, וממשיכים לרוץ."), 30, 20, 1,
            new(ExerciseId.BenchStepUp, 60), new(ExerciseId.DeadHang, 20), ExerciseId.BenchPushUp, ExerciseId.LowBarRow, new(ExerciseId.SupportKneeRaise, 20)) with { Sports = [Sport.Run] },
        Of(WorkoutGoal.Park, new("On the way to the first pull-up", "בדרך למתח הראשון"), new("For those who can't do a pull-up yet.", "למי שעוד לא עושים מתח אחד."), 20, 45, 2,
            ExerciseId.DeadHang, ExerciseId.ScapularPull, ExerciseId.NegativePullUp, new(ExerciseId.LowBarRow, 30), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, new("On the way to dips", "בדרך למקבילים"), new("For those who can't do dips yet.", "למי שעוד לא עושים מקבילים."), 20, 45, 2,
            ExerciseId.BarSupport, ExerciseId.NegativeDip, new(ExerciseId.BenchPushUp, 30), ExerciseId.SupportKneeRaise, new(ExerciseId.PushUp, 30)),
        Of(WorkoutGoal.Park, new("Bars and legs", "מוטות ורגליים"), new("The arms rest while the legs work.", "הידיים נחות כשהרגליים עובדות."), 40, 30, 2,
            new(ExerciseId.NegativePullUp, 20), ExerciseId.Squat, new(ExerciseId.NegativeDip, 20), ExerciseId.ReverseLunge, new(ExerciseId.LowBarRow, 30), ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Park, new("Belly on the bars", "בטן על המוטות"), new("Knee raises, and a plank to finish.", "הרמות ברכיים, ופלאנק לסיום."), 20, 40, 2,
            ExerciseId.HangingKneeRaise, ExerciseId.BarSupport, ExerciseId.SupportKneeRaise, new(ExerciseId.ShoulderTap, 30), new(ExerciseId.Plank, 40)),
        Of(WorkoutGoal.Park, new("Short and strong on the bars", "מוטות קצר וחזק"), new("Once through, for those who already do pull-ups and dips.", "סיבוב אחד, למי שכבר עושים מתח ומקבילים."), 20, 45, 1,
            ExerciseId.ChinUp, ExerciseId.Dip, ExerciseId.PullUp, new(ExerciseId.PushUp, 40), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, new("Pull-ups and dips", "מתח ומקבילים"), new("Pulling and pushing in turn, with a long rest.", "משיכה ודחיפה בתורות, עם מנוחה ארוכה."), 20, 60, 2,
            ExerciseId.PullUp, ExerciseId.Dip, new(ExerciseId.LowBarRow, 40), new(ExerciseId.PushUp, 40), ExerciseId.HangingKneeRaise),
        Of(WorkoutGoal.Park, new("The whole outdoor gym", "גינת כושר מלאה"), new("Everything: a bar, parallel bars, a bench and legs.", "הכול: מתח, מקבילים, ספסל ורגליים."), 20, 45, 2,
            ExerciseId.ChinUp, new(ExerciseId.BenchStepUp, 60), ExerciseId.Dip, new(ExerciseId.SplitSquat, 60), ExerciseId.NegativePullUp, ExerciseId.SupportKneeRaise),
        Of(WorkoutGoal.Park, new("Pull-ups with a band", "מתח עם גומייה"), new("Whole pull-ups with the help of a band, and work for the other side.", "עליות מתח שלמות בעזרת גומייה, ועבודה לצד השני."), 20, 45, 2,
            ExerciseId.DeadHang, ExerciseId.BandPullUp, ExerciseId.NegativeDip, new(ExerciseId.LowBarRow, 30), ExerciseId.BarSupport),
        Of(WorkoutGoal.Park, new("Bars and straight legs", "מוטות ורגליים ישרות"), new("Pull-ups, dips and legs held straight. Long rests.", "מתח, מקבילים והחזקת רגליים ישרות. מנוחות ארוכות."), 20, 60, 2,
            ExerciseId.PullUp, new(ExerciseId.LSit, 15), ExerciseId.Dip, new(ExerciseId.SupportedPistol, 60), new(ExerciseId.LowBarRow, 30)),
        Of(WorkoutGoal.Whole, new("From head to toe", "מכף רגל ועד ראש"), new("Starts standing and ends on the floor, and then once more.", "מתחילים בעמידה, מסיימים על הרצפה, ועוד פעם."), 30, 10, 2,
            ExerciseId.Squat, ExerciseId.WallPushUp, ExerciseId.HeelRaiseBoth, ExerciseId.PronePull, ExerciseId.Bridge, ExerciseId.KneePlank),
        Of(WorkoutGoal.Whole, new("All of it standing", "הכול בעמידה"), new("No mat and no lying down.", "בלי מזרן ובלי לשכב."), 30, 10, 2,
            ExerciseId.MarchInPlace, ExerciseId.Squat, ExerciseId.WallPushUp, ExerciseId.HipHingeTwo, new(ExerciseId.SingleLegStand, 40), ExerciseId.HeelRaiseBoth),
        Of(WorkoutGoal.Whole, new("Push, pull and legs", "דחיפה, משיכה ורגליים"), new("The arms rest while the legs work.", "הידיים נחות כשהרגליים עובדות."), 40, 15, 2,
            ExerciseId.PushUp, ExerciseId.ReverseLunge, ExerciseId.PronePull, new(ExerciseId.SingleLegBridge, 60), ExerciseId.Plank),
        Of(WorkoutGoal.Whole, new("A little faster", "קצת יותר מהר"), new("Shorter rests, and a side plank to finish.", "מנוחות קצרות יותר, ופלאנק צד לסיום."), 40, 15, 2,
            ExerciseId.HighKnees, ExerciseId.Squat, ExerciseId.ShoulderTap, ExerciseId.MountainClimber, ExerciseId.BackExtension, new(ExerciseId.SidePlank, 60)),
        Of(WorkoutGoal.Whole, new("Strong all over", "חזק מכל הכיוונים"), new("Each leg works by itself, and hard push-ups.", "כל רגל עובדת לבד, ושכיבות סמיכה קשות."), 40, 15, 2,
            new(ExerciseId.SplitSquat, 60), ExerciseId.PikePushUp, new(ExerciseId.HipHinge, 60), ExerciseId.PushUp, ExerciseId.LegLower, new(ExerciseId.SidePlankDip, 60)),
        Of(WorkoutGoal.Whole, new("Three round challenge", "אתגר שלושה סיבובים"), new("Three rounds with little rest.", "שלושה סיבובים עם מעט מנוחה."), 40, 15, 3,
            ExerciseId.Hops, ExerciseId.PushUp, ExerciseId.ReverseLunge, ExerciseId.MountainClimber, new(ExerciseId.HollowHold, 20)),
        Of(WorkoutGoal.Whole, new("Whole body with a backpack", "כל הגוף עם תיק גב"), new("Legs without weight, and the upper body with a backpack.", "רגליים בלי משקל, ופלג הגוף העליון עם תיק גב."), 40, 25, 2,
            ExerciseId.BackpackPress, ExerciseId.ReverseLunge, ExerciseId.BackpackRow, ExerciseId.HipHingeTwo, ExerciseId.PlankUpDown),
        Of(WorkoutGoal.Whole, new("One leg, two arms", "רגל אחת, שתי ידיים"), new("One-leg squats beside a door frame, narrow push-ups and the belly.", "סקוואט על רגל אחת ליד משקוף, שכיבות סמיכה צרות ובטן."), 40, 20, 2,
            new(ExerciseId.SupportedPistol, 60), ExerciseId.NarrowPushUp, ExerciseId.LegLower, ExerciseId.ProneRaise, ExerciseId.PlankUpDown),
        Of(WorkoutGoal.Upper, new("Swimmers' basics", "בסיס לשחייה"), new("Two drills of swimming on land, and then the back and the middle.", "שני דרילים של שחייה ביבשה, ואז הגב והליבה."), 30, 10, 2,
            ExerciseId.CrawlArms, ExerciseId.ArrowOnToes, ExerciseId.PronePull, ExerciseId.BirdDog, ExerciseId.KneePlank) with { Sports = [Sport.Swim] },
        Of(WorkoutGoal.Upper, new("Shoulders for swimming", "כתפיים לשחייה"), new("With a long band: the back of the shoulders, and the shoulder blades.", "עם גומייה ארוכה: הכתף האחורית והשכמות."), 40, 15, 2,
            ExerciseId.BandTurnOut, ExerciseId.BandPullApart, ExerciseId.BladePushUp, ExerciseId.BellySwim, ExerciseId.BandRow) with { Sports = [Sport.Swim] },
        Of(WorkoutGoal.Upper, new("Swimmers' challenge", "אתגר שחיינים"), new("Push-ups, swimming on the belly and a long hold, without equipment.", "שכיבות סמיכה, שחייה על הבטן והחזקה ארוכה, בלי ציוד."), 45, 15, 2,
            ExerciseId.CrawlArms, ExerciseId.PushUp, ExerciseId.BellySwim, ExerciseId.HollowHold, ExerciseId.BladePushUp) with { Sports = [Sport.Swim] },
        Of(WorkoutGoal.WarmUp, new("Short warm-up", "חימום קצר"), new("A little of the whole body, before any workout.", "קצת מכל הגוף, לפני כל אימון."), 30, 10, 1,
            ExerciseId.MarchInPlace, ExerciseId.HeelRaiseBoth, ExerciseId.Squat, new(ExerciseId.LegSwing, 40), ExerciseId.WallPushUp, ExerciseId.HipHingeTwo, ExerciseId.JogInPlace),
        Of(WorkoutGoal.WarmUp, new("Warm-up for the arms", "חימום לידיים ולכתפיים"), new("Before push-ups, bars or dumbbells.", "לפני שכיבות סמיכה, מתח או משקולות."), 30, 10, 1,
            ExerciseId.JogInPlace, ExerciseId.WallSlide, ExerciseId.WallPushUp, new(ExerciseId.BackRotation, 60), ExerciseId.PronePull, ExerciseId.KneePushUp) with { Sports = [Sport.Swim] },
        Of(WorkoutGoal.WarmUp, new("Warm-up on the floor", "חימום על הרצפה"), new("Before a belly workout, on a mat.", "לפני אימון בטן, על מזרן."), 30, 10, 1,
            ExerciseId.CatCow, ExerciseId.BirdDog, ExerciseId.Bridge, ExerciseId.HeelTap, ExerciseId.KneeTuck, new(ExerciseId.KneeSidePlank, 40)),
    ];

    /// <summary>The proposed workout of a day: those that need no equipment, in turn. A goal without enough of that level gives the nearest ones, and one that always needs equipment gives a workout with it.</summary>
    /// <param name="day">The day by the person's own clock.</param>
    public static ReadyWorkout On(DateOnly day, WorkoutGoal goal, WorkoutLevel level)
    {
        var all = All.Where(w => w.Goal == goal && w.Needs.Count == 0).ToList();
        all = all.Count > 0 ? all : [.. All.Where(w => w.Goal == goal)];
        List<ReadyWorkout> fitting = [];
        for (var far = 0; fitting.Count < Math.Min(2, all.Count); far++) // two at least, so that tomorrow has another one
        {
            fitting = all.FindAll(w => Math.Abs(w.Level - level) <= far);
        }
        return fitting[day.DayNumber % fitting.Count];
    }

    /// <summary>An exercise with its own seconds of work or rest, or without them when only its name is written.</summary>
    private readonly record struct Step(ExerciseId Exercise, int? Work = null, int? Rest = null)
    {
        public static implicit operator Step(ExerciseId exercise) => new(exercise);
    }

    private static ReadyWorkout Of(WorkoutGoal goal, Text name, Text about, int work, int rest, int rounds, params Step[] steps)
    {
        var workout = new Workout(goal switch { WorkoutGoal.Belly => Workout.Core, WorkoutGoal.Release => Workout.Mobility, WorkoutGoal.WarmUp => Workout.WarmUp, WorkoutGoal.Beat => Workout.Beat, _ => Workout.Strength }, Amount.Seconds(work), rest, rounds,
            [.. steps.Select(s => new WorkoutStep(s.Exercise, s.Work is { } own ? Amount.Seconds(own) : null, s.Rest, Exercises.Get(s.Exercise).Revision))]);
        return new(goal, Difficulty.Of(workout), name, about, workout);
    }
}
