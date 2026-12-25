namespace Workouts.PageBuilder;

/// <summary>The words of the page itself. {0}, {1}... are filled in by the page.</summary>
public static class PageTexts
{
    public static Text Of(MoveWord word) => word switch
    {
        MoveWord.Up => new("Up", "למעלה"),
        MoveWord.Hold => new("Hold", "מחזיקים"),
        MoveWord.DownSlowly => new("Down, slowly", "יורדים לאט"),
        MoveWord.Down => new("Down", "יורדים"),
        MoveWord.Jump => new("Low and light", "נמוך וקליל"),
        MoveWord.Open => new("Open", "פותחים"),
        MoveWord.Reach => new("Reach", "מושיטים"),
        MoveWord.Back => new("Back, slowly", "חוזרים לאט"),
        MoveWord.Forward => new("Forward", "קדימה"),
        MoveWord.Backward => new("Back", "אחורה"),
        MoveWord.Round => new("Round the back", "מעגלים את הגב"),
        MoveWord.Arch => new("Back, and arch a little", "חוזרים ומקעירים מעט"),
        _ => throw new ArgumentOutOfRangeException(nameof(word), word, null),
    };

    public static readonly IReadOnlyDictionary<string, Text> Texts = new Dictionary<string, Text>
    {
        ["title"] = new("Workouts", "אימונים"),
        ["today"] = new("Today's belly and core workout", "אימון הבטן של היום"),
        ["intro"] = new("Belly, sides and back, at home and without equipment.", "בטן, צדדים וגב, בבית ובלי ציוד."),
        ["level"] = new("Level", "רמה"),
        ["level1"] = new("Easy", "קל"),
        ["level2"] = new("Medium", "בינוני"),
        ["level3"] = new("Hard", "קשה"),
        ["rounds"] = new("Rounds", "סיבובים"),
        ["roundsOne"] = new("1 round, about {0} min", "סיבוב אחד, בערך {0} דק׳"),
        ["roundsMany"] = new("{0} rounds, about {1} min", "{0} סיבובים, בערך {1} דק׳"),
        ["each"] = new("{0} seconds of work, {1} seconds of rest", "{0} שניות עבודה, {1} שניות מנוחה"),
        ["start"] = new("Start", "להתחיל"),
        ["other"] = new("Another workout", "אימון אחר"),
        ["sound"] = new("A beep marks each change. No sound? Check the volume and the silent mode.", "צפצוף מסמן כל מעבר. לא שומעים? לבדוק את עוצמת הקול ואת המצב השקט."),
        ["exercises"] = new("The exercises", "התרגילים"),
        ["difficulty"] = new("Difficulty {0} of 3", "רמת קושי {0} מתוך 3"),
        ["levels"] = new("★ easy, ★★ medium, ★★★ hard. The levels and the times are our own judgement.", "★ קל, ★★ בינוני, ★★★ קשה. הרמות והזמנים הם הערכה שלנו."),
        ["notRecommended"] = new("Not recommended any more:", "כבר לא מומלץ:"),
        ["instead"] = new("Better instead: {0}", "עדיף במקומו: {0}"),
        ["how"] = new("How to do it", "איך עושים"),
        ["easier"] = new("Easier:", "קל יותר:"),
        ["harder"] = new("Harder:", "קשה יותר:"),
        ["safety"] = new(
            "For healthy adults. Stop at a sharp pain, chest pain, dizziness or unusual breathlessness. If you are pregnant, injured, after recent surgery or have a medical condition, ask a professional first.",
            "למבוגרים בריאים. עוצרים בכאב חד, בכאב בחזה, בסחרחורת או בקוצר נשימה חריג. בהיריון, עם פציעה, אחרי ניתוח או עם בעיה רפואית, מתייעצים קודם עם איש מקצוע."),
        ["responsibility"] = new(
            "This page shows what the exercise library can do. The content was collected from studies and other information available online, with the help of AI tools, and has not been checked by doctors, physiotherapists or fitness trainers. It is not medical or professional advice, and you use it at your own responsibility.",
            "הדף הזה מדגים מה ספריית התרגילים יודעת לעשות. התוכן נאסף ממחקרים וממידע אחר שזמין ברשת, בעזרת כלי בינה מלאכותית, ולא נבדק על ידי רופאים, פיזיותרפיסטים או מאמני כושר. הוא לא ייעוץ רפואי או מקצועי, והשימוש בו הוא באחריותכם בלבד."),
        ["sent"] = new("A workout from a link", "אימון מקישור"),
        ["toToday"] = new("To today's workout", "לאימון של היום"),
        ["stepTime"] = new("{0} sec", "{0} שנ׳"),
        ["stepRepetitions"] = new("{0} repetitions", "{0} חזרות"),
        ["stepRest"] = new("rest {0} sec", "מנוחה {0} שנ׳"),
        ["repetitions"] = new("This workout counts repetitions, and the clock here works only by time for now. You can still do it from the list.", "באימון הזה סופרים חזרות, והשעון כאן עובד בינתיים רק לפי זמן. אפשר לעשות אותו לפי הרשימה."),
        ["bad"] = new("This link is broken or was cut off. Ask for it again, and copy all of it.", "הקישור שבור או נחתך. כדאי לבקש אותו שוב ולהעתיק את כולו."),
        ["newer"] = new("This link is from a newer version of the page. Refresh the page and try again.", "הקישור הוא מגרסה חדשה יותר של הדף. צריך לרענן את הדף ולנסות שוב."),
        ["unknown"] = new("Exercise number {0} in this workout isn't here. Refresh the page and try again.", "תרגיל מספר {0} באימון הזה לא נמצא כאן. צריך לרענן את הדף ולנסות שוב."),
        ["place"] = new("Round {0} of {1} · exercise {2} of {3}", "סיבוב {0} מתוך {1} · תרגיל {2} מתוך {3}"),
        ["ready"] = new("Get ready", "להתכונן"),
        ["work"] = new("Work", "עובדים"),
        ["rest"] = new("Rest", "מנוחה"),
        ["side1"] = new("First side", "צד ראשון"),
        ["side2"] = new("Change sides", "להחליף צד"),
        ["paused"] = new("Paused", "בהפסקה"),
        ["next"] = new("Next: {0}", "הבא: {0}"),
        ["pause"] = new("Pause", "הפסקה"),
        ["goOn"] = new("Go on", "להמשיך"),
        ["skip"] = new("Skip", "לדלג"),
        ["stop"] = new("End the workout", "לסיים את האימון"),
        ["announce"] = new("{0}: {1}, {2} seconds", "{0}: {1}, {2} שניות"),
        ["finished"] = new("Well done, the workout is over.", "כל הכבוד, האימון נגמר."),
        ["ended"] = new("The workout has ended.", "האימון הסתיים."),
        ["leave"] = new("A workout is running. End it and open the link?", "אימון פועל עכשיו. לסיים אותו ולפתוח את הקישור?"),
    };
}
