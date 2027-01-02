namespace Workouts.PageBuilder;

/// <summary>
/// One piece of news behind the bell. Also the only way to answer a request, because the form asks for no name and no address.
/// </summary>
/// <param name="Id">Goes up by one and never changes: the browser keeps the last one that was seen.</param>
/// <param name="Workout">The English name of a ready workout to open.</param>
/// <param name="Page">A page of the site to open; "standing" is the ready workouts with that filter on, "challenge" the push-up challenge, and "guide" the live guides.</param>
/// <param name="Exercise">An exercise to open alone, by its number.</param>
public sealed record NewsItem(int Id, DateOnly Day, Text Title, Text About, string? Workout = null, string? Page = null, ExerciseId? Exercise = null);

public static class News
{
    /// <summary>The newest first.</summary>
    public static IReadOnlyList<NewsItem> All { get; } =
    [
        new(6, new(2027, 1, 2), new("New: live guides", "חדש: הדרכות חיות"),
            new("The site shows by itself, with a voice, how it is done. There are two for now: building your workout, and the push-up challenge. Their voice and its text are in English, and more will come later. They are always in the help too, behind the question mark.", "האתר מראה בעצמו, עם קול, איך עושים את זה. כרגע יש שתיים: איך בונים אימון, ואתגר שכיבות סמיכה. הקול והכיתוב שלו באנגלית, ועוד הדרכות יבואו בהמשך. הן נמצאות תמיד גם בעזרה, מאחורי סימן השאלה."),
            Page: "guide"),
        new(5, new(2026, 12, 31), new("Every exercise is now in three dimensions", "כל התרגילים עכשיו בתלת־\u2060ממד"),
            new("All 165 of them, the last 68 from today: with a jump rope, on a pull-up bar and on parallel bars, on a roller, with a small ball, with a backpack, and all the stretches. Turn the figure with a finger to see each one from every side.", "כל ה־165, ו־68 האחרונים מהיום: בחבל קפיצה, על מתח ועל מקבילים, על גליל, עם כדור קטן, עם תרמיל, וכל המתיחות. מסובבים את הדמות באצבע ורואים כל תרגיל מכל צד."),
            Exercise: ExerciseId.PullUp),
        new(4, new(2026, 12, 30), new("New: a push-up challenge and a plank challenge", "חדש: אתגר שכיבות סמיכה ואתגר פלאנק"),
            new("How many do you do at once? A short test, three workouts a week that fit the result, and a new test every two weeks. Repetitions are counted, the back gets work with a band or without one, and at the end there is a next challenge. All their exercises are in three dimensions, and seven of them are new there.", "כמה אתם עושים ברצף? מבחן קצר, שלושה אימונים בשבוע לפי התוצאה, ומבחן חדש כל שבועיים. סופרים חזרות, הגב עובד עם גומייה או בלעדיה, ובסוף מחכה האתגר הבא. כל התרגילים שלהם בתלת־\u2060ממד, ושבעה מהם חדשים שם."),
            Page: "challenge"),
        new(3, new(2026, 12, 30), new("You asked: belly and aerobic without a mat", "ביקשתם: בטן ואירובי בלי מזרן"),
            new("There is a new workout, all of it standing: the knee crosses to the elbow, and quick steps between. Every workout that is done without lying down now has the tag \"All standing\", and a button in the list shows only those.", "יש אימון חדש, כולו בעמידה: ברך למרפק הנגדי, ותנועה מהירה ביניהן. לכל אימון בלי שכיבה יש עכשיו תגית \"הכול בעמידה\", וכפתור ברשימה מראה רק אותם."),
            Workout: "Belly and aerobic, standing", Page: "standing"),
        new(2, new(2026, 12, 30), new("Some exercises are now in three dimensions", "חלק מהתרגילים עכשיו בתלת־\u2060ממד"),
            new("Forty-two for now, and with them all the workouts for skaters, the new standing workout, seventeen exercises for the belly and four new ones on a spin board. In the lists their small pictures move too. Turn the figure with a finger, bring it nearer with two, or open it on the whole screen.", "בינתיים ארבעים ושניים, ובהם כל האימונים למחליקים, האימון החדש בעמידה, שבעה עשר תרגילי בטן וארבעה חדשים על לוח סיבובים. גם התמונות הקטנות שלהם ברשימות זזות. מסובבים את הדמות באצבע, מקרבים בשתיים, או פותחים במסך מלא."),
            Exercise: ExerciseId.Squat),
        new(1, new(2026, 12, 30), new("A man or a woman: choose who shows it", "גבר או אישה: בוחרים מי מדגים"),
            new("The exercises in three dimensions have a woman too. The choice is behind the gear in the corner of the picture, and holds for all of them.", "בתרגילים בתלת־\u2060ממד יש גם דמות של אישה. הבחירה נמצאת בגלגל השיניים שבפינת התמונה, וחלה על כולם."),
            Exercise: ExerciseId.ReverseLunge),
    ];
}
