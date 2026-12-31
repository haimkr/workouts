namespace Workouts.PageBuilder;

/// <summary>Something the site can already do and many don't notice. The bell tells what is new, and this what there is.</summary>
/// <param name="Page">The page that has it: "" is today, and "standing" the ready workouts with that filter on.</param>
/// <param name="Spot">What is marked there for a moment, as a selector of CSS. On the page of today, a tip whose spot isn't there isn't shown.</param>
/// <param name="Exercise">An exercise to open alone, in place of a page.</param>
public sealed record Tip(Text About, string Page = "", string? Spot = null, ExerciseId? Exercise = null);

public static class Tips
{
    public static IReadOnlyList<Tip> All { get; } =
    [
        new(new("You can choose the music of a workout, and hear each song before.", "אפשר לבחור את המוזיקה של האימון, ולשמוע כל שיר לפני."), Spot: ".songs"),
        new(new("You can get a workout made for you, by a few short questions.", "אפשר לקבל אימון שנבנה בשבילכם, לפי כמה שאלות קצרות."), "build"),
        new(new("You can build a workout of your own: the exercises, the times and the rests.", "אפשר לבנות אימון משלכם: התרגילים, הזמנים והמנוחות."), "new"),
        new(new("With a voice you don't have to look at the screen: it explains, counts and plays music.", "עם ליווי קולי לא צריך להסתכל על המסך: הוא מסביר, סופר ומנגן."), Spot: ".actions"),
        new(new("You can add a short warm-up before a workout, with jumps or without.", "אפשר להוסיף חימום קצר לפני האימון, עם קפיצות או בלי."), Spot: ".warm-choice"),
        new(new("You can send a workout to a friend. The whole workout is in the link.", "אפשר לשלוח אימון לחבר או לחברה. כל האימון נמצא בקישור."), Spot: ".hero .send"),
        new(new("No mat? There are workouts that are done only standing.", "אין מזרן? יש אימונים שכולם בעמידה."), "standing", ".standing"),
        new(new("You can turn the figure with a finger to see the exercise from every side, and choose a man or a woman behind the gear.", "אפשר לסובב את הדמות באצבע ולראות את התרגיל מכל צד, ולבחור גבר או אישה בגלגל השיניים."), Spot: ".stages .to-look", Exercise: ExerciseId.Squat),
        new(new("You can tap a muscle on a drawing of the body, and see the exercises for it.", "אפשר ללחוץ על שריר בציור של הגוף, ולראות תרגילים בשבילו."), "exercises", ".to-body"),
        new(new("You can keep a workout as a PDF, to print or to send.", "אפשר לשמור אימון כקובץ PDF, להדפיס או לשלוח."), Spot: ".to-paper"),
        new(new("You can practise one exercise alone, with a clock and an explanation.", "אפשר לתרגל תרגיל אחד לבד, עם שעון והסבר."), "exercises", ".pick .alone"),
    ];
}
