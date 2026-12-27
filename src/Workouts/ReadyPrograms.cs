namespace Workouts;

/// <summary>A ready program. Its workouts are ready workouts, so in each language it has a code of its own, with their names.</summary>
public sealed record ReadyProgram(WorkoutGoal Goal, WorkoutLevel Level, Text Name, Text About, TrainingProgram He, TrainingProgram En);

/// <summary>Programs of four weeks; three of them only with the equipment of an outdoor gym, and some with one thing at home. The choice, the order and how they grow are our judgement (DESIGN.md §4).</summary>
public static class ReadyPrograms
{
    public static IReadOnlyList<ReadyProgram> All { get; } =
    [
        Of(WorkoutGoal.Whole, WorkoutLevel.Easy, new("Four easy weeks", "ארבעה שבועות להתחלה"), new("The whole body, three times a week.", "כל הגוף, שלוש פעמים בשבוע."),
            "From head to toe", "All of it standing", "From head to toe"),
        Of(WorkoutGoal.Whole, WorkoutLevel.Medium, new("Four stronger weeks", "ארבעה שבועות חזקים"), new("The whole body twice a week and the belly once.", "כל הגוף פעמיים בשבוע, ובטן פעם אחת."),
            "Push, pull and legs", "Quick belly", "A little faster"),
        Of(WorkoutGoal.Belly, WorkoutLevel.Easy, new("Four weeks of belly", "ארבעה שבועות בטן"), new("Three short belly workouts a week.", "שלושה אימוני בטן קצרים בשבוע."),
            "First belly", "Core and back", "Easy mixed belly"),
        Of(WorkoutGoal.Belly, WorkoutLevel.Medium, new("Four steady weeks of belly", "ארבעה שבועות בטן, המשך"), new("Three belly workouts a week: the front, the sides and a quick one.", "שלושה אימוני בטן בשבוע: המרכז, הצדדים ואחד מהיר."),
            "Centre of the belly", "Sides of the belly", "Quick belly"),
        Of(WorkoutGoal.Run, WorkoutLevel.Medium, new("Strength beside running", "חיזוק לצד הריצה"), new("Legs, hips and core three times a week, one of them short.", "רגליים, אגן וליבה שלוש פעמים בשבוע, אחת מהן קצרה."),
            "Full strength", "Quick belly", "Quick strength"),
        Of(WorkoutGoal.Run, WorkoutLevel.Easy, new("A band for legs and hips", "גומייה לרגליים ולאגן"), new("Two workouts with a loop band, and one of core without equipment.", "שני אימונים עם גומיית לולאה, ואחד לליבה בלי ציוד."),
            "First band workout", "Core and back", "Belly and hips with a band"),
        Of(WorkoutGoal.Upper, WorkoutLevel.Easy, new("On the way to push-ups", "בדרך לשכיבות סמיכה"), new("Push-ups from the wall and the knees, back and core.", "שכיבות סמיכה מהקיר ומהברכיים, גב וליבה."),
            "First upper body", "Core and back", "On the way to push-ups"),
        Of(WorkoutGoal.Upper, WorkoutLevel.Medium, new("A long band for the upper body", "גומייה ארוכה לגוף עליון"), new("Two workouts with a long band, and one of push-ups and back.", "שני אימונים עם גומייה ארוכה, ואחד של שכיבות סמיכה וגב."),
            "Whole upper body with a band", "Push-ups and back", "Whole upper body with a band"),
        Of(WorkoutGoal.Whole, WorkoutLevel.Easy, new("Four weeks with a chair", "ארבעה שבועות עם כיסא"), new("An ordinary chair, three times a week: legs, belly and the whole body.", "כיסא רגיל, שלוש פעמים בשבוע: רגליים, בטן וכל הגוף."),
            "Strength with a chair", "Belly with a chair", "All of it standing"),
        Of(WorkoutGoal.Whole, WorkoutLevel.Medium, new("Four weeks with dumbbells", "ארבעה שבועות עם משקולות"), new("The whole body, belly and upper body, with dumbbells and a chair.", "כל הגוף, בטן וגוף עליון, עם משקולות וכיסא."),
            "Whole body with dumbbells", "Belly with a weight", "Dumbbells for the upper body"),
        Of(WorkoutGoal.Release, WorkoutLevel.Easy, new("Four weeks of flexibility", "ארבעה שבועות גמישות"), new("Three short stretching workouts a week.", "שלושה אימוני מתיחות קצרים בשבוע."),
            "Short mobility", "Shoulders and chest", "Range of movement, whole body"),
        Of(WorkoutGoal.Park, WorkoutLevel.Easy, new("Calisthenics 1: the bars", "קליסטניקס 1: להכיר את המתקנים"), new("The outdoor gym twice a week, and one workout at home.", "גינת כושר פעמיים בשבוע, ואימון אחד בבית."),
            "First time at the outdoor gym", "From head to toe", "Getting to know the bars"),
        Of(WorkoutGoal.Park, WorkoutLevel.Medium, new("Calisthenics 2: to pull-ups and dips", "קליסטניקס 2: בדרך למתח ולמקבילים"), new("The outdoor gym three times a week: slow ways down, pulls and legs.", "גינת כושר שלוש פעמים בשבוע: ירידות אטיות, משיכות ורגליים."),
            "On the way to the first pull-up", "Bars and legs", "On the way to dips"),
        Of(WorkoutGoal.Park, WorkoutLevel.Hard, new("Calisthenics 3: pull-ups and dips", "קליסטניקס 3: מתח ומקבילים"), new("For who already does a few pull-ups and dips: the outdoor gym three times a week.", "למי שכבר עושים כמה עליות מתח ומקבילים: גינת כושר שלוש פעמים בשבוע."),
            "Pull-ups and dips", "Short and strong on the bars", "The whole outdoor gym"),
        Of(WorkoutGoal.Whole, WorkoutLevel.Medium, new("Four weeks with a backpack", "ארבעה שבועות עם תיק גב"), new("The whole body twice a week and the upper body once, with a few books in a backpack.", "כל הגוף פעמיים בשבוע ופלג גוף עליון פעם אחת, עם כמה ספרים בתיק גב."),
            "Whole body with a backpack", "Only a backpack", "Whole body with a backpack"),
    ];

    private static ReadyProgram Of(WorkoutGoal goal, WorkoutLevel level, Text name, Text about, params string[] week)
    {
        var ready = week.Distinct().Select(n => ReadyWorkouts.All.Single(w => w.Name.En == n)).ToList();
        int[] order = [.. week.Select(n => ready.FindIndex(w => w.Name.En == n) + 1)];
        TrainingProgram In(Func<Text, string> language) => new(4, [.. ready.Select(w => w.Workout with { Name = language(w.Name) })], order, language(name), new More(3, 5));
        return new(goal, level, name, about, In(t => t.He), In(t => t.En));
    }
}
