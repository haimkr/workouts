namespace Workouts;

/// <summary>
/// The texts of the exercises, for a healthy adult. The levels and the amounts are our own judgement. "Why" says only what
/// works in the exercise, and "Who" only for whom it is a fitting step and what it needs: a claim about health or performance needs a source.
/// </summary>
public static class Exercises
{
    public static readonly IReadOnlyList<Exercise> All =
    [
        new(ExerciseId.HeelRaise, ExerciseGroup.Calf, 3, SideRule.Halfway)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Step], Easier = ExerciseId.HeelRaiseBoth, Harder = ExerciseId.Hops,
            Name = new("Heel raise on one leg", "עליית עקב על רגל אחת"),
            Why = new("Works the calf.", "מחזק את השוק."),
            Who = new("Those who walk, run or stand a lot and want stronger calves, and already rise on both legs with ease. Needs a step and a wall.", "למי שהולכים, רצים או עומדים הרבה ורוצים שוקיים חזקים, וכבר עולים בקלות על שתי הרגליים. צריך מדרגה וקיר."),
            How =
            [
                new("Stand on the edge of a step on the front half of one foot, a hand on the wall for balance only.", "לעמוד על שפת מדרגה עם החצי הקדמי של כף רגל אחת, ויד על הקיר רק לאיזון."),
                new("Rise slowly onto the toes, as high as you can, with the knee straight.", "לעלות לאט על קצות האצבעות, הכי גבוה שאפשר, בברך ישרה."),
                new("Stop for a second at the top.", "לעצור שנייה למעלה."),
                new("Go down in 3 seconds, until the heel is a little lower than the step.", "לרדת ב-3 שניות, עד שהעקב מעט מתחת לגובה המדרגה."),
            ],
            Watch = new("Weight on the big toe. Stop when the height drops or the knee starts to bend.", "המשקל על הבוהן הגדולה. עוצרים כשהגובה יורד או כשהברך מתחילה להתכופף."),
            MakeEasier = new("On both legs, or on the floor instead of a step.", "על שתי הרגליים, או על הרצפה במקום על מדרגה."),
            MakeHarder = new("With a backpack, adding weight slowly.", "עם תיק גב, ולהוסיף משקל לאט."),
        },
        new(ExerciseId.HeelRaiseBent, ExerciseGroup.Calf, 3, SideRule.Halfway)
        {
            Sets = 3, Amount = 12, Needs = [Equipment.Step], Easier = ExerciseId.HeelRaiseBoth,
            Name = new("Heel raise with a bent knee", "עליית עקב בברך כפופה"),
            Why = new("Works the calf. With a bent knee its upper muscle helps a little less, and more is left to the deep one (soleus).", "מחזק את השוק. בברך כפופה השריר העליון שלו עוזר קצת פחות, ויותר נשאר לשריר העמוק (הסוליה)."),
            Who = new("Those who already do the heel raise with a straight knee and want to add to it. Needs a step and a wall.", "למי שכבר עושים עליית עקב בברך ישרה ורוצים להוסיף עליה. צריך מדרגה וקיר."),
            How =
            [
                new("Stand on the edge of a step on the front half of one foot, the knee a little bent, a hand on the wall for balance.", "לעמוד על שפת מדרגה עם החצי הקדמי של כף רגל אחת, הברך כפופה מעט, ויד על הקיר לאיזון."),
                new("Rise slowly and stop for a second.", "לעלות לאט ולעצור שנייה."),
                new("Go down in 3 seconds without straightening the knee.", "לרדת ב-3 שניות בלי ליישר את הברך."),
            ],
            Watch = new("The knee keeps the same angle. If it straightens on the way up, bend it a little less.", "הברך נשארת באותה זווית. אם היא מתיישרת בעלייה, מכופפים קצת פחות."),
            MakeEasier = new("On both legs, on the floor.", "על שתי הרגליים, על הרצפה."),
            MakeHarder = new("With a backpack, or going down for 5 seconds.", "עם תיק גב, או ירידה של 5 שניות."),
        },
        new(ExerciseId.HeelHold, ExerciseGroup.Calf, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true, Easier = ExerciseId.HeelRaiseBoth, Harder = ExerciseId.HeelRaise,
            Name = new("Holding on the toes", "החזקה על קצות האצבעות"),
            Why = new("Works the calf without moving.", "מחזק את השוק בלי תנועה."),
            Who = new("Those who start with the calves, or prefer to work without moving. Needs only a wall.", "למי שמתחילים לחזק את השוקיים, או מעדיפים לעבוד בלי תנועה. צריך רק קיר."),
            How =
            [
                new("On one leg, on a step or on the floor, rise onto the toes with a hand on the wall.", "על רגל אחת, על מדרגה או על הרצפה, לעלות על קצות האצבעות עם יד על הקיר."),
                new("Stay at the top, as still as you can, and breathe.", "להישאר למעלה, הכי יציב שאפשר, ולנשום."),
                new("Go down slowly at the end.", "בסוף לרדת לאט."),
            ],
            Watch = new("If the heel sinks, stop and rest.", "אם העקב שוקע, עוצרים ונחים."),
            MakeEasier = new("On both legs.", "על שתי הרגליים."),
            MakeHarder = new("Without the wall, or with a backpack.", "בלי להיעזר בקיר, או עם תיק גב."),
        },
        new(ExerciseId.Hops, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, Easier = ExerciseId.HeelRaise, Harder = ExerciseId.JumpRope,
            Name = new("Small hops in place", "קפיצות קטנות במקום"),
            Why = new("Works the calves in quick, light landings.", "מפעיל את השוקיים בנחיתות מהירות וקלות."),
            Who = new("Those who want to get used to jumping, and rise on one leg with ease and without pain. It is noisy for neighbours below.", "למי שרוצים להתרגל לקפיצות, וכבר עולים על רגל אחת בקלות ובלי כאב. השכנים מלמטה עלולים לשמוע."),
            How =
            [
                new("Stand on both feet, knees soft.", "לעמוד על שתי הרגליים, ברכיים רכות."),
                new("Hop low and fast, from the ankles.", "לקפוץ נמוך ומהר, מהקרסוליים."),
                new("Land quietly on the front of the foot.", "לנחות בשקט על החלק הקדמי של כף הרגל."),
            ],
            Watch = new("Only when rising on each leg is easy and without pain.", "רק כשעליית עקב על כל רגל קלה ובלי כאב."),
            MakeEasier = new("Quick heel raises on both legs, without leaving the floor.", "עליות עקב מהירות על שתי הרגליים, בלי לעזוב את הרצפה."),
            MakeHarder = new("Small hops on one leg.", "קפיצות קטנות על רגל אחת."),
        },
        new(ExerciseId.JumpRope, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, Needs = [Equipment.Rope], Easier = ExerciseId.RopeBeside, Harder = ExerciseId.RopeRun,
            Name = new("Jump rope", "קפיצה בחבל"),
            Why = new("Works the calves and feet, and takes rhythm and coordination.", "מפעיל את השוקיים וכפות הרגליים, ודורש קצב וקואורדינציה."),
            Who = new("Those who already hop with ease and want rhythm and more effort. Needs a rope and room above the head.", "למי שכבר קופצים בקלות ורוצים קצב ומאמץ גדול יותר. צריך חבל ומקום מעל הראש."),
            How =
            [
                new("Stand tall with a jump rope, elbows close to the body, the handles at hip height.", "לעמוד זקוף עם חבל קפיצה, המרפקים קרובים לגוף והידיות בגובה הירך."),
                new("Turn the rope from the wrists, not from the shoulders.", "לסובב את החבל מפרק כף היד, לא מהכתפיים."),
                new("Jump low, only as much as the rope needs, and land quietly on the front of the foot. The heels don't come down, and the rope doesn't touch the legs.", "לקפוץ נמוך, רק כמה שהחבל צריך, ולנחות בשקט על החלק הקדמי של כף הרגל. העקבים לא יורדים, והחבל לא נוגע ברגליים."),
            ],
            Watch = new("For when a heel raise on one leg is easy and free of pain. Start short and make it longer slowly.", "מתאים כשעליית עקב על רגל אחת קלה ובלי כאב. מתחילים בזמן קצר ומאריכים לאט."),
            MakeEasier = new("The same movement without a rope.", "אותה תנועה בלי חבל."),
            MakeHarder = new("Change from leg to leg.", "לעבור מרגל לרגל."),
        },
        new(ExerciseId.Squat, ExerciseGroup.Legs, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.SplitSquat,
            Name = new("Squat", "סקוואט"),
            Why = new("Works the thighs and buttocks together.", "מחזק יחד את הירכיים והישבן."),
            Who = new("Almost everyone who wants stronger legs: it is the movement of sitting down and getting up.", "כמעט לכל מי שרוצים רגליים חזקות: זו התנועה של לשבת ולקום."),
            How =
            [
                new("Feet at shoulder width, toes a little outward.", "כפות הרגליים ברוחב הכתפיים, האצבעות מעט החוצה."),
                new("Sit back and down as if there is a chair behind you.", "להתיישב אחורה ולמטה, כאילו יש כיסא מאחור."),
                new("Stand up by pushing the whole foot into the floor.", "לקום בדחיפה של כל כף הרגל לרצפה."),
            ],
            Watch = new("The knees go in the direction of the toes, and the heels stay down.", "הברכיים בכיוון האצבעות, והעקבים נשארים על הרצפה."),
            MakeEasier = new("Sit down on a chair and stand up from it.", "להתיישב על כיסא ולקום ממנו."),
            MakeHarder = new("Hold a weight close to the chest.", "להחזיק משקל קרוב לחזה."),
        },
        new(ExerciseId.SplitSquat, ExerciseGroup.Legs, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.Squat,
            Name = new("Split squat", "סקוואט מפוצל"),
            Why = new("Works the thigh and buttock of each leg almost alone.", "מחזק את הירך והישבן של כל רגל כמעט לבד."),
            Who = new("Those who squat with ease and want each leg to work by itself.", "למי שעושים סקוואט בקלות ורוצים שכל רגל תעבוד לבד."),
            How =
            [
                new("A long step forward; the back heel is up.", "צעד גדול קדימה, העקב האחורי מורם."),
                new("Go straight down until the back knee almost touches the floor.", "לרדת ישר למטה, עד שהברך האחורית כמעט נוגעת ברצפה."),
                new("Push up with the front leg.", "לעלות בדחיפה של הרגל הקדמית."),
            ],
            Watch = new("Most of the weight is on the front leg. The body stays upright.", "רוב המשקל על הרגל הקדמית, והגוף נשאר זקוף."),
            MakeEasier = new("A hand on a wall, and only half way down.", "להיעזר ביד על קיר, ולרדת רק חצי דרך."),
            MakeHarder = new("Weights in the hands, or the back foot on a low bench.", "משקל בידיים, או כף הרגל האחורית על ספסל נמוך."),
        },
        new(ExerciseId.HipHinge, ExerciseGroup.Legs, 4, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.HipHingeTwo,
            Name = new("Hip hinge on one leg", "כפיפה מהירך על רגל אחת"),
            Why = new("Works the buttock and the back of the thigh, and balance on one leg.", "מחזק את הישבן ואת הירך האחורית, ומתרגל שיווי משקל על רגל אחת."),
            Who = new("Those who already have good balance and want harder work for the back of the leg.", "למי שכבר יש שיווי משקל טוב ורוצים עבודה קשה יותר לחלק האחורי של הרגל."),
            How =
            [
                new("Stand on one leg, its knee a little bent.", "לעמוד על רגל אחת, הברך כפופה מעט."),
                new("Lean forward from the hip while the other leg goes back, in one line with the back.", "להטות את הגוף קדימה מהירך, והרגל השנייה עולה אחורה בקו אחד עם הגב."),
                new("Come back up by squeezing the buttock.", "לחזור למעלה בכיווץ הישבן."),
            ],
            Watch = new("The back stays straight. A hand on the wall is fine at first.", "הגב נשאר ישר. בהתחלה אפשר להיעזר ביד על הקיר."),
            MakeEasier = new("On both legs, or with the toes of the other foot on the floor.", "על שתי הרגליים, או רק אצבעות של הרגל השנייה על הרצפה."),
            MakeHarder = new("A weight in the hand opposite the standing leg.", "משקל ביד הנגדית לרגל העומדת."),
        },
        new(ExerciseId.Bridge, ExerciseGroup.Pelvis, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.SingleLegBridge,
            Name = new("Bridge", "גשר"),
            Why = new("Works the buttocks and the back of the body, lying down.", "מחזק את הישבן ואת החלק האחורי של הגוף, בשכיבה."),
            Who = new("Those who are starting, or who sit a lot and want to work the buttocks without standing.", "למי שמתחילים, או יושבים הרבה ורוצים להפעיל את הישבן בלי לעמוד."),
            How =
            [
                new("Lie on your back, knees bent, feet on the floor.", "לשכב על הגב, ברכיים כפופות וכפות הרגליים על הרצפה."),
                new("Squeeze the buttocks and lift the pelvis until shoulders, pelvis and knees are in one line.", "לכווץ את הישבן ולהרים את האגן, עד שהכתפיים, האגן והברכיים בקו אחד."),
                new("Stop for a second and go down slowly.", "לעצור שנייה ולרדת לאט."),
            ],
            Watch = new("The lift comes from the buttocks, not from the lower back.", "ההרמה באה מהישבן ולא מהגב התחתון."),
            MakeEasier = new("Lift only half way.", "להרים רק חצי דרך."),
            MakeHarder = new("On one leg, with the other straight in the air.", "על רגל אחת, כשהשנייה ישרה באוויר."),
        },
        new(ExerciseId.SideLegRaise, ExerciseGroup.Pelvis, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 12, Easier = ExerciseId.Clamshell, Harder = ExerciseId.PelvicDrop,
            Name = new("Side leg raise", "הרמת רגל בצד"),
            Why = new("Works the side of the buttock.", "מחזק את צד הישבן."),
            Who = new("Those who want to work the side of the hip, which most everyday movement forward uses less.", "למי שרוצים לחזק את צד האגן, שעובד פחות ברוב התנועות קדימה של היומיום."),
            How =
            [
                new("Lie on your side in a straight line, the bottom leg may bend.", "לשכב על הצד בקו ישר. את הרגל התחתונה אפשר לכופף."),
                new("Lift the top leg, straight, toes pointing forward.", "להרים את הרגל העליונה כשהיא ישרה והאצבעות פונות קדימה."),
                new("Stop for a second and go down slowly.", "לעצור שנייה ולרדת לאט."),
            ],
            Watch = new("Don't roll backwards. A small lift done well is better than a high one.", "לא להתגלגל אחורה. הרמה קטנה ומדויקת עדיפה על הרמה גבוהה."),
            MakeEasier = new("A smaller lift, or fewer repetitions.", "הרמה קטנה יותר, או פחות חזרות."),
            MakeHarder = new("A resistance band above the knees.", "גומיית התנגדות מעל הברכיים."),
        },
        new(ExerciseId.Clamshell, ExerciseGroup.Pelvis, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 12, Harder = ExerciseId.SideLegRaise,
            Name = new("Clamshell", "צדפה"),
            Why = new("Works the muscles in the buttock that turn the thigh outwards.", "מחזק את שרירי הישבן שמסובבים את הירך החוצה."),
            Who = new("Those who start with the side of the buttock, before the side leg raise.", "למי שמתחילים לחזק את צד הישבן, לפני הרמת רגל בצד."),
            How =
            [
                new("Lie on your side, knees bent, feet together.", "לשכב על הצד, ברכיים כפופות וכפות הרגליים צמודות."),
                new("Open the top knee without parting the feet.", "לפתוח את הברך העליונה בלי להפריד בין כפות הרגליים."),
                new("Stop for a second and close slowly.", "לעצור שנייה ולסגור לאט."),
            ],
            Watch = new("The pelvis doesn't move. You should feel it at the side of the buttock.", "האגן לא זז. מרגישים את זה בצד הישבן."),
            MakeEasier = new("Open less.", "פתיחה קטנה יותר."),
            MakeHarder = new("A resistance band above the knees.", "גומיית התנגדות מעל הברכיים."),
        },
        new(ExerciseId.PelvicDrop, ExerciseGroup.Pelvis, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Step], Easier = ExerciseId.SideLegRaise,
            Name = new("Pelvic drop on a step", "הורדת אגן על מדרגה"),
            Why = new("Works the side of the buttock of the standing leg.", "מחזק את צד הישבן של הרגל העומדת."),
            Who = new("Those who stand steadily on one leg and find the side leg raise easy. Needs a step and a wall.", "למי שעומדים יציב על רגל אחת, והרמת רגל בצד כבר קלה להם. צריך מדרגה וקיר."),
            How =
            [
                new("Stand sideways on a step on one straight leg, near a wall to hold; the other leg hangs in the air.", "לעמוד בצד מדרגה על רגל אחת ישרה, ליד קיר שאפשר להיעזר בו, והרגל השנייה באוויר."),
                new("Let the free side of the pelvis go down slowly.", "לתת לצד החופשי של האגן לרדת לאט."),
                new("Lift it back until the pelvis is level, or a little above.", "להרים אותו חזרה, עד שהאגן ישר או מעט מעל."),
            ],
            Watch = new("The knee of the standing leg stays straight, and only the pelvis moves.", "הברך של הרגל העומדת נשארת ישרה, ורק האגן זז."),
            MakeEasier = new("A hand on the wall, and a small movement.", "עם יד על הקיר, ותנועה קטנה."),
            MakeHarder = new("Without the wall, or a weight in the hand of the free side.", "בלי להיעזר בקיר, או משקל ביד של הצד החופשי."),
        },
        new(ExerciseId.Plank, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 30, IsTime = true, IsHeld = true, Easier = ExerciseId.KneePlank, Harder = ExerciseId.SidePlank,
            Name = new("Plank", "פלאנק"),
            Why = new("The belly holds the body straight.", "הבטן מחזיקה את הגוף ישר."),
            Who = new("Those who hold a plank on the knees with ease and want the full one.", "למי שמחזיקים בקלות פלאנק על הברכיים ורוצים את המלא."),
            How =
            [
                new("Forearms on the floor, elbows under the shoulders.", "אמות על הרצפה, מרפקים מתחת לכתפיים."),
                new("Lift the knees until the body is one line from head to heels.", "להרים את הברכיים, עד שהגוף בקו אחד מהראש עד העקבים."),
                new("Hold and keep breathing.", "להחזיק ולהמשיך לנשום."),
            ],
            Watch = new("Stop when the lower back sinks. On the knees is a good start.", "עוצרים כשהגב התחתון שוקע. אפשר להתחיל על הברכיים."),
            MakeEasier = new("On the knees, or against a wall.", "על הברכיים, או מול קיר."),
            MakeHarder = new("Lift one leg for a few seconds, and change.", "להרים רגל אחת לכמה שניות, ולהחליף."),
        },
        new(ExerciseId.SidePlank, ExerciseGroup.Core, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 20, IsTime = true, IsHeld = true, Easier = ExerciseId.KneeSidePlank, Harder = ExerciseId.SidePlankDip,
            Name = new("Side plank", "פלאנק צד"),
            Why = new("Works the sides of the belly and the side of the buttock.", "מחזק את צדי הבטן ואת צד הישבן."),
            Who = new("Those who hold a side plank on the knees with ease. It loads the shoulder too.", "למי שמחזיקים בקלות פלאנק צד על הברכיים. הוא מעמיס גם על הכתף."),
            How =
            [
                new("Lie on your side, the elbow under the shoulder.", "לשכב על הצד, המרפק מתחת לכתף."),
                new("Lift the pelvis until the body is one line.", "להרים את האגן, עד שהגוף בקו אחד."),
                new("Hold and keep breathing.", "להחזיק ולהמשיך לנשום."),
            ],
            Watch = new("The pelvis doesn't sink or turn.", "האגן לא שוקע ולא מסתובב."),
            MakeEasier = new("With bent knees, the lower knee on the floor.", "בברכיים כפופות, הברך התחתונה על הרצפה."),
            MakeHarder = new("Lift the upper leg.", "להרים את הרגל העליונה."),
        },
        new(ExerciseId.BirdDog, ExerciseGroup.Core, 1, SideRule.Alternate)
        {
            Sets = 2, Amount = 8, Harder = ExerciseId.Plank,
            Name = new("Opposite arm and leg", "יד ורגל באלכסון"),
            Why = new("The back stays steady while the opposite arm and leg move.", "הגב נשאר יציב בזמן שיד ורגל נגדיות זזות."),
            Who = new("Those who are starting, and anyone who wants to practise balance and a steady back.", "למי שמתחילים, ולכל מי שרוצים לתרגל שיווי משקל וגב יציב."),
            How =
            [
                new("On hands and knees, the back flat.", "על ידיים וברכיים, הגב ישר."),
                new("Reach one arm forward and the opposite leg back.", "לשלוח יד אחת קדימה ואת הרגל הנגדית אחורה."),
                new("Hold for a moment, come back slowly and change sides.", "להחזיק רגע, לחזור לאט ולהחליף צד."),
            ],
            Watch = new("Move as if there is a glass of water on your back.", "לזוז כאילו יש כוס מים על הגב."),
            MakeEasier = new("Only a leg, or only an arm.", "רק רגל, או רק יד."),
            MakeHarder = new("Hold for 5 seconds, or bring elbow to knee between repetitions.", "להחזיק 5 שניות, או לקרב מרפק לברך בין החזרות."),
        },
        new(ExerciseId.AnkleRock, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 10,
            Name = new("Knee to wall", "ברך לקיר"),
            Why = new("Moves the ankle through its range.", "מניע את הקרסול לכל הטווח שלו."),
            Who = new("Those who feel stiff in the ankle, for example when squatting low. Needs a wall.", "למי שמרגישים קרסול נוקשה, למשל כשיורדים נמוך בסקוואט. צריך קיר."),
            How =
            [
                new("Stand facing a wall, one foot in front, a few centimetres from it.", "לעמוד מול קיר, רגל אחת מלפנים, כמה סנטימטרים מהקיר."),
                new("Push the knee forward until it touches the wall, with the heel on the floor.", "לדחוף את הברך קדימה עד שהיא נוגעת בקיר, והעקב נשאר על הרצפה."),
                new("Stop for a second and go back slowly.", "לעצור שנייה ולחזור לאט."),
            ],
            Watch = new("The knee goes the way the toes point. If the heel lifts, move closer. Stop at a pinch in the front of the ankle.", "הברך בכיוון האצבעות. אם העקב מתרומם, מתקרבים לקיר. עוצרים אם יש צביטה בקדמת הקרסול."),
            MakeEasier = new("The foot closer to the wall.", "כף הרגל קרובה יותר לקיר."),
            MakeHarder = new("One centimetre further from the wall, as long as the heel stays down.", "להתרחק עוד סנטימטר מהקיר, כל עוד העקב על הרצפה."),
        },
        new(ExerciseId.HipFlexor, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true,
            Name = new("Front of the hip stretch", "מתיחת קדמת הירך"),
            Why = new("Stretches the front of the hip.", "מותח את קדמת הירך."),
            Who = new("Those who sit a lot and feel the front of the hip tight. Kneeling needs something soft.", "למי שיושבים הרבה ומרגישים שקדמת הירך מתוחה. צריך משהו רך מתחת לברך."),
            How =
            [
                new("Kneel on one knee, on something soft, with the other foot in front.", "לכרוע על ברך אחת, על משהו רך, והרגל השנייה מלפנים."),
                new("Squeeze the buttock on the side of the knee that is down.", "לכווץ את הישבן בצד של הברך שעל הרצפה."),
                new("Move the whole body forward to a light stretch in the front of the hip, and stay there.", "להזיז את כל הגוף קדימה, עד מתיחה קלה בקדמת הירך, ולהישאר שם."),
            ],
            Watch = new("The back doesn't arch, and the movement is small. Keep breathing.", "לא להקשית את הגב, והתנועה קטנה. ממשיכים לנשום."),
            MakeEasier = new("A smaller movement, with a hand on a chair.", "תזוזה קטנה יותר, עם יד על כיסא."),
            MakeHarder = new("Raise the arm of the side that is stretched.", "להרים את היד של הצד הנמתח למעלה."),
        },
        new(ExerciseId.LegSwing, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 12,
            Name = new("Leg swing", "נדנוד רגל"),
            Why = new("Moves the hip loosely, forward and back.", "מניע את הירך בחופשיות, קדימה ואחורה."),
            Who = new("Those who want a short warm-up before walking, running or training the legs.", "למי שרוצים חימום קצר לפני הליכה, ריצה או אימון רגליים."),
            How =
            [
                new("Stand on one leg, with a hand on a wall or a rail beside you.", "לעמוד על רגל אחת, עם יד על קיר או מעקה בצד."),
                new("Swing the other leg forward and back, loose and relaxed.", "לנדנד את הרגל השנייה קדימה ואחורה, חופשי ורגוע."),
                new("Make the movement slowly bigger, swing by swing.", "להגדיל את התנועה לאט, מנדנוד לנדנוד."),
            ],
            Watch = new("The body stays upright and the movement comes from the hip. Don't kick hard.", "הגוף נשאר זקוף והתנועה באה מהירך. לא בועטים בכוח."),
            MakeEasier = new("A small movement, with both hands on a rail.", "תנועה קטנה, עם שתי ידיים על מעקה."),
            MakeHarder = new("Without a hand, for balance.", "בלי להיעזר ביד, בשביל שיווי משקל."),
        },
        new(ExerciseId.CatCow, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 2, Amount = 8,
            Name = new("Cat-cow", "חתול-פרה"),
            Why = new("A gentle movement for the whole back. It loosens; it doesn't strengthen.", "תנועה עדינה לכל הגב. זה שחרור, לא חיזוק."),
            Who = new("Those who want an easy start, or a break from long sitting.", "למי שרוצים התחלה קלה, או הפסקה מישיבה ארוכה."),
            How =
            [
                new("On hands and knees, hands under the shoulders.", "על ידיים וברכיים, הידיים מתחת לכתפיים."),
                new("Breathe out and round the back upwards, the head goes down.", "לנשוף ולעגל את הגב כלפי מעלה, הראש יורד."),
                new("Breathe in, let the belly down gently and lift the head a little.", "לשאוף, להוריד את הבטן בעדינות ולהרים מעט את הראש."),
            ],
            Watch = new("Slowly, with the breath, and only as far as is pleasant.", "לאט, עם הנשימה, ורק בטווח נעים."),
            MakeEasier = new("Sitting on a chair, hands on the knees.", "בישיבה על כיסא, ידיים על הברכיים."),
        },
        new(ExerciseId.KneePlank, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 30, IsTime = true, IsHeld = true, Harder = ExerciseId.Plank,
            Name = new("Plank on the knees", "פלאנק על הברכיים"),
            Why = new("The first step to a full plank: the belly holds the body straight.", "הצעד הראשון לפלאנק מלא: הבטן מחזיקה את הגוף ישר."),
            Who = new("Those who start with the belly, or for whom the full plank is still hard.", "למי שמתחילים לחזק את הבטן, או שהפלאנק המלא עוד קשה להם."),
            How =
            [
                new("Forearms and knees on the floor, elbows under the shoulders.", "אמות וברכיים על הרצפה, מרפקים מתחת לכתפיים."),
                new("Bring the pelvis forward until the body is one line from head to knees.", "להביא את האגן קדימה, עד שהגוף בקו אחד מהראש עד הברכיים."),
                new("Hold and keep breathing.", "להחזיק ולהמשיך לנשום."),
            ],
            Watch = new("The buttocks don't stick up and the lower back doesn't sink.", "הישבן לא בולט למעלה והגב התחתון לא שוקע."),
            MakeEasier = new("Rest for a moment in the middle, and go on.", "לנוח רגע באמצע, ולהמשיך."),
            MakeHarder = new("Lift the knees for the last 5 seconds.", "להרים את הברכיים בחמש השניות האחרונות."),
        },
        new(ExerciseId.KneeSidePlank, ExerciseGroup.Core, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 20, IsTime = true, IsHeld = true, Harder = ExerciseId.SidePlank,
            Name = new("Side plank on the knees", "פלאנק צד על הברכיים"),
            Why = new("Works the sides of the belly with less load than a full side plank.", "מחזק את צדי הבטן בעומס קטן יותר מפלאנק צד מלא."),
            Who = new("Those who start with the sides of the belly, or for whom the full side plank is still hard.", "למי שמתחילים לחזק את צדי הבטן, או שפלאנק צד מלא עוד קשה להם."),
            How =
            [
                new("Lie on your side, knees bent, the elbow under the shoulder.", "לשכב על הצד, ברכיים כפופות, המרפק מתחת לכתף."),
                new("Lift the pelvis until the body is one line from head to knees.", "להרים את האגן, עד שהגוף בקו אחד מהראש עד הברכיים."),
                new("Hold and keep breathing.", "להחזיק ולהמשיך לנשום."),
            ],
            Watch = new("The shoulder stays away from the ear, and the pelvis doesn't turn.", "הכתף רחוקה מהאוזן, והאגן לא מסתובב."),
            MakeEasier = new("Rest for a moment in the middle of each side.", "לנוח רגע באמצע של כל צד."),
            MakeHarder = new("Lift the upper leg while holding.", "להרים את הרגל העליונה תוך כדי ההחזקה."),
        },
        new(ExerciseId.SidePlankDip, ExerciseGroup.Core, 4, SideRule.Halfway)
        {
            Sets = 2, Amount = 10, Easier = ExerciseId.SidePlank,
            Name = new("Side plank with pelvis dips", "פלאנק צד עם הורדת אגן"),
            Why = new("The sides of the belly work while moving, and not only in a hold.", "צדי הבטן עובדים בתנועה, ולא רק בהחזקה."),
            Who = new("Those who hold a side plank steadily and want more.", "למי שמחזיקים פלאנק צד יציב ורוצים אתגר נוסף."),
            How =
            [
                new("Start in a side plank, on the forearm and the feet.", "להתחיל בפלאנק צד, על האמה וכפות הרגליים."),
                new("Lower the pelvis slowly, almost to the floor.", "להוריד את האגן לאט, כמעט עד הרצפה."),
                new("Lift it back to one line.", "להרים חזרה לקו ישר."),
            ],
            Watch = new("The pelvis goes straight down and up, it doesn't roll forward or back.", "האגן יורד ועולה ישר, ולא מתגלגל קדימה או אחורה."),
            MakeEasier = new("On the knees, or a smaller movement.", "על הברכיים, או בתנועה קטנה יותר."),
            MakeHarder = new("With the upper leg lifted.", "עם הרגל העליונה באוויר."),
        },
        new(ExerciseId.HeelTap, ExerciseGroup.Core, 1, SideRule.Alternate)
        {
            Sets = 2, Amount = 10, Harder = ExerciseId.DeadBug,
            Name = new("Heel taps", "נגיעות עקב"),
            Why = new("The belly holds the pelvis still while a leg moves.", "הבטן מחזיקה את האגן יציב בזמן שרגל זזה."),
            Who = new("Those who start with the belly and want to learn to keep the lower back on the floor.", "למי שמתחילים לחזק את הבטן ורוצים ללמוד להשאיר את הגב התחתון צמוד לרצפה."),
            How =
            [
                new("On your back, knees over the hips and shins level with the floor.", "על הגב, הברכיים מעל האגן והשוקיים מקבילות לרצפה."),
                new("Lower one heel slowly until it touches the floor.", "להוריד עקב אחד לאט, עד נגיעה ברצפה."),
                new("Bring it back, and change legs each time.", "להחזיר, ולהחליף רגל בכל פעם."),
            ],
            Watch = new("The lower back stays close to the floor. If it lifts, go less low.", "הגב התחתון נשאר צמוד לרצפה. אם הוא מתרומם, לרדת פחות."),
            MakeEasier = new("Keep the other foot on the floor.", "להשאיר את הרגל השנייה על הרצפה."),
            MakeHarder = new("Stretch the leg out a little more each time.", "ליישר את הרגל קצת יותר בכל פעם."),
        },
        new(ExerciseId.CurlUp, ExerciseGroup.Core, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Harder = ExerciseId.HollowHold,
            Name = new("Small curl-up", "הרמת ראש וכתפיים"),
            Why = new("Works the front of the belly with less bending of the back than a full sit-up.", "מפעיל את הבטן הקדמית, עם פחות כיפוף של הגב מאשר בכפיפת בטן מלאה."),
            Who = new("Those who want to work the front of the belly without full sit-ups.", "למי שרוצים לחזק את הבטן הקדמית בלי כפיפות בטן מלאות."),
            How =
            [
                new("On your back, one knee bent and one leg straight, hands under the lower back.", "על הגב, ברך אחת כפופה ורגל אחת ישרה, הידיים מתחת לגב התחתון."),
                new("Lift the head and shoulders a little, as one piece.", "להרים מעט את הראש והכתפיים, כחלק אחד."),
                new("Hold for a moment and go down slowly. To change sides, bend the other knee.", "להחזיק רגע ולרדת לאט. כשמחליפים צד, מכופפים את הברך השנייה."),
            ],
            Watch = new("The chin doesn't go to the chest, and the lower back doesn't press down.", "הסנטר לא נצמד לחזה, והגב התחתון לא נלחץ לרצפה."),
            MakeEasier = new("Lift only the head.", "להרים רק את הראש."),
            MakeHarder = new("Hold for 8 seconds at the top.", "להחזיק 8 שניות למעלה."),
        },
        new(ExerciseId.DeadBug, ExerciseGroup.Core, 2, SideRule.Alternate)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.HeelTap, Harder = ExerciseId.LegLower,
            Name = new("Dead bug", "חיפושית הפוכה"),
            Why = new("The belly keeps the back steady while opposite arm and leg move.", "הבטן שומרת על הגב יציב בזמן שיד ורגל נגדיות זזות."),
            Who = new("Those who do heel taps with ease and want to add the arms.", "למי שעושים נגיעות עקב בקלות ורוצים להוסיף את הידיים."),
            How =
            [
                new("On your back, arms up, knees over the hips.", "על הגב, ידיים למעלה, ברכיים מעל האגן."),
                new("Stretch one leg forward and the opposite arm back, slowly.", "לשלוח לאט רגל אחת קדימה ואת היד הנגדית אחורה."),
                new("Come back to the middle and change sides.", "לחזור לאמצע ולהחליף צד."),
            ],
            Watch = new("Breathe out while stretching. The lower back doesn't lift off the floor.", "לנשוף בזמן השליחה. הגב התחתון לא מתרומם מהרצפה."),
            MakeEasier = new("Only the legs, or only a tap of the heel.", "רק הרגליים, או רק נגיעת עקב."),
            MakeHarder = new("Slower, with 3 seconds at the far point.", "לאט יותר, עם 3 שניות בנקודה הרחוקה."),
        },
        new(ExerciseId.LegLower, ExerciseGroup.Core, 4, SideRule.None)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.DeadBug,
            Name = new("Straight leg lowering", "הורדת רגליים ישרות"),
            Why = new("Hard work for the belly, which holds the pelvis against the weight of the legs.", "עבודה קשה לבטן, שמחזיקה את האגן מול משקל הרגליים."),
            Who = new("Those with a strong belly, who keep the lower back on the floor in the dead bug.", "למי שיש בטן חזקה, ושומרים על גב תחתון צמוד בחיפושית הפוכה."),
            How =
            [
                new("On your back, both legs straight up, hands beside the body.", "על הגב, שתי הרגליים ישרות למעלה, הידיים לצד הגוף."),
                new("Lower the legs slowly, only as far as the lower back stays on the floor.", "להוריד את הרגליים לאט, רק כל עוד הגב התחתון צמוד לרצפה."),
                new("Lift them back up.", "להרים חזרה."),
            ],
            Watch = new("Stop the movement before the back arches, even if the legs are still high.", "לעצור לפני שהגב התחתון עולה מהרצפה, גם אם הרגליים עדיין גבוהות."),
            MakeEasier = new("With bent knees, or one leg at a time.", "בברכיים כפופות, או רגל אחת בכל פעם."),
            MakeHarder = new("Hold for 3 seconds at the lowest point.", "להחזיק 3 שניות בנקודה הנמוכה."),
        },
        new(ExerciseId.HollowHold, ExerciseGroup.Core, 4, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, IsHeld = true, Easier = ExerciseId.CurlUp,
            Name = new("Hollow hold", "הולו הולד"),
            Why = new("All of the front of the belly works together, in one hold.", "כל הבטן הקדמית עובדת יחד, בהחזקה אחת."),
            Who = new("Those with a strong belly who want a hard hold.", "למי שיש בטן חזקה ורוצים החזקה קשה."),
            How =
            [
                new("On your back, press the lower back to the floor.", "על הגב, להצמיד את הגב התחתון לרצפה."),
                new("Lift the shoulders and the straight legs a little, arms forward.", "להרים מעט את הכתפיים ואת הרגליים הישרות, ידיים קדימה."),
                new("Hold and keep breathing.", "להחזיק ולהמשיך לנשום."),
            ],
            Watch = new("When the lower back lifts, raise the legs higher or stop.", "כשהגב התחתון מתרומם, להעלות את הרגליים או לעצור."),
            MakeEasier = new("With bent knees.", "בברכיים כפופות."),
            MakeHarder = new("With the arms stretched back beside the ears.", "עם הידיים ישרות לאחור, ליד האוזניים."),
        },
        new(ExerciseId.MountainClimber, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 20, IsTime = true, Easier = ExerciseId.Plank,
            Name = new("Mountain climber", "מטפס הרים"),
            Why = new("The belly holds the body in a plank while the knees come up in turn.", "הבטן מחזיקה את הגוף בפלאנק בזמן שהברכיים עולות לסירוגין."),
            Who = new("Those who hold a plank with ease and want a movement that also raises the pulse.", "למי שמחזיקים פלאנק בקלות ורוצים תנועה שמעלה גם את הדופק."),
            How =
            [
                new("Hands on the floor under the shoulders, the body in one line.", "ידיים על הרצפה מתחת לכתפיים, הגוף בקו אחד."),
                new("Bring one knee towards the chest, and back.", "להביא ברך אחת לכיוון החזה, ולהחזיר."),
                new("Change legs, at a steady pace.", "להחליף רגליים, בקצב אחיד."),
            ],
            Watch = new("The pelvis stays low and doesn't bounce. Steady is better than fast.", "האגן נשאר נמוך ולא קופץ. עדיף קצב אחיד על פני מהיר."),
            MakeEasier = new("Slow steps, or the hands on a bench.", "בצעדים איטיים, או עם הידיים על ספסל."),
            MakeHarder = new("Faster, without lifting the pelvis.", "מהר יותר, בלי להרים את האגן."),
        },
        new(ExerciseId.BackExtension, ExerciseGroup.Core, 1, SideRule.None)
        {
            Sets = 2, Amount = 10,
            Name = new("Lying back raise", "הרמת גב בשכיבה"),
            Why = new("Works the back, the other side of the core.", "מחזק את הגב, הצד השני של הליבה."),
            Who = new("Those who train the belly and want the back to work too. Lying on the belly has to be comfortable.", "למי שמחזקים את הבטן ורוצים שגם הגב יעבוד. צריך שיהיה נוח לשכב על הבטן."),
            How =
            [
                new("Lie on your belly, arms beside the body, eyes to the floor.", "לשכב על הבטן, ידיים לצד הגוף, המבט לרצפה."),
                new("Lift the head and chest a little.", "להרים מעט את הראש והחזה."),
                new("Hold for a moment and go down slowly.", "להחזיק רגע ולרדת לאט."),
            ],
            Watch = new("A small lift is enough. The feet stay on the floor.", "הרמה קטנה מספיקה. כפות הרגליים נשארות על הרצפה."),
            MakeEasier = new("A smaller lift, with the hands on the floor helping.", "הרמה קטנה יותר, בעזרת הידיים על הרצפה."),
            MakeHarder = new("With the arms stretched forward.", "עם הידיים ישרות קדימה."),
        },
        new(ExerciseId.Crunch, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 12, Harder = ExerciseId.LegsUpCrunch,
            Name = new("Crunch", "כפיפת בטן קטנה"),
            Why = new("The basic movement for the front of the belly: only the head and the shoulders come up.", "התנועה הבסיסית לבטן הקדמית: רק הראש והכתפיים עולים."),
            Who = new("Those who are starting, and a good opening for any lying belly workout.", "למי שמתחילים, וגם כפתיחה טובה לכל אימון בטן בשכיבה."),
            How =
            [
                new("Lie on your back, knees bent, feet on the floor, fingertips beside the ears.", "לשכב על הגב, ברכיים כפופות, כפות הרגליים על הרצפה, קצות האצבעות ליד האוזניים."),
                new("Breathe out and lift the head and shoulders a little.", "לנשוף ולהרים מעט את הראש והכתפיים."),
                new("Stop for a moment and go down slowly.", "לעצור רגע ולרדת לאט."),
            ],
            Watch = new("The hands don't pull the head, and the lower back stays on the floor.", "הידיים לא מושכות את הראש, והגב התחתון נשאר על הרצפה."),
            MakeEasier = new("With the arms stretched towards the knees.", "עם הידיים ישרות לכיוון הברכיים."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.LegsUpCrunch, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.Crunch, Harder = ExerciseId.HollowHold,
            Name = new("Crunch with legs up", "כפיפת בטן עם רגליים באוויר"),
            Why = new("A crunch in which the belly also holds the legs in the air.", "כפיפת בטן שבה הבטן גם מחזיקה את הרגליים באוויר."),
            Who = new("Those who do the small crunch with ease.", "למי שעושים את כפיפת הבטן הקטנה בקלות."),
            How =
            [
                new("Lie on your back, knees above the hips, shins level with the floor, fingertips beside the ears.", "לשכב על הגב, הברכיים מעל האגן, השוקיים מקבילות לרצפה, וקצות האצבעות ליד האוזניים."),
                new("Breathe out and lift the head and shoulders. The legs don't move.", "לנשוף ולהרים את הראש והכתפיים. הרגליים לא זזות."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The knees stay above the hips and don't swing.", "הברכיים נשארות מעל האגן ולא מתנדנדות."),
            MakeEasier = new("With the feet on a chair.", "עם כפות הרגליים על כיסא."),
            MakeHarder = new("With the arms stretched up, towards the feet.", "עם הידיים ישרות למעלה, לכיוון כפות הרגליים."),
        },
        new(ExerciseId.ObliqueCrunch, ExerciseGroup.Core, 2, SideRule.Alternate)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.Bicycle,
            Name = new("Diagonal crunch", "כפיפת בטן באלכסון"),
            Why = new("Adds a turn to the crunch, so the sides of the belly work too.", "מוסיפה סיבוב לכפיפת הבטן, וכך גם צדי הבטן עובדים."),
            Who = new("Those who do the small crunch and want to add the sides.", "למי שעושים כפיפת בטן קטנה ורוצים להוסיף את הצדדים."),
            How =
            [
                new("Lie on your back, knees bent, fingertips beside the ears.", "לשכב על הגב, ברכיים כפופות, קצות האצבעות ליד האוזניים."),
                new("Lift one shoulder towards the opposite knee.", "להרים כתף אחת לכיוון הברך הנגדית."),
                new("Go down slowly and change sides.", "לרדת לאט ולהחליף צד."),
            ],
            Watch = new("The chest turns, not only the elbow.", "החזה מסתובב, ולא רק המרפק."),
            MakeEasier = new("A smaller lift, with the arms stretched forward.", "הרמה קטנה יותר, עם הידיים ישרות קדימה."),
            MakeHarder = new("Lift the opposite knee to meet the shoulder.", "להרים גם את הברך הנגדית, לקראת הכתף."),
        },
        new(ExerciseId.HeelReach, ExerciseGroup.Core, 2, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Harder = ExerciseId.Bicycle,
            Name = new("Side heel reaches", "נגיעות בעקבים מהצד"),
            Why = new("Bends the body from side to side, for the sides of the belly.", "מכופף את הגוף מצד לצד, לצדי הבטן."),
            Who = new("Those who are starting to work the sides, without lying on the shoulder.", "למי שמתחילים לעבוד על הצדדים, בלי לשכב על הכתף."),
            How =
            [
                new("Lie on your back, knees bent, feet close to the buttocks, arms beside the body.", "לשכב על הגב, ברכיים כפופות, כפות הרגליים קרובות לישבן, הידיים לצד הגוף."),
                new("Lift the head and shoulders a little.", "להרים מעט את הראש והכתפיים."),
                new("Reach with one hand to the heel on its side, then with the other.", "לשלוח יד אחת אל העקב שבצד שלה, ואז את היד השנייה."),
            ],
            Watch = new("The movement is to the side, and the neck stays relaxed.", "התנועה היא הצידה, והצוואר נשאר רפוי."),
            MakeEasier = new("Keep the head on the floor.", "להשאיר את הראש על הרצפה."),
            MakeHarder = new("Move the feet a little further away.", "להרחיק מעט את כפות הרגליים."),
        },
        new(ExerciseId.Bicycle, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.ObliqueCrunch,
            Name = new("Bicycle", "אופניים"),
            Why = new("The front and the sides of the belly work together, with the legs moving.", "הבטן הקדמית וצדי הבטן עובדים יחד, כשהרגליים בתנועה."),
            Who = new("Those who do the diagonal crunch with ease.", "למי שעושים כפיפת בטן באלכסון בקלות."),
            How =
            [
                new("Lie on your back, head and shoulders up, knees above the hips.", "לשכב על הגב, הראש והכתפיים מורמים, הברכיים מעל האגן."),
                new("Stretch one leg forward, and turn the opposite shoulder towards the knee that stays.", "ליישר רגל אחת קדימה, ולסובב את הכתף הנגדית לכיוון הברך שנשארה."),
                new("Change sides slowly, as if riding a bicycle.", "להחליף צד לאט, כמו ברכיבה על אופניים."),
            ],
            Watch = new("Slow is better than fast. The lower back stays on the floor.", "עדיף לאט על פני מהר. הגב התחתון נשאר על הרצפה."),
            MakeEasier = new("Stretch the leg higher, or keep the head on the floor.", "ליישר את הרגל גבוה יותר, או להשאיר את הראש על הרצפה."),
            MakeHarder = new("Stretch the leg lower, and stop for 2 seconds on each side.", "ליישר את הרגל נמוך יותר, ולעצור 2 שניות בכל צד."),
        },
        new(ExerciseId.KneeTuck, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 12, Harder = ExerciseId.ReverseCrunch,
            Name = new("Knees to chest", "ברכיים לחזה"),
            Why = new("The belly brings the bent legs in and slows them on the way out.", "הבטן מביאה את הרגליים הכפופות פנימה, ובולמת אותן בדרך החוצה."),
            Who = new("Those who are starting with leg movements.", "למי שמתחילים עם תרגילי רגליים לבטן."),
            How =
            [
                new("Lie on your back, arms beside the body, knees bent, feet just above the floor.", "לשכב על הגב, ידיים לצד הגוף, ברכיים כפופות, כפות הרגליים קצת מעל הרצפה."),
                new("Bring both knees towards the chest.", "להביא את שתי הברכיים לכיוון החזה."),
                new("Send the feet away slowly, without putting them down.", "להרחיק את כפות הרגליים לאט, בלי להניח אותן."),
            ],
            Watch = new("If the lower back lifts, send the feet less far.", "אם הגב התחתון מתרומם, להרחיק את הרגליים פחות."),
            MakeEasier = new("Touch the floor with the feet each time, or one leg at a time.", "לגעת ברצפה בכל פעם, או רגל אחת בכל פעם."),
            MakeHarder = new("Send the legs further, almost straight.", "להרחיק את הרגליים יותר, כמעט עד יישור."),
        },
        new(ExerciseId.ReverseCrunch, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 10, Easier = ExerciseId.KneeTuck, Harder = ExerciseId.LegLower,
            Name = new("Reverse crunch", "כפיפת בטן הפוכה"),
            Why = new("A crunch from the other end: the belly lifts the pelvis instead of the shoulders.", "כפיפת בטן מהצד השני: הבטן מרימה את האגן במקום את הכתפיים."),
            Who = new("Those who bring the knees to the chest with ease.", "למי שעושים ברכיים לחזה בקלות."),
            How =
            [
                new("Lie on your back, arms beside the body, knees above the hips.", "לשכב על הגב, ידיים לצד הגוף, הברכיים מעל האגן."),
                new("Bring the knees to the chest, until the pelvis lifts a little off the floor.", "להביא את הברכיים לחזה, עד שהאגן מתרומם מעט מהרצפה."),
                new("Lower the pelvis slowly.", "להוריד את האגן לאט."),
            ],
            Watch = new("A small and slow lift, without swinging the legs.", "הרמה קטנה ואיטית, בלי תנופה של הרגליים."),
            MakeEasier = new("Press the hands into the floor to help.", "ללחוץ עם הידיים על הרצפה כדי לעזור."),
            MakeHarder = new("Go down for 4 seconds.", "לרדת במשך 4 שניות."),
        },
        new(ExerciseId.SingleLegLower, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 10, Easier = ExerciseId.HeelTap, Harder = ExerciseId.Scissors,
            Name = new("Single straight leg lower", "הורדת רגל ישרה אחת"),
            Why = new("The belly keeps the pelvis still while one straight leg goes down.", "הבטן שומרת על האגן יציב בזמן שרגל ישרה אחת יורדת."),
            Who = new("Those who do heel taps with ease and are on the way to lowering both legs.", "למי שעושים נגיעות עקב בקלות, בדרך להורדת שתי הרגליים."),
            How =
            [
                new("Lie on your back, both legs straight up, arms beside the body.", "לשכב על הגב, שתי הרגליים ישרות למעלה, ידיים לצד הגוף."),
                new("Lower one leg slowly. The other stays up.", "להוריד רגל אחת לאט. השנייה נשארת למעלה."),
                new("Bring it back and change legs.", "להחזיר, ולהחליף רגל."),
            ],
            Watch = new("The lower back stays on the floor. If it lifts, go down less.", "הגב התחתון נשאר על הרצפה. אם הוא מתרומם, לרדת פחות."),
            MakeEasier = new("With the knees a little bent.", "בברכיים מעט כפופות."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.Scissors, ExerciseGroup.Core, 4, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.SingleLegLower, Harder = ExerciseId.LegLower,
            Name = new("Scissors", "מספריים"),
            Why = new("The belly holds the pelvis while both straight legs are in the air and change places.", "הבטן מחזיקה את האגן כששתי הרגליים הישרות באוויר ומתחלפות."),
            Who = new("Those with a strong belly, who keep the lower back on the floor with straight legs.", "למי שיש בטן חזקה, ושומרים על גב תחתון צמוד גם עם רגליים ישרות."),
            How =
            [
                new("Lie on your back, arms beside the body, both legs straight and off the floor.", "לשכב על הגב, ידיים לצד הגוף, שתי הרגליים ישרות ובאוויר."),
                new("One leg goes up while the other goes down.", "רגל אחת עולה בזמן שהשנייה יורדת."),
                new("Change again and again, slowly and evenly.", "להחליף שוב ושוב, לאט ובקצב אחיד."),
            ],
            Watch = new("When the lower back lifts, raise both legs higher or stop.", "כשהגב התחתון מתרומם, להעלות את שתי הרגליים או לעצור."),
            MakeEasier = new("Keep both legs higher, or bend the knees a little.", "להחזיק את שתי הרגליים גבוה יותר, או לכופף מעט את הברכיים."),
            MakeHarder = new("With the head and shoulders off the floor.", "עם הראש והכתפיים באוויר."),
        },
        new(ExerciseId.HeelRaiseBoth, ExerciseGroup.Calf, 1, SideRule.None)
        {
            Sets = 3, Amount = 12, Harder = ExerciseId.HeelRaise,
            Name = new("Heel raise on both legs", "עליית עקבים על שתי הרגליים"),
            Why = new("Works the calves.", "מחזק את השוקיים."),
            Who = new("Those who start to strengthen their calves. Needs only a wall for balance.", "למי שמתחילים לחזק את השוקיים. צריך רק קיר, לאיזון."),
            How =
            [
                new("Stand with the feet at hip width, a hand on the wall for balance only.", "לעמוד עם כפות הרגליים ברוחב האגן, ויד על הקיר רק לאיזון."),
                new("Rise slowly onto the toes, as high as you can.", "לעלות לאט על קצות האצבעות, הכי גבוה שאפשר."),
                new("Stop for a second at the top, and go down in 3 seconds.", "לעצור שנייה למעלה, ולרדת ב-3 שניות."),
            ],
            Watch = new("The weight stays on the big toe and doesn't roll outward.", "המשקל נשאר על הבוהן הגדולה ולא בורח החוצה."),
            MakeEasier = new("Rise only half way.", "לעלות רק חצי דרך."),
            MakeHarder = new("On one leg.", "על רגל אחת."),
        },
        new(ExerciseId.HipHingeTwo, ExerciseGroup.Legs, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.WeightedHinge,
            Name = new("Hip hinge on both legs", "כפיפה מהירך על שתי רגליים"),
            Why = new("Works the buttocks and the back of the thighs, while the back stays straight.", "מחזק את הישבן ואת הירך האחורית, כשהגב נשאר ישר."),
            Who = new("Those who want to learn to bend from the hips, before adding weight or doing it on one leg.", "למי שרוצים ללמוד להתכופף מהאגן, לפני שמוסיפים משקל או עוברים לרגל אחת."),
            How =
            [
                new("Stand with the feet at hip width, knees a little bent.", "לעמוד עם כפות הרגליים ברוחב האגן, ברכיים כפופות מעט."),
                new("Push the buttocks back and let the body lean forward, with a straight back.", "לשלוח את הישבן אחורה, ולתת לגוף להישען קדימה בגב ישר."),
                new("When the back of the thighs feels stretched, squeeze the buttocks and stand up.", "כשמרגישים מתיחה בירך האחורית, לכווץ את הישבן ולהזדקף."),
            ],
            Watch = new("The back stays straight, and the knees hardly move.", "הגב נשאר ישר, והברכיים כמעט לא זזות."),
            MakeEasier = new("A smaller movement.", "תנועה קטנה יותר."),
            MakeHarder = new("With weights in the hands, or on one leg.", "עם משקולות בידיים, או על רגל אחת."),
        },
        new(ExerciseId.SingleLegBridge, ExerciseGroup.Pelvis, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.Bridge, Harder = ExerciseId.HipHinge,
            Name = new("One leg bridge", "גשר על רגל אחת"),
            Why = new("Works the buttock and the back of the thigh of one leg at a time.", "מחזק את הישבן ואת הירך האחורית של כל רגל בנפרד."),
            Who = new("Those who find the bridge easy and want harder work, still lying down.", "למי שהגשר כבר קל להם ורוצים עבודה קשה יותר, עדיין בשכיבה."),
            How =
            [
                new("Lie on your back, one foot on the floor and the other leg straight in the air.", "לשכב על הגב, כף רגל אחת על הרצפה והרגל השנייה ישרה באוויר."),
                new("Push the foot into the floor and lift the pelvis.", "לדחוף את כף הרגל לרצפה ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("Both sides of the pelvis stay at the same height.", "שני צדי האגן נשארים באותו גובה."),
            MakeEasier = new("On both legs, or with the other knee bent.", "על שתי הרגליים, או כשהברך השנייה כפופה."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.StepUp, ExerciseGroup.Legs, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Step], Harder = ExerciseId.SplitSquat,
            Name = new("Step up", "עלייה על מדרגה"),
            Why = new("Works the thigh and buttock of the leg that is on the step.", "מחזק את הירך והישבן של הרגל שעל המדרגה."),
            Who = new("Those who climb stairs or hills, and want each leg to work by itself. Needs a low step that doesn't move.", "למי שעולים מדרגות או עליות ורוצים שכל רגל תעבוד לבד. צריך מדרגה נמוכה ויציבה."),
            How =
            [
                new("Put one whole foot on the step.", "להניח כף רגל שלמה על המדרגה."),
                new("Stand up on it by pushing with that leg.", "לעלות בדחיפה של הרגל הזאת."),
                new("Go down slowly with the other leg, and keep the same foot on the step.", "לרדת לאט עם הרגל השנייה, והרגל הראשונה נשארת על המדרגה."),
            ],
            Watch = new("The leg on the step does the work; the one on the floor doesn't push.", "הרגל שעל המדרגה עובדת, וזו שעל הרצפה לא דוחפת."),
            MakeEasier = new("A lower step, or a hand on the wall.", "מדרגה נמוכה יותר, או יד על הקיר."),
            MakeHarder = new("With weights in the hands.", "עם משקולות בידיים."),
        },
        new(ExerciseId.ReverseLunge, ExerciseGroup.Legs, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.Squat,
            Name = new("Reverse lunge", "מכרע לאחור"),
            Why = new("Works the thighs and buttocks, and balance in moving.", "מחזק את הירכיים והישבן, ומתרגל שיווי משקל בתנועה."),
            Who = new("Those who squat with ease and have good balance.", "למי שעושים סקוואט בקלות ויש להם שיווי משקל טוב."),
            How =
            [
                new("Stand with the feet at hip width.", "לעמוד עם כפות הרגליים ברוחב האגן."),
                new("Take a long step back and go down, until the back knee almost touches the floor.", "לעשות צעד גדול אחורה ולרדת, עד שהברך האחורית כמעט נוגעת ברצפה."),
                new("Push with the front leg back to standing, and change legs.", "לחזור לעמידה בדחיפה של הרגל הקדמית, ולהחליף רגל."),
            ],
            Watch = new("The front knee goes in the direction of the toes.", "הברך הקדמית בכיוון האצבעות."),
            MakeEasier = new("Go down only half way, a hand on the wall.", "לרדת רק חצי דרך, עם יד על הקיר."),
            MakeHarder = new("With weights in the hands.", "עם משקולות בידיים."),
        },
        new(ExerciseId.SeatedTwist, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 10, Easier = ExerciseId.ObliqueCrunch, Harder = ExerciseId.Bicycle,
            Name = new("Seated twist", "סיבובי גו בישיבה"),
            Why = new("Works the belly and its sides, while the body leans back a little.", "מפעיל את הבטן ואת הצדדים שלה, כשהגוף נשען מעט אחורה."),
            Who = new("Those who want to work the sides of the belly without lying down.", "למי שרוצים לעבוד על צדי הבטן בלי לשכב."),
            How =
            [
                new("Sit with bent knees and heels on the floor, and lean back a little with a long back.", "לשבת עם ברכיים כפופות ועקבים על הרצפה, ולהישען מעט אחורה בגב ארוך."),
                new("Hold the hands together in front of the chest.", "להצמיד את הידיים מול החזה."),
                new("Turn the chest slowly to one side, and then to the other.", "לסובב לאט את החזה לצד אחד, ואז לצד השני."),
            ],
            Watch = new("The chest turns, not only the arms. The back stays long.", "החזה מסתובב, לא רק הידיים. הגב נשאר ארוך."),
            MakeEasier = new("Sit more upright.", "לשבת זקוף יותר."),
            MakeHarder = new("Lean back a little more, or lift the feet.", "להישען עוד קצת אחורה, או להרים את כפות הרגליים."),
        },
        new(ExerciseId.GobletSquat, ExerciseGroup.Legs, 3, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Dumbbells], Easier = ExerciseId.Squat,
            Name = new("Squat with a dumbbell", "סקוואט עם משקולת"),
            Why = new("Works the thighs and buttocks, with a weight that can grow over time.", "מחזק את הירכיים והישבן, עם משקל שאפשר להגדיל עם הזמן."),
            Who = new("Those who squat with ease and want to add weight. Needs one dumbbell.", "למי שעושים סקוואט בקלות ורוצים להוסיף משקל. צריך משקולת אחת."),
            How =
            [
                new("Hold a dumbbell with both hands, close to the chest.", "להחזיק משקולת בשתי הידיים, קרוב לחזה."),
                new("Feet at shoulder width. Sit back and down.", "כפות הרגליים ברוחב הכתפיים. להתיישב אחורה ולמטה."),
                new("Stand up by pushing the whole foot into the floor.", "לקום בדחיפה של כל כף הרגל לרצפה."),
            ],
            Watch = new("The chest stays up, and the heels stay down.", "החזה נשאר מורם, והעקבים על הרצפה."),
            MakeEasier = new("A lighter weight, or none.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("A little more weight, when all the rounds feel steady.", "קצת יותר משקל, כשכל הסיבובים יציבים."),
        },
        new(ExerciseId.WeightedHinge, ExerciseGroup.Legs, 3, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Dumbbells], Easier = ExerciseId.HipHingeTwo, Harder = ExerciseId.HipHinge,
            Name = new("Hip hinge with dumbbells", "כפיפה מהירך עם משקולות"),
            Why = new("Works the buttocks and the back of the thighs, with a weight that can grow over time.", "מחזק את הישבן ואת הירך האחורית, עם משקל שאפשר להגדיל עם הזמן."),
            Who = new("Those who already hinge from the hips with a straight back. Needs two dumbbells.", "למי שכבר מתכופפים מהאגן בגב ישר. צריך שתי משקולות."),
            How =
            [
                new("Stand with a dumbbell in each hand, in front of the thighs, knees a little bent.", "לעמוד עם משקולת בכל יד, לפני הירכיים, ברכיים כפופות מעט."),
                new("Push the buttocks back and lean forward, the weights close to the legs.", "לשלוח את הישבן אחורה ולהישען קדימה, והמשקולות קרובות לרגליים."),
                new("Squeeze the buttocks and stand up.", "לכווץ את הישבן ולהזדקף."),
            ],
            Watch = new("The back stays straight. When it rounds, go down less.", "הגב נשאר ישר. אם הוא מתעגל, יורדים פחות."),
            MakeEasier = new("A lighter weight, or none.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("A little more weight, or on one leg.", "קצת יותר משקל, או על רגל אחת."),
        },
        new(ExerciseId.BandSideWalk, ExerciseGroup.Pelvis, 2, SideRule.Alternate)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Loop], Easier = ExerciseId.Clamshell, Harder = ExerciseId.PelvicDrop,
            Name = new("Side steps with a band", "צעדי צד עם גומייה"),
            Why = new("Works the sides of the hips, standing.", "מחזק את צדי האגן, בעמידה."),
            Who = new("Those who want to work the sides of the hips on their feet. Needs a loop band without tears.", "למי שרוצים לעבוד על צדי האגן בעמידה. צריך גומיית לולאה בלי קרעים."),
            How =
            [
                new("Put the band around the legs, a little above the knees, and bend the knees a little.", "לשים את הגומייה סביב הרגליים, מעט מעל הברכיים, ולכופף מעט ברכיים."),
                new("Take a small step to the side against the band, and bring the other foot closer slowly.", "לעשות צעד קטן הצידה נגד הגומייה, ולקרב לאט את הרגל השנייה."),
                new("A few steps to one side, and back.", "כמה צעדים לצד אחד, ובחזרה."),
            ],
            Watch = new("The knees don't fall inward, and the body doesn't sway.", "הברכיים לא נופלות פנימה, והגוף לא מתנדנד."),
            MakeEasier = new("A lighter band, or smaller steps.", "גומייה קלה יותר, או צעדים קטנים יותר."),
            MakeHarder = new("The band around the ankles.", "הגומייה סביב הקרסוליים."),
        },
        new(ExerciseId.ToeReach, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 10, Easier = ExerciseId.LegsUpCrunch,
            Name = new("Toe reach crunch", "כפיפת בטן לכפות הרגליים"),
            Why = new("Works the belly while the legs stay up.", "מפעיל את הבטן כשהרגליים נשארות למעלה."),
            Who = new("Those who do a crunch with the legs up and want another step.", "למי שעושים כפיפת בטן עם רגליים באוויר ורוצים עוד שלב."),
            How =
            [
                new("Lie on your back, legs up towards the ceiling and arms straight.", "לשכב על הגב, רגליים למעלה לכיוון התקרה וידיים ישרות."),
                new("Breathe out and reach with the hands towards the feet, until the shoulders leave the floor.", "לנשוף ולשלוח את הידיים לכיוון כפות הרגליים, עד שהכתפיים עולות מהרצפה."),
                new("Stop for a moment, and go down slowly.", "לעצור רגע, ולרדת לאט."),
            ],
            Watch = new("Rise slowly, without swinging. There is no need to reach the feet.", "לעלות לאט, בלי תנופה. לא חייבים להגיע לכפות הרגליים."),
            MakeEasier = new("Bend the knees a little.", "לכופף מעט את הברכיים."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.BallLegCurl, ExerciseGroup.Legs, 3, SideRule.None)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Ball], Easier = ExerciseId.Bridge,
            Name = new("Leg curl on a ball", "כפיפת ברכיים על כדור"),
            Why = new("Works the back of the thighs and the buttocks.", "מחזק את הירך האחורית ואת הישבן."),
            Who = new("Those who find the bridge easy. Needs an exercise ball and clear space around it.", "למי שהגשר כבר קל להם. צריך כדור פיזיו ומקום פנוי מסביב."),
            How =
            [
                new("Lie on your back, heels on the ball, arms on the floor beside the body.", "לשכב על הגב, עקבים על הכדור, וידיים על הרצפה לצד הגוף."),
                new("Lift the pelvis, and roll the ball towards you with the heels.", "להרים את האגן, ולגלגל את הכדור אליכם עם העקבים."),
                new("Roll it back slowly while the pelvis stays up.", "לגלגל בחזרה לאט, כשהאגן נשאר למעלה."),
            ],
            Watch = new("When the pelvis drops, rest.", "כשהאגן יורד, נחים."),
            MakeEasier = new("Only lift the pelvis, without rolling the ball.", "רק להרים את האגן, בלי לגלגל."),
            MakeHarder = new("Roll out more slowly.", "לגלגל החוצה לאט יותר."),
        },
        new(ExerciseId.BallCrunch, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Ball], Easier = ExerciseId.Crunch,
            Name = new("Crunch on a ball", "כפיפת בטן על כדור"),
            Why = new("Works the belly, which also keeps the body steady on the ball.", "מפעיל את הבטן, ששומרת גם על יציבות על הכדור."),
            Who = new("Those who find the crunch on the floor easy. Needs an exercise ball and clear space around it.", "למי שכפיפת בטן על הרצפה כבר קלה להם. צריך כדור פיזיו ומקום פנוי מסביב."),
            How =
            [
                new("Lie with the lower back on the ball, feet wide on the floor, fingertips beside the ears.", "להישען עם הגב התחתון על הכדור, כפות הרגליים בפיסוק על הרצפה, וקצות האצבעות ליד האוזניים."),
                new("Breathe out and lift the shoulders a little.", "לנשוף ולהרים מעט את הכתפיים."),
                new("Stop for a moment, and go down slowly.", "לעצור רגע, ולרדת לאט."),
            ],
            Watch = new("The ball stays in place, and the hands don't pull the head.", "הכדור נשאר במקום, והידיים לא מושכות את הראש."),
            MakeEasier = new("Do it on the floor.", "לעשות על הרצפה."),
            MakeHarder = new("Feet closer together.", "כפות הרגליים קרובות יותר."),
        },
        new(ExerciseId.WeightedBridge, ExerciseGroup.Pelvis, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Dumbbells], Easier = ExerciseId.Bridge, Harder = ExerciseId.SingleLegBridge,
            Name = new("Bridge with a dumbbell", "גשר עם משקולת"),
            Why = new("Works the buttocks and the back of the thighs, with a weight that can grow over time.", "מחזק את הישבן ואת הירך האחורית, עם משקל שאפשר להגדיל עם הזמן."),
            Who = new("Those who find the bridge easy and want to add weight. Needs one dumbbell.", "למי שהגשר כבר קל להם ורוצים להוסיף משקל. צריך משקולת אחת."),
            How =
            [
                new("Lie on your back, knees bent and feet on the floor. Put a dumbbell across the front of the pelvis, and hold it with both hands.", "לשכב על הגב, ברכיים כפופות וכפות רגליים על הרצפה. להניח משקולת לרוחב האגן מלפנים, ולהחזיק אותה בשתי הידיים."),
                new("Push the feet into the floor and lift the pelvis.", "לדחוף את כפות הרגליים לרצפה ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The weight lies on the pelvis, not on the belly.", "המשקולת מונחת על האגן, לא על הבטן."),
            MakeEasier = new("A lighter weight, or none.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.WeightedHeelRaise, ExerciseGroup.Calf, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Dumbbells], Easier = ExerciseId.HeelRaiseBoth, Harder = ExerciseId.HeelRaise,
            Name = new("Heel raise with a dumbbell", "עליית עקבים עם משקולת"),
            Why = new("Works the calves, with a weight that can grow over time.", "מחזק את השוקיים, עם משקל שאפשר להגדיל עם הזמן."),
            Who = new("Those who find rising on both legs easy and want to add weight. Needs one dumbbell and a wall.", "למי שעלייה על שתי הרגליים כבר קלה להם ורוצים להוסיף משקל. צריך משקולת אחת וקיר."),
            How =
            [
                new("Stand with one hand on the wall and a dumbbell in the other.", "לעמוד עם יד אחת על הקיר ומשקולת ביד השנייה."),
                new("Rise slowly on the front of both feet, as high as you can.", "לעלות לאט על החלק הקדמי של שתי כפות הרגליים, הכי גבוה שאפשר."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The body goes straight up, without leaning on the wall. The next time, the weight goes to the other hand.", "הגוף עולה ישר למעלה, בלי להישען על הקיר. בפעם הבאה המשקולת עוברת ליד השנייה."),
            MakeEasier = new("A lighter weight, or none.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("A little more weight, or go down in 4 seconds.", "קצת יותר משקל, או לרדת ב-4 שניות."),
        },
        new(ExerciseId.WeightedTwist, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Dumbbells], Easier = ExerciseId.SeatedTwist,
            Name = new("Seated twist with a dumbbell", "סיבובי גו עם משקולת"),
            Why = new("Works the belly and its sides, with a little more load.", "מפעיל את הבטן ואת הצדדים שלה, עם קצת יותר עומס."),
            Who = new("Those who do the seated twist with ease. Needs one light dumbbell.", "למי שעושים סיבובי גו בישיבה בקלות. צריך משקולת קלה אחת."),
            How =
            [
                new("Sit with bent knees and heels on the floor, and hold a light dumbbell with both hands, close to the chest.", "לשבת עם ברכיים כפופות ועקבים על הרצפה, ולהחזיק משקולת קלה בשתי הידיים, קרוב לחזה."),
                new("Lean back a little, with a long back.", "להישען מעט אחורה, בגב ארוך."),
                new("Turn the chest slowly to one side, and then to the other.", "לסובב לאט את החזה לצד אחד, ואז לצד השני."),
            ],
            Watch = new("Turn slowly, without swinging the weight.", "להסתובב לאט, בלי להניף את המשקולת."),
            MakeEasier = new("Without the weight, or sit more upright.", "בלי המשקולת, או לשבת זקוף יותר."),
            MakeHarder = new("Hold the weight a little further from the chest.", "להרחיק מעט את המשקולת מהחזה."),
        },
        new(ExerciseId.WeightedCrunch, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Dumbbells], Easier = ExerciseId.Crunch,
            Name = new("Crunch with a dumbbell", "כפיפת בטן עם משקולת"),
            Why = new("Works the belly, with a weight that can grow over time.", "מפעיל את הבטן, עם משקל שאפשר להגדיל עם הזמן."),
            Who = new("Those who find the crunch easy. Needs one light dumbbell.", "למי שכפיפת בטן כבר קלה להם. צריך משקולת קלה אחת."),
            How =
            [
                new("Lie on your back, knees bent, and hold a light dumbbell on the chest with both hands.", "לשכב על הגב, ברכיים כפופות, ולהחזיק משקולת קלה על החזה בשתי הידיים."),
                new("Breathe out, and lift the head and shoulders a little.", "לנשוף, ולהרים מעט את הראש ואת הכתפיים."),
                new("Stop for a moment, and go down slowly.", "לעצור רגע, ולרדת לאט."),
            ],
            Watch = new("The weight stays on the chest, and the lower back on the floor.", "המשקולת נשארת על החזה, והגב התחתון על הרצפה."),
            MakeEasier = new("A lighter weight, or none.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.BandBridge, ExerciseGroup.Pelvis, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Loop], Easier = ExerciseId.Bridge, Harder = ExerciseId.SingleLegBridge,
            Name = new("Bridge with a band", "גשר עם גומייה"),
            Why = new("Works the buttocks, and also the sides of the hips that hold the knees apart.", "מחזק את הישבן, וגם את צדי האגן ששומרים על הברכיים פתוחות."),
            Who = new("Those who know the bridge and have a loop band without tears.", "למי שמכירים את הגשר ויש להם גומיית לולאה בלי קרעים."),
            How =
            [
                new("Put the band a little above the knees, and lie on your back with bent knees and feet at hip width.", "לשים את הגומייה מעט מעל הברכיים, ולשכב על הגב עם ברכיים כפופות וכפות רגליים ברוחב האגן."),
                new("Press the knees out a little against the band, and lift the pelvis.", "ללחוץ מעט את הברכיים החוצה נגד הגומייה, ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The knees stay at hip width all the time.", "הברכיים נשארות ברוחב האגן כל הזמן."),
            MakeEasier = new("A lighter band, or none.", "גומייה קלה יותר, או בלי גומייה."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.BandSquat, ExerciseGroup.Legs, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Loop], Easier = ExerciseId.Squat, Harder = ExerciseId.BandSideWalk,
            Name = new("Squat with a band", "סקוואט עם גומייה"),
            Why = new("Works the thighs and buttocks, and also the sides of the hips.", "מחזק את הירכיים והישבן, וגם את צדי האגן."),
            Who = new("Those who know the squat and have a loop band without tears.", "למי שמכירים את הסקוואט ויש להם גומיית לולאה בלי קרעים."),
            How =
            [
                new("Put the band a little above the knees, and stand with the feet at shoulder width.", "לשים את הגומייה מעט מעל הברכיים, ולעמוד עם כפות הרגליים ברוחב הכתפיים."),
                new("Sit back and down, and press the knees out a little against the band.", "להתיישב אחורה ולמטה, וללחוץ מעט את הברכיים החוצה נגד הגומייה."),
                new("Stand up by pushing the whole foot into the floor.", "לקום בדחיפה של כל כף הרגל לרצפה."),
            ],
            Watch = new("The knees go in the direction of the toes, and don't fall inward.", "הברכיים בכיוון האצבעות, ולא נופלות פנימה."),
            MakeEasier = new("A lighter band, or go down less.", "גומייה קלה יותר, או לרדת פחות."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.BallBridge, ExerciseGroup.Legs, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Ball], Easier = ExerciseId.Bridge, Harder = ExerciseId.BallLegCurl,
            Name = new("Bridge on a ball", "גשר על כדור"),
            Why = new("Works the buttocks and the back of the thighs, while the body keeps the ball steady.", "מחזק את הישבן ואת הירך האחורית, כשהגוף מייצב את הכדור."),
            Who = new("Those who know the bridge on the floor. Needs an exercise ball and clear space around it.", "למי שמכירים את הגשר על הרצפה. צריך כדור פיזיו ומקום פנוי מסביב."),
            How =
            [
                new("Lie on your back, calves and heels on the ball, arms on the floor beside the body.", "לשכב על הגב, שוקיים ועקבים על הכדור, וידיים על הרצפה לצד הגוף."),
                new("Press the heels into the ball and lift the pelvis.", "ללחוץ את העקבים לכדור ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The ball stays in place.", "הכדור נשאר במקום."),
            MakeEasier = new("Bring the ball closer, under the knees.", "לקרב את הכדור, אל מתחת לברכיים."),
            MakeHarder = new("Lift the arms off the floor.", "להרים את הידיים מהרצפה."),
        },
        new(ExerciseId.BallPlank, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 20, IsTime = true, IsHeld = true, Needs = [Equipment.Ball], Easier = ExerciseId.KneePlank, Harder = ExerciseId.Plank,
            Name = new("Plank on a ball, on the knees", "פלאנק על כדור, על הברכיים"),
            Why = new("Works the belly, which keeps the body steady while the ball wants to move.", "מפעיל את הבטן, ששומרת על הגוף יציב כשהכדור רוצה לזוז."),
            Who = new("Those who hold a plank on the knees with ease. Needs an exercise ball and clear space around it.", "למי שמחזיקים פלאנק על הברכיים בקלות. צריך כדור פיזיו ומקום פנוי מסביב."),
            How =
            [
                new("Kneel in front of the ball and put the forearms on it.", "לכרוע על הברכיים מול הכדור, ולהניח עליו את האמות."),
                new("Move the pelvis forward, until there is a straight line from the shoulders to the knees.", "להעביר את האגן קדימה, עד שיש קו ישר מהכתפיים לברכיים."),
                new("Hold, and keep breathing.", "להחזיק, ולהמשיך לנשום."),
            ],
            Watch = new("The lower back doesn't sink.", "הגב התחתון לא שוקע."),
            MakeEasier = new("Keep the pelvis further back.", "להשאיר את האגן יותר אחורה."),
            MakeHarder = new("Move the elbows a little forward.", "להעביר את המרפקים מעט קדימה."),
        },
        new(ExerciseId.WallPushUp, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 2, Amount = 10, Harder = ExerciseId.KneePushUp,
            Name = new("Wall push-up", "שכיבות סמיכה על הקיר"),
            Why = new("Works the chest, the shoulders and the back of the arms, with little weight on them.", "מחזק את החזה, הכתפיים והיד האחורית, עם מעט משקל עליהם."),
            Who = new("A first step for those who can't do a push-up on the floor yet.", "צעד ראשון למי שעוד לא עושים שכיבות סמיכה על הרצפה."),
            How =
            [
                new("Stand a step away from the wall, hands on it at chest height.", "לעמוד צעד מהקיר, וכפות הידיים עליו בגובה החזה."),
                new("Bend the elbows and bring the chest closer to the wall, with a straight body.", "לכופף מרפקים ולקרב את החזה לקיר, בגוף ישר."),
                new("Push back slowly.", "לדחוף בחזרה לאט."),
            ],
            Watch = new("The body moves in one piece, and the elbows point down and back.", "הגוף זז כיחידה אחת, והמרפקים פונים למטה ואחורה."),
            MakeEasier = new("Stand closer to the wall.", "לעמוד קרוב יותר לקיר."),
            MakeHarder = new("Hands on a heavy table that doesn't move.", "ידיים על שולחן כבד ויציב."),
        },
        new(ExerciseId.KneePushUp, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Easier = ExerciseId.WallPushUp, Harder = ExerciseId.PushUp,
            Name = new("Push-up on the knees", "שכיבות סמיכה על הברכיים"),
            Why = new("Works the chest, the shoulders and the back of the arms.", "מחזק את החזה, הכתפיים והיד האחורית."),
            Who = new("Those who find the wall easy, on the way to a full push-up.", "למי שהקיר כבר קל להם, בדרך לשכיבת סמיכה מלאה."),
            How =
            [
                new("Knees on the mat, hands on the floor a little wider than the shoulders.", "ברכיים על המזרן, וכפות הידיים על הרצפה, קצת יותר רחב מהכתפיים."),
                new("Go down with a straight line from the shoulders to the knees.", "לרדת בקו ישר מהכתפיים לברכיים."),
                new("Push the floor and come up.", "לדחוף את הרצפה ולעלות."),
            ],
            Watch = new("The pelvis goes down together with the chest.", "האגן יורד יחד עם החזה."),
            MakeEasier = new("Go down only half way, or on the wall.", "לרדת רק חצי דרך, או על הקיר."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.PushUp, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 3, Amount = 8, Easier = ExerciseId.KneePushUp, Harder = ExerciseId.PikePushUp,
            Name = new("Push-up", "שכיבות סמיכה"),
            Why = new("Works the chest, the shoulders and the back of the arms, and the belly keeps the body straight.", "מחזק את החזה, הכתפיים והיד האחורית, והבטן שומרת על גוף ישר."),
            Who = new("Those who do push-ups on the knees with ease.", "למי ששכיבות סמיכה על הברכיים כבר קלות להם."),
            How =
            [
                new("Hands on the floor a little wider than the shoulders, legs straight, on the toes.", "כפות הידיים על הרצפה, קצת יותר רחב מהכתפיים, רגליים ישרות על האצבעות."),
                new("Go down in one straight line, until the chest is close to the floor.", "לרדת בקו ישר אחד, עד שהחזה קרוב לרצפה."),
                new("Push the floor and come up.", "לדחוף את הרצפה ולעלות."),
            ],
            Watch = new("The pelvis doesn't sink and doesn't stick up.", "האגן לא שוקע ולא מתרומם."),
            MakeEasier = new("On the knees. It is fine to change in the middle.", "על הברכיים. אפשר לעבור לזה גם באמצע."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.ShoulderTap, ExerciseGroup.Upper, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 8, Easier = ExerciseId.KneePlank, Harder = ExerciseId.MountainClimber,
            Name = new("Shoulder taps", "נגיעות כתף"),
            Why = new("Works the shoulders and the belly, which keeps the body from turning.", "מפעיל את הכתפיים ואת הבטן, ששומרת שהגוף לא יסתובב."),
            Who = new("Those who hold a plank with ease.", "למי שמחזיקים פלאנק בקלות."),
            How =
            [
                new("Stand on the hands and toes, hands under the shoulders and feet wide.", "לעמוד על כפות הידיים והאצבעות, ידיים מתחת לכתפיים ורגליים בפיסוק."),
                new("Lift one hand and touch the other shoulder.", "להרים יד אחת ולגעת בכתף השנייה."),
                new("Put it back quietly, and change hands.", "להחזיר בשקט, ולהחליף יד."),
            ],
            Watch = new("The pelvis hardly moves from side to side.", "האגן כמעט לא זז מצד לצד."),
            MakeEasier = new("On the knees, or feet wider apart.", "על הברכיים, או רגליים בפיסוק רחב יותר."),
            MakeHarder = new("Feet closer together.", "רגליים קרובות יותר."),
        },
        new(ExerciseId.PronePull, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.BandRow,
            Name = new("Pulls lying on the belly", "משיכות בשכיבה על הבטן"),
            Why = new("Works the upper back and the back of the shoulders, without equipment.", "מפעיל את הגב העליון ואת הכתף האחורית, בלי ציוד."),
            Who = new("Those who do push-ups, and want work for the back too.", "למי שעושים שכיבות סמיכה ורוצים לעבוד גם על הגב."),
            How =
            [
                new("Lie on your belly, arms straight ahead, and lift the chest and arms a little.", "לשכב על הבטן, ידיים ישרות קדימה, ולהרים מעט את החזה והידיים."),
                new("Pull the elbows back towards the ribs, as if pulling a bar.", "למשוך את המרפקים אחורה אל הצלעות, כאילו מושכים מוט."),
                new("Send the arms forward again slowly.", "לשלוח שוב את הידיים קדימה, לאט."),
            ],
            Watch = new("Look at the floor, and lift only a little.", "המבט לרצפה, ומרימים רק מעט."),
            MakeEasier = new("Leave the chest on the floor.", "להשאיר את החזה על הרצפה."),
            MakeHarder = new("Stop for 2 seconds when the elbows are back.", "לעצור 2 שניות כשהמרפקים מאחור."),
        },
        new(ExerciseId.PikePushUp, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 2, Amount = 6, Easier = ExerciseId.PushUp,
            Name = new("Pike push-up", "שכיבות סמיכה פייק"),
            Why = new("Works mostly the shoulders and the back of the arms.", "מחזק בעיקר את הכתפיים ואת היד האחורית."),
            Who = new("Those who do full push-ups with ease, and whose shoulders are comfortable over the head.", "למי ששכיבות סמיכה מלאות קלות להם, ונוח להם עם ידיים מעל הראש."),
            How =
            [
                new("Hands and feet on the floor and the pelvis high, like an upside-down V.", "כפות ידיים ורגליים על הרצפה והאגן גבוה, כמו V הפוך."),
                new("Bend the elbows back, and bring the head slowly forward and down, to a point a little in front of the hands.", "לכופף מרפקים לאחור, ולהוריד לאט את הראש קדימה ולמטה, לנקודה קצת לפני כפות הידיים."),
                new("Push the floor and go back up.", "לדחוף את הרצפה ולחזור למעלה."),
            ],
            Watch = new("The head doesn't touch the floor, and the pelvis stays high.", "הראש לא נוגע ברצפה, והאגן נשאר גבוה."),
            MakeEasier = new("Go down only a little, or do ordinary push-ups.", "לרדת רק מעט, או לעשות שכיבות סמיכה רגילות."),
            MakeHarder = new("Feet on a low step that doesn't move.", "כפות הרגליים על מדרגה נמוכה ויציבה."),
        },
        new(ExerciseId.BandPullApart, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 2, Amount = 12, Needs = [Equipment.Band], Easier = ExerciseId.PronePull,
            Name = new("Band pull apart", "פתיחת גומייה לצדדים"),
            Why = new("Works the upper back and the back of the shoulders.", "מפעיל את הגב העליון ואת הכתף האחורית."),
            Who = new("Those who sit a lot and want to work the upper back. Needs a long band without tears.", "למי שיושבים הרבה ורוצים לעבוד על הגב העליון. צריך גומייה ארוכה בלי קרעים."),
            How =
            [
                new("Stand and hold the band with straight arms in front of the chest.", "לעמוד ולהחזיק את הגומייה בידיים ישרות מול החזה."),
                new("Open the arms to the sides until the band comes close to the chest.", "לפתוח את הידיים לצדדים, עד שהגומייה מתקרבת לחזה."),
                new("Bring them back slowly.", "להחזיר לאט."),
            ],
            Watch = new("The shoulders stay low, away from the ears.", "הכתפיים נשארות נמוכות, רחוק מהאוזניים."),
            MakeEasier = new("Hold the band wider.", "להחזיק את הגומייה רחב יותר."),
            MakeHarder = new("Hold the band closer.", "להחזיק את הגומייה צר יותר."),
        },
        new(ExerciseId.BandRow, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Band], Easier = ExerciseId.PronePull, Harder = ExerciseId.DumbbellRow,
            Name = new("Seated band row", "חתירה בישיבה עם גומייה"),
            Why = new("Works the back and the front of the arms.", "מחזק את הגב ואת היד הקדמית."),
            Who = new("Those who want pulling work, beside push-ups. Needs a long band without tears.", "למי שרוצים תרגיל משיכה, לצד שכיבות סמיכה. צריך גומייה ארוכה בלי קרעים."),
            How =
            [
                new("Sit with the legs forward, the band wrapped well around the feet and an end in each hand.", "לשבת עם רגליים קדימה, הגומייה כרוכה היטב סביב כפות הרגליים, וקצה בכל יד."),
                new("Pull the elbows back beside the body, with a tall back.", "למשוך את המרפקים אחורה לצד הגוף, בגב זקוף."),
                new("Let the arms go forward slowly.", "להחזיר את הידיים קדימה לאט."),
            ],
            Watch = new("The body doesn't rock, and the toes point up so the band doesn't slip.", "הגוף לא מתנדנד, והאצבעות למעלה כדי שהגומייה לא תחליק."),
            MakeEasier = new("Hold the band closer to its ends, or bend the knees.", "להחזיק קרוב יותר לקצוות, או לכופף ברכיים."),
            MakeHarder = new("Hold the band closer to the feet.", "להחזיק את הגומייה קרוב יותר לרגליים."),
        },
        new(ExerciseId.BandPress, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Band], Harder = ExerciseId.DumbbellPress,
            Name = new("Overhead press with a band", "לחיצת כתפיים עם גומייה"),
            Why = new("Works the shoulders and the back of the arms.", "מחזק את הכתפיים ואת היד האחורית."),
            Who = new("Those who lift their arms over the head with ease. Needs a long band without tears.", "למי שמרימים ידיים מעל הראש בנוחות. צריך גומייה ארוכה בלי קרעים."),
            How =
            [
                new("Stand on the middle of the band with both feet, an end in each hand beside the shoulders.", "לעמוד עם שתי הרגליים על אמצע הגומייה, וקצה בכל יד ליד הכתפיים."),
                new("Push the hands up over the head.", "לדחוף את הידיים למעלה, מעל הראש."),
                new("Go down slowly to the shoulders.", "לרדת לאט עד הכתפיים."),
            ],
            Watch = new("The lower back doesn't arch.", "הגב התחתון נשאר ישר."),
            MakeEasier = new("One foot on the band.", "רגל אחת על הגומייה."),
            MakeHarder = new("Feet wider apart on the band.", "רגליים בפיסוק רחב יותר על הגומייה."),
        },
        new(ExerciseId.BandCurl, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 2, Amount = 12, Needs = [Equipment.Band], Harder = ExerciseId.DumbbellCurl,
            Name = new("Arm curl with a band", "כפיפת מרפקים עם גומייה"),
            Why = new("Works the front of the arms.", "מחזק את היד הקדמית."),
            Who = new("Those who want stronger arms for carrying and pulling. Needs a long band without tears.", "למי שרוצים ידיים חזקות יותר לסחיבה ולמשיכה. צריך גומייה ארוכה בלי קרעים."),
            How =
            [
                new("Stand on the middle of the band, an end in each hand and the palms forward.", "לעמוד על אמצע הגומייה, קצה בכל יד, וכפות הידיים קדימה."),
                new("Bend the elbows and bring the hands up to the shoulders.", "לכופף מרפקים ולהעלות את הידיים לכתפיים."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The elbows stay beside the body.", "המרפקים נשארים צמודים לגוף."),
            MakeEasier = new("One foot on the band.", "רגל אחת על הגומייה."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.DumbbellRow, ExerciseGroup.Upper, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Dumbbells, Equipment.Chair], Easier = ExerciseId.PronePull,
            Name = new("One-arm dumbbell row", "חתירה ביד אחת עם משקולת"),
            Why = new("Works the back and the front of the arm, one side at a time.", "מחזק את הגב ואת היד הקדמית, כל צד בנפרד."),
            Who = new("Those who want pulling work, beside push-ups. Needs one dumbbell and a chair that doesn't move.", "למי שרוצים תרגיל משיכה, לצד שכיבות סמיכה. צריך משקולת אחת וכיסא יציב."),
            How =
            [
                new("Lean forward with a straight back, one hand on a chair and a dumbbell in the other.", "להישען קדימה בגב ישר, יד אחת על כיסא ומשקולת ביד השנייה."),
                new("Pull the elbow up and back, close to the body.", "למשוך את המרפק למעלה ואחורה, קרוב לגוף."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The back stays straight, and the shoulders don't turn.", "הגב נשאר ישר, והכתפיים לא מסתובבות."),
            MakeEasier = new("A lighter weight.", "משקל קל יותר."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.DumbbellPress, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Dumbbells], Easier = ExerciseId.BandPress,
            Name = new("Overhead press with dumbbells", "לחיצת כתפיים עם משקולות"),
            Why = new("Works the shoulders and the back of the arms.", "מחזק את הכתפיים ואת היד האחורית."),
            Who = new("Those who lift their arms over the head with ease. Needs two dumbbells.", "למי שמרימים ידיים מעל הראש בנוחות. צריך שתי משקולות."),
            How =
            [
                new("Stand with a dumbbell in each hand, beside the shoulders.", "לעמוד עם משקולת בכל יד, ליד הכתפיים."),
                new("Push them up over the head.", "לדחוף אותן למעלה, מעל הראש."),
                new("Go down slowly to the shoulders.", "לרדת לאט עד הכתפיים."),
            ],
            Watch = new("The lower back doesn't arch.", "הגב התחתון נשאר ישר."),
            MakeEasier = new("A lighter weight, or sitting on a chair.", "משקל קל יותר, או בישיבה על כיסא."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.DumbbellCurl, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Dumbbells], Easier = ExerciseId.BandCurl,
            Name = new("Arm curl with dumbbells", "כפיפת מרפקים עם משקולות"),
            Why = new("Works the front of the arms.", "מחזק את היד הקדמית."),
            Who = new("Those who want stronger arms for carrying and pulling. Needs two dumbbells.", "למי שרוצים ידיים חזקות יותר לסחיבה ולמשיכה. צריך שתי משקולות."),
            How =
            [
                new("Stand with a dumbbell in each hand, palms forward.", "לעמוד עם משקולת בכל יד, וכפות הידיים קדימה."),
                new("Bend the elbows and bring the weights up to the shoulders.", "לכופף מרפקים ולהעלות את המשקולות לכתפיים."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The elbows stay beside the body, and the body doesn't swing.", "המרפקים צמודים לגוף, והגוף לא מתנדנד."),
            MakeEasier = new("A lighter weight.", "משקל קל יותר."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.FloorPress, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Dumbbells], Easier = ExerciseId.WallPushUp, Harder = ExerciseId.PushUp,
            Name = new("Floor press with dumbbells", "לחיצת חזה על הרצפה"),
            Why = new("Works the chest, the shoulders and the back of the arms.", "מחזק את החזה, הכתפיים והיד האחורית."),
            Who = new("Those who are not comfortable on their wrists in push-ups. Needs two dumbbells.", "למי ששכיבות סמיכה לא נוחות להם בפרקי הידיים. צריך שתי משקולות."),
            How =
            [
                new("Lie on your back, knees bent, a dumbbell in each hand and the elbows on the floor.", "לשכב על הגב, ברכיים כפופות, משקולת בכל יד והמרפקים על הרצפה."),
                new("Push the weights up, above the chest.", "לדחוף את המשקולות למעלה, מעל החזה."),
                new("Go down slowly, until the elbows touch the floor gently.", "לרדת לאט, עד שהמרפקים נוגעים ברצפה בעדינות."),
            ],
            Watch = new("The weights stay above the elbows, and never above the face.", "המשקולות מעל המרפקים, ולא מעל הפנים."),
            MakeEasier = new("A lighter weight.", "משקל קל יותר."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.SingleLegStand, ExerciseGroup.Legs, 1, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true, Harder = ExerciseId.DiscBalance,
            Name = new("One leg stand", "עמידה על רגל אחת"),
            Why = new("Works balance, and the small muscles that keep the ankle and hip steady.", "מתרגל שיווי משקל, ומפעיל את השרירים הקטנים שמייצבים את הקרסול ואת האגן."),
            Who = new("Those who want to start with balance. Stand beside a wall.", "למי שרוצים להתחיל עם שיווי משקל. עומדים ליד קיר."),
            How =
            [
                new("Stand tall beside a wall.", "לעמוד זקוף ליד קיר."),
                new("Lift one foot off the floor, and keep the knee of the standing leg soft.", "להרים כף רגל אחת מהרצפה, והברך של הרגל העומדת נשארת רכה."),
                new("Look at one point ahead and keep breathing.", "להסתכל על נקודה אחת קדימה, ולהמשיך לנשום."),
            ],
            Watch = new("The pelvis stays level.", "האגן נשאר ישר."),
            MakeEasier = new("A finger on the wall.", "אצבע על הקיר."),
            MakeHarder = new("Turn the head slowly from side to side.", "לסובב לאט את הראש מצד לצד."),
        },
        new(ExerciseId.DiscBalance, ExerciseGroup.Legs, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true, Needs = [Equipment.Disc], Easier = ExerciseId.SingleLegStand,
            Name = new("One leg stand on a disc", "עמידה על רגל אחת על פיתה"),
            Why = new("Works balance on a surface that moves, and the muscles around the ankle.", "מתרגל שיווי משקל על משטח שזז, ומפעיל את השרירים סביב הקרסול."),
            Who = new("Those who stand on one leg on the floor with ease. Needs a balance disc on a floor that isn't slippery, beside a wall.", "למי שעומדים בקלות על רגל אחת על הרצפה. צריך פיתה על רצפה לא חלקה, ליד קיר."),
            How =
            [
                new("Put the disc beside a wall, and one foot on its middle.", "להניח את הפיתה ליד קיר, וכף רגל אחת באמצע שלה."),
                new("Lift the other foot, with a soft knee in the standing leg.", "להרים את הרגל השנייה, כשהברך של הרגל העומדת רכה."),
                new("Let the ankle make small corrections, and keep breathing.", "לתת לקרסול לתקן בתנועות קטנות, ולהמשיך לנשום."),
            ],
            Watch = new("The knee goes in the direction of the toes, and doesn't fall inward.", "הברך בכיוון האצבעות, ולא נופלת פנימה."),
            MakeEasier = new("A hand on the wall, or both feet on the disc.", "יד על הקיר, או שתי הרגליים על הפיתה."),
            MakeHarder = new("Turn the head slowly from side to side.", "לסובב לאט את הראש מצד לצד."),
        },
        new(ExerciseId.DiscSquat, ExerciseGroup.Legs, 3, SideRule.None)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Disc], Easier = ExerciseId.Squat,
            Name = new("Squat on a disc", "סקוואט על פיתה"),
            Why = new("Works the thighs and buttocks, together with balance.", "מחזק את הירכיים והישבן, יחד עם שיווי משקל."),
            Who = new("Those who squat with ease on the floor. Needs a balance disc wide enough for both feet, beside a wall.", "למי שעושים סקוואט בקלות על הרצפה. צריך פיתה רחבה מספיק לשתי הרגליים, ליד קיר."),
            How =
            [
                new("Step on the disc beside a wall, with both feet on it.", "לעלות על הפיתה ליד קיר, עם שתי הרגליים עליה."),
                new("Sit back and down slowly, only as far as it is steady.", "להתיישב לאט אחורה ולמטה, רק עד איפה שיציב."),
                new("Stand up slowly.", "לקום לאט."),
            ],
            Watch = new("Small and slow is better than deep.", "קטן ולאט עדיף על עמוק."),
            MakeEasier = new("A hand on the wall, or without the disc.", "יד על הקיר, או בלי הפיתה."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.DiscBridge, ExerciseGroup.Pelvis, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Disc], Easier = ExerciseId.Bridge, Harder = ExerciseId.SingleLegBridge,
            Name = new("Bridge on a disc", "גשר עם רגליים על פיתה"),
            Why = new("Works the buttocks and the back of the thighs, while the feet keep the disc steady.", "מחזק את הישבן ואת הירך האחורית, כשכפות הרגליים מייצבות את הפיתה."),
            Who = new("Those who find the bridge on the floor easy. Needs a balance disc.", "למי שהגשר על הרצפה כבר קל להם. צריך פיתה."),
            How =
            [
                new("Lie on your back with bent knees, both feet on the disc.", "לשכב על הגב עם ברכיים כפופות, ושתי כפות הרגליים על הפיתה."),
                new("Push the feet down and lift the pelvis.", "לדחוף את כפות הרגליים למטה ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The disc doesn't tilt to one side.", "הפיתה לא נוטה לצד אחד."),
            MakeEasier = new("Feet on the floor.", "כפות הרגליים על הרצפה."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.DiscPlank, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true, Needs = [Equipment.Disc], Easier = ExerciseId.KneePlank,
            Name = new("Plank on a disc", "פלאנק על פיתה"),
            Why = new("Works the belly, which keeps the body steady over a surface that moves.", "מפעיל את הבטן, ששומרת על גוף יציב מעל משטח שזז."),
            Who = new("Those who hold a plank with ease. Needs a balance disc.", "למי שמחזיקים פלאנק בקלות. צריך פיתה."),
            How =
            [
                new("Put the forearms on the disc, elbows under the shoulders.", "להניח את האמות על הפיתה, מרפקים מתחת לכתפיים."),
                new("Straighten the legs back, on the toes, into one straight line.", "ליישר את הרגליים אחורה, על האצבעות, לקו ישר אחד."),
                new("Hold, and keep breathing.", "להחזיק, ולהמשיך לנשום."),
            ],
            Watch = new("The lower back doesn't sink.", "הגב התחתון לא שוקע."),
            MakeEasier = new("Knees on the floor.", "ברכיים על הרצפה."),
            MakeHarder = new("Feet closer together.", "רגליים קרובות יותר."),
        },
        new(ExerciseId.ChairBridge, ExerciseGroup.Pelvis, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Chair], Easier = ExerciseId.Bridge, Harder = ExerciseId.ChairSingleBridge,
            Name = new("Bridge with the feet on a chair", "גשר עם רגליים על כיסא"),
            Why = new("Works the back of the thighs and the buttocks.", "מחזק את הירך האחורית ואת הישבן."),
            Who = new("Those who know the bridge and want more work for the back of the thighs. Needs a chair that doesn't move, against a wall.", "למי שמכירים את הגשר ורוצים עוד עבודה לירך האחורית. צריך כיסא יציב, צמוד לקיר."),
            How =
            [
                new("Lie on your back, heels on the seat and knees bent.", "לשכב על הגב, עקבים על המושב וברכיים כפופות."),
                new("Press the heels into the seat and lift the pelvis.", "ללחוץ את העקבים למושב ולהרים את האגן."),
                new("Stop for a second, and go down slowly.", "לעצור שנייה, ולרדת לאט."),
            ],
            Watch = new("The chair stands against a wall and doesn't slide.", "הכיסא צמוד לקיר ולא מחליק."),
            MakeEasier = new("Lift only half way.", "להרים רק חצי דרך."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.ChairCrunch, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Chair], Easier = ExerciseId.HeelTap, Harder = ExerciseId.LegsUpCrunch,
            Name = new("Crunch with the legs on a chair", "כפיפת בטן עם רגליים על כיסא"),
            Why = new("Works the belly while the legs rest.", "מפעיל את הבטן כשהרגליים נחות."),
            Who = new("Those who are more comfortable with the legs up and supported. Needs a chair.", "למי שנוח להם יותר כשהרגליים למעלה ונתמכות. צריך כיסא."),
            How =
            [
                new("Lie on your back with the calves resting on the seat, fingertips beside the ears.", "לשכב על הגב כשהשוקיים מונחות על המושב, וקצות האצבעות ליד האוזניים."),
                new("Breathe out, and lift the head and shoulders a little.", "לנשוף, ולהרים מעט את הראש ואת הכתפיים."),
                new("Stop for a moment, and go down slowly.", "לעצור רגע, ולרדת לאט."),
            ],
            Watch = new("The hands don't pull the head.", "הידיים לא מושכות את הראש."),
            MakeEasier = new("Hands crossed on the chest.", "ידיים משולבות על החזה."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.ChairSingleBridge, ExerciseGroup.Pelvis, 4, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Chair], Easier = ExerciseId.ChairBridge,
            Name = new("One leg bridge on a chair", "גשר על רגל אחת עם כיסא"),
            Why = new("Works the back of the thigh and the buttock of one leg at a time.", "מחזק את הירך האחורית ואת הישבן של כל רגל בנפרד."),
            Who = new("Those who do the bridge on a chair with both legs with ease. Needs a chair that doesn't move, against a wall.", "למי שהגשר על כיסא בשתי רגליים כבר קל להם. צריך כיסא יציב, צמוד לקיר."),
            How =
            [
                new("Lie on your back, one heel on the seat and the other leg up in the air.", "לשכב על הגב, עקב אחד על המושב והרגל השנייה למעלה באוויר."),
                new("Press the heel into the seat and lift the pelvis.", "ללחוץ את העקב למושב ולהרים את האגן."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("Both sides of the pelvis stay at the same height.", "שני צדי האגן נשארים באותו גובה."),
            MakeEasier = new("Both heels on the seat.", "שני העקבים על המושב."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.SitToStand, ExerciseGroup.Legs, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Chair], Harder = ExerciseId.Squat,
            Name = new("Stand up from a chair", "קימה מכיסא"),
            Why = new("Works the thighs and buttocks in a movement of every day.", "מחזק את הירכיים והישבן בתנועה של יום-יום."),
            Who = new("Those who are starting, or find the squat hard. Needs a chair that doesn't move, against a wall.", "למי שמתחילים, או שהסקוואט קשה להם. צריך כיסא יציב, צמוד לקיר."),
            How =
            [
                new("Sit on the front of the seat, feet at hip width and a little back.", "לשבת בקדמת המושב, כפות הרגליים ברוחב האגן ומעט אחורה."),
                new("Lean forward and stand up, without the hands.", "להישען קדימה ולקום, בלי עזרת הידיים."),
                new("Sit down again slowly, without falling into the chair.", "להתיישב שוב לאט, בלי ליפול לכיסא."),
            ],
            Watch = new("The knees go in the direction of the toes.", "הברכיים בכיוון האצבעות."),
            MakeEasier = new("Push with the hands on the thighs, or a higher chair.", "לדחוף עם הידיים על הירכיים, או כיסא גבוה יותר."),
            MakeHarder = new("Only touch the seat, and go up again.", "רק לגעת במושב, ולעלות שוב."),
        },
        new(ExerciseId.ChairSplitSquat, ExerciseGroup.Legs, 4, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Chair], Easier = ExerciseId.SplitSquat,
            Name = new("Split squat with a foot on a chair", "מכרע עם רגל אחורית על כיסא"),
            Why = new("Works the thigh and buttock of the front leg, with balance.", "מחזק את הירך והישבן של הרגל הקדמית, יחד עם שיווי משקל."),
            Who = new("Those who do the split squat on the floor with ease. Needs a low chair that doesn't move, against a wall.", "למי שהמכרע על הרצפה כבר קל להם. צריך כיסא נמוך ויציב, צמוד לקיר."),
            How =
            [
                new("Stand a step in front of the chair, and put the top of one foot on the seat behind you.", "לעמוד צעד לפני הכיסא, ולהניח את גב כף הרגל האחת על המושב מאחור."),
                new("Go down slowly on the front leg.", "לרדת לאט על הרגל הקדמית."),
                new("Push the front foot into the floor and go up.", "לדחוף את כף הרגל הקדמית לרצפה ולעלות."),
            ],
            Watch = new("Most of the weight is on the front leg.", "רוב המשקל על הרגל הקדמית."),
            MakeEasier = new("Go down only a little, or keep both feet on the floor.", "לרדת רק מעט, או להשאיר את שתי הרגליים על הרצפה."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.StepDown, ExerciseGroup.Legs, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Step], Easier = ExerciseId.StepUp,
            Name = new("Step down", "ירידה ממדרגה"),
            Why = new("Works the thigh and buttock of the leg that stays on the step, in a slow way down.", "מחזק את הירך והישבן של הרגל שנשארת על המדרגה, בירידה איטית."),
            Who = new("Those who do the step up with ease, and want control on stairs and downhill. Needs a low step that doesn't move, beside a wall.", "למי שהעלייה על מדרגה כבר קלה להם, ורוצים שליטה במדרגות ובירידות. צריך מדרגה נמוכה ויציבה, ליד קיר."),
            How =
            [
                new("Stand on the step with both feet, close to its edge.", "לעמוד על המדרגה עם שתי הרגליים, קרוב לקצה."),
                new("Bend one knee slowly, until the heel of the other foot touches the floor in front.", "לכופף לאט ברך אחת, עד שהעקב של הרגל השנייה נוגע ברצפה מלפנים."),
                new("Push with the leg on the step and go back up.", "לדחוף עם הרגל שעל המדרגה ולחזור למעלה."),
            ],
            Watch = new("The knee goes in the direction of the toes, and the pelvis stays level.", "הברך בכיוון האצבעות, והאגן נשאר ישר."),
            MakeEasier = new("A lower step, or a hand on the wall.", "מדרגה נמוכה יותר, או יד על הקיר."),
            MakeHarder = new("Only touch the floor, without putting weight on it.", "רק לגעת ברצפה, בלי להעביר אליה משקל."),
        },
        new(ExerciseId.RollCalf, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 45, IsTime = true, Needs = [Equipment.Roller],
            Name = new("Rolling the calves", "גלגול שוקיים על גליל"),
            Why = new("Slow pressure on the calves. For many it feels looser for a while afterwards.", "לחץ איטי על השוקיים. הרבה אנשים מרגישים אחר כך משוחררים יותר לזמן מה."),
            Who = new("Those whose calves feel tight after running or standing. Needs a release roller, smooth or with bumps.", "למי שמרגישים את השוקיים תפוסות אחרי ריצה או עמידה. צריך גליל שחרור, חלק או עם בליטות."),
            How =
            [
                new("Sit with straight legs, the roller under the calves and the hands on the floor behind.", "לשבת עם רגליים ישרות, הגליל מתחת לשוקיים והידיים על הרצפה מאחור."),
                new("Lift the pelvis a little, and roll slowly between the ankle and below the knee.", "להרים מעט את האגן, ולגלגל לאט בין הקרסול לבין מתחת לברך."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("Not behind the knee. It may press, but it shouldn't hurt sharply.", "לא מאחורי הברך. מותר שילחץ, אבל לא שיכאב כאב חד."),
            MakeEasier = new("Leave the pelvis on the floor.", "להשאיר את האגן על הרצפה."),
            MakeHarder = new("One leg over the other.", "רגל אחת מעל השנייה."),
        },
        new(ExerciseId.RollThighBack, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 45, IsTime = true, Needs = [Equipment.Roller],
            Name = new("Rolling the back of the thighs", "גלגול ירך אחורית על גליל"),
            Why = new("Slow pressure on the back of the thighs, that may make bending forward freer for a while.", "לחץ איטי על הירך האחורית, שעשוי להקל על כפיפה קדימה לזמן מה."),
            Who = new("Those who feel the back of the thighs tight. Needs a release roller, smooth or with bumps.", "למי שמרגישים את הירך האחורית תפוסה. צריך גליל שחרור, חלק או עם בליטות."),
            How =
            [
                new("Sit with the roller under the thighs and the hands on the floor behind.", "לשבת כשהגליל מתחת לירכיים והידיים על הרצפה מאחור."),
                new("Roll slowly between the buttocks and above the knee.", "לגלגל לאט בין הישבן לבין מעל הברך."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("Not behind the knee.", "לא מאחורי הברך."),
            MakeEasier = new("Less weight on the roller: push more with the hands.", "פחות משקל על הגליל: לדחוף יותר עם הידיים."),
            MakeHarder = new("One leg over the other.", "רגל אחת מעל השנייה."),
        },
        new(ExerciseId.RollThighFront, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 45, IsTime = true, Needs = [Equipment.Roller],
            Name = new("Rolling the front of the thighs", "גלגול ירך קדמית על גליל"),
            Why = new("Slow pressure on the front of the thighs, that may make bending the knee freer for a while.", "לחץ איטי על הירך הקדמית, שעשוי להקל על כיפוף הברך לזמן מה."),
            Who = new("Those who feel the front of the thighs after running, stairs or squats. Needs a release roller, smooth or with bumps.", "למי שמרגישים את הירך הקדמית אחרי ריצה, מדרגות או סקוואט. צריך גליל שחרור, חלק או עם בליטות."),
            How =
            [
                new("Lie face down on the forearms, the roller under the thighs.", "לשכב עם הפנים למטה על האמות, והגליל מתחת לירכיים."),
                new("Roll slowly between the pelvis and above the knee.", "לגלגל לאט בין האגן לבין מעל הברך."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("Not on the knee, and the lower back doesn't sink.", "לא על הברך, והגב התחתון לא שוקע."),
            MakeEasier = new("One foot on the floor beside the roller, to take some weight off.", "כף רגל אחת על הרצפה לצד הגליל, כדי להוריד משקל."),
            MakeHarder = new("Bend and straighten the knees slowly on a tight place.", "לכופף וליישר לאט ברכיים על מקום תפוס."),
        },
        new(ExerciseId.RollGlute, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, Needs = [Equipment.Roller],
            Name = new("Rolling the buttock", "גלגול ישבן על גליל"),
            Why = new("Slow pressure on one buttock at a time.", "לחץ איטי על כל צד של הישבן בנפרד."),
            Who = new("Those who sit a lot, or feel the buttocks after running. Needs a release roller, smooth or with bumps.", "למי שיושבים הרבה, או מרגישים את הישבן אחרי ריצה. צריך גליל שחרור, חלק או עם בליטות."),
            How =
            [
                new("Sit on the roller with the hands on the floor behind, and one ankle on the other knee.", "לשבת על הגליל כשהידיים על הרצפה מאחור, וקרסול אחד על הברך השנייה."),
                new("Lean a little to the side of the raised leg.", "להישען מעט לצד של הרגל המורמת."),
                new("Roll slowly, small movements.", "לגלגל לאט, בתנועות קטנות."),
            ],
            Watch = new("On the soft part, not on the tailbone.", "על החלק הרך, לא על עצם הזנב."),
            MakeEasier = new("Both feet on the floor.", "שתי כפות הרגליים על הרצפה."),
            MakeHarder = new("Roll more slowly.", "לגלגל לאט יותר."),
        },
        new(ExerciseId.RollUpperBack, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 45, IsTime = true, Needs = [Equipment.Roller],
            Name = new("Rolling the upper back", "גלגול גב עליון על גליל"),
            Why = new("Slow pressure on the upper back, and a small opening of the chest.", "לחץ איטי על הגב העליון, ופתיחה קטנה של בית החזה."),
            Who = new("Those who sit bent over a screen. Needs a release roller, smooth or with bumps.", "למי שיושבים כפופים מול מסך. צריך גליל שחרור, חלק או עם בליטות."),
            How =
            [
                new("Lie with the roller under the shoulder blades, knees bent, arms crossed on the chest.", "לשכב כשהגליל מתחת לשכמות, ברכיים כפופות וידיים משולבות על החזה."),
                new("Lift the pelvis a little, and roll slowly along the shoulder blades.", "להרים מעט את האגן, ולגלגל לאט לאורך השכמות."),
                new("Keep breathing slowly.", "להמשיך לנשום לאט."),
            ],
            Watch = new("Only the upper back: not the neck and not the lower back.", "רק הגב העליון: לא הצוואר ולא הגב התחתון."),
            MakeEasier = new("Leave the pelvis on the floor and only breathe.", "להשאיר את האגן על הרצפה ורק לנשום."),
            MakeHarder = new("Roll more slowly.", "לגלגל לאט יותר."),
        },
        new(ExerciseId.BallFoot, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, Needs = [Equipment.SmallBall],
            Name = new("Rolling the foot on a ball", "גלגול כף הרגל על כדור"),
            Why = new("Slow pressure on the sole of the foot.", "לחץ איטי על כף הרגל."),
            Who = new("Those whose feet are tired after running or standing. Needs a tennis ball.", "למי שכפות הרגליים שלהם עייפות אחרי ריצה או עמידה. צריך כדור טניס."),
            How =
            [
                new("Stand beside a wall, or sit, with a tennis ball under one foot.", "לעמוד ליד קיר, או לשבת, עם כדור טניס מתחת לכף רגל אחת."),
                new("Roll slowly from the heel to the toes and back.", "לגלגל לאט מהעקב לאצבעות ובחזרה."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("Don't stand on the ball with all your weight.", "לא לעמוד על הכדור עם כל המשקל."),
            MakeEasier = new("Sitting on a chair.", "בישיבה על כיסא."),
            MakeHarder = new("A little more weight on the ball.", "קצת יותר משקל על הכדור."),
        },
        new(ExerciseId.BallGlute, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, Needs = [Equipment.SmallBall],
            Name = new("Buttock on a ball, at the wall", "גלגול הישבן על כדור, ליד הקיר"),
            Why = new("Slow pressure on one small place in the buttock.", "לחץ איטי על מקום קטן אחד בישבן."),
            Who = new("Those who sit a lot and find a roller too big or too hard. Needs a tennis ball.", "למי שיושבים הרבה, והגליל גדול או קשה להם מדי. צריך כדור טניס."),
            How =
            [
                new("Stand with the back to a wall, and a tennis ball between the wall and one buttock.", "לעמוד עם הגב לקיר, וכדור טניס בין הקיר לצד אחד של הישבן."),
                new("Lean on it, and bend the knees slowly so the ball rolls.", "להישען עליו, ולכופף לאט ברכיים כדי שהכדור יתגלגל."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("On the soft part, not on a bone. If the leg tingles or goes numb, move the ball, and stop if it doesn't pass.", "על החלק הרך, לא על עצם. אם הרגל נרדמת או שיש בה זרמים, מזיזים את הכדור, ואם זה לא עובר, מפסיקים."),
            MakeEasier = new("Lean less.", "להישען פחות."),
            MakeHarder = new("Lean more.", "להישען יותר."),
        },
        new(ExerciseId.BallUpperBack, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, Needs = [Equipment.SmallBall],
            Name = new("Upper back on a ball, at the wall", "גב עליון על כדור, ליד הקיר"),
            Why = new("Slow pressure between the spine and the shoulder blade.", "לחץ איטי בין עמוד השדרה לשכמה."),
            Who = new("Those who feel the upper back after a day at a desk. Needs a tennis ball.", "למי שמרגישים את הגב העליון אחרי יום ליד שולחן. צריך כדור טניס."),
            How =
            [
                new("Stand with the back to a wall, and a tennis ball beside the spine, at the height of the shoulder blade.", "לעמוד עם הגב לקיר, וכדור טניס לצד עמוד השדרה, בגובה השכמה."),
                new("Lean on it, and bend the knees slowly so the ball rolls.", "להישען עליו, ולכופף לאט ברכיים כדי שהכדור יתגלגל."),
                new("On a tight place, stop for a few breaths.", "במקום תפוס, לעצור לכמה נשימות."),
            ],
            Watch = new("Beside the spine, never on it, and not on the neck.", "לצד עמוד השדרה, אף פעם לא עליו, ולא על הצוואר."),
            MakeEasier = new("Lean less.", "להישען פחות."),
            MakeHarder = new("Lift the arm of that side slowly while leaning.", "להרים לאט את היד של אותו צד תוך כדי."),
        },
        new(ExerciseId.HamstringStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Back of the thigh stretch", "מתיחת ירך אחורית בשכיבה"),
            Why = new("Stretches the back of the thigh while the back rests.", "מותח את הירך האחורית כשהגב נח."),
            Who = new("Those who feel the back of the thighs tight, at the end of a workout or a run.", "למי שמרגישים את הירך האחורית תפוסה, בסוף אימון או ריצה."),
            How =
            [
                new("Lie on your back with one knee bent.", "לשכב על הגב כשברך אחת כפופה."),
                new("Lift the other leg and hold behind the thigh with both hands.", "להרים את הרגל השנייה, ולהחזיק מאחורי הירך בשתי הידיים."),
                new("Straighten it slowly until a light stretch, and keep breathing.", "ליישר אותה לאט עד מתיחה קלה, ולהמשיך לנשום."),
            ],
            Watch = new("A light stretch, not pain, and without bouncing.", "מתיחה קלה, לא כאב, ובלי קפיצות."),
            MakeEasier = new("Keep the knee a little bent.", "להשאיר את הברך מעט כפופה."),
            MakeHarder = new("Straighten the other leg on the floor too.", "ליישר גם את הרגל השנייה על הרצפה."),
        },
        new(ExerciseId.ChildPose, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 45, IsTime = true, IsHeld = true,
            Name = new("Child's pose", "תנוחת הילד"),
            Why = new("A quiet stretch of the back and hips, good for an ending.", "מתיחה שקטה של הגב והאגן, מתאימה לסיום."),
            Who = new("Those who want to finish a workout calmly, and whose knees are comfortable with a deep bend.", "למי שרוצים לסיים אימון ברוגע, ונוח להם עם כיפוף עמוק של הברכיים."),
            How =
            [
                new("Kneel with the hands on the floor.", "לרדת לברכיים עם כפות הידיים על הרצפה."),
                new("Send the pelvis back to the heels and the hands far forward.", "לשלוח את האגן אחורה אל העקבים, ואת הידיים רחוק קדימה."),
                new("Rest the head and breathe slowly.", "להניח את הראש ולנשום לאט."),
            ],
            Watch = new("There is no need to reach the heels.", "לא חייבים להגיע לעקבים."),
            MakeEasier = new("A pillow between the thighs and the calves.", "כרית בין הירכיים לשוקיים."),
        },
        new(ExerciseId.RopeBeside, ExerciseGroup.Calf, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, Needs = [Equipment.Rope], Harder = ExerciseId.JumpRope,
            Name = new("Jumping with the rope at the side", "קפיצה כשהחבל בצד"),
            Why = new("Teaches the rhythm of the rope, and nobody trips.", "מלמד את הקצב של החבל, ואי אפשר להיתקל בו."),
            Who = new("Those who are new to the rope, and hop in place with ease and without pain. Needs a rope and room at the side.", "למי שמתחילים עם חבל, וכבר קופצים במקום בקלות ובלי כאב. צריך חבל ומקום בצד."),
            How =
            [
                new("Hold both handles in one hand, beside the hip.", "להחזיק את שתי הידיות ביד אחת, ליד הירך."),
                new("Turn the rope beside the body, from the wrist.", "לסובב את החבל לצד הגוף, מפרק כף היד."),
                new("Jump low each time it hits the floor. The heels don't come down.", "לקפוץ נמוך בכל פעם שהוא נוגע ברצפה. העקבים לא יורדים."),
            ],
            Watch = new("The jump goes with the sound of the rope.", "הקפיצה יחד עם הצליל של החבל."),
            MakeEasier = new("Only turn the rope, and rise on the toes instead of jumping.", "רק לסובב, ולעלות על קצות האצבעות במקום לקפוץ."),
            MakeHarder = new("Go on to jumping over the rope.", "לעבור לקפיצה מעל החבל."),
        },
        new(ExerciseId.RopeRun, ExerciseGroup.Calf, 4, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, Needs = [Equipment.Rope], Easier = ExerciseId.JumpRope, Harder = ExerciseId.RopeHighKnees,
            Name = new("Running with the rope", "ריצה קלה בחבל"),
            Why = new("Works the calves one leg at a time, in a rhythm like running.", "מפעיל את השוקיים רגל אחר רגל, בקצב שמזכיר ריצה."),
            Who = new("Those who jump rope with ease and without pain, and want variety. Needs a rope and room above the head.", "למי שכבר קופצים בחבל בקלות ובלי כאב, ורוצים גיוון. צריך חבל ומקום מעל הראש."),
            How =
            [
                new("Turn the rope from the wrists, elbows close to the body.", "לסובב את החבל מפרק כף היד, המרפקים קרובים לגוף."),
                new("With each turn, land on the other foot, as in an easy run in place.", "בכל סיבוב לנחות על הרגל השנייה, כמו ריצה קלה במקום."),
                new("Jump low. The heels don't come down to the floor, and the rope passes without touching the legs.", "קופצים נמוך. העקבים לא יורדים לרצפה, והחבל עובר בלי לגעת ברגליים."),
            ],
            Watch = new("Small steps. If the rope touches the legs, slow down.", "צעדים קטנים. אם החבל נוגע ברגליים, מאטים."),
            MakeEasier = new("Two feet together.", "שתי הרגליים יחד."),
            MakeHarder = new("Lift the knees.", "להרים את הברכיים."),
        },
        new(ExerciseId.RopeFrontBack, ExerciseGroup.Calf, 4, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, Needs = [Equipment.Rope], Easier = ExerciseId.JumpRope,
            Name = new("Rope, forward and back", "קפיצה בחבל קדימה ואחורה"),
            Why = new("Adds control: each landing is in another place.", "מוסיף שליטה: כל נחיתה במקום אחר."),
            Who = new("Those who jump rope with ease and without pain, and want variety. Needs a rope and room above the head.", "למי שכבר קופצים בחבל בקלות ובלי כאב, ורוצים גיוון. צריך חבל ומקום מעל הראש."),
            How =
            [
                new("Jump rope with both feet together.", "לקפוץ בחבל עם שתי הרגליים יחד."),
                new("One jump a little forward, and the next a little back, about the length of a foot.", "קפיצה אחת מעט קדימה, והבאה מעט אחורה, בערך אורך של כף רגל."),
                new("Jump low. The heels don't come down to the floor, and the rope passes without touching the legs.", "קופצים נמוך. העקבים לא יורדים לרצפה, והחבל עובר בלי לגעת ברגליים."),
            ],
            Watch = new("The feet move, the body stays tall.", "הרגליים זזות, והגוף נשאר זקוף."),
            MakeEasier = new("Jump in place.", "לקפוץ במקום."),
            MakeHarder = new("From side to side.", "מצד לצד."),
        },
        new(ExerciseId.RopeHighKnees, ExerciseGroup.Calf, 4, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, Needs = [Equipment.Rope], Easier = ExerciseId.RopeRun,
            Name = new("Rope with high knees", "קפיצה בחבל עם ברכיים גבוהות"),
            Why = new("Harder work for the calves and the front of the hips, and it raises the pulse quickly.", "עבודה קשה יותר לשוקיים ולקדמת הירך, והדופק עולה מהר."),
            Who = new("Those who jump rope with ease and without pain, and want variety. Needs a rope and room above the head.", "למי שכבר קופצים בחבל בקלות ובלי כאב, ורוצים גיוון. צריך חבל ומקום מעל הראש."),
            How =
            [
                new("Start running with the rope, from foot to foot.", "להתחיל בריצה קלה בחבל, מרגל לרגל."),
                new("Lift each knee towards the height of the hip.", "להרים כל ברך לכיוון גובה האגן."),
                new("Land quietly on the front of the foot, back tall.", "לנחות בשקט על החלק הקדמי של כף הרגל, בגב זקוף."),
            ],
            Watch = new("Don't lean back to lift the knees.", "לא נשענים אחורה כדי להרים ברכיים."),
            MakeEasier = new("Lower knees.", "ברכיים נמוכות יותר."),
            MakeHarder = new("A quicker rhythm.", "קצב מהיר יותר."),
        },
        new(ExerciseId.RopeOneLeg, ExerciseGroup.Calf, 5, SideRule.Halfway)
        {
            Sets = 2, Amount = 20, IsTime = true, Needs = [Equipment.Rope], Easier = ExerciseId.RopeRun,
            Name = new("Rope on one leg", "קפיצה בחבל על רגל אחת"),
            Why = new("The hardest for one calf, which carries every landing alone.", "הקשה ביותר לשוק אחת, שסופגת לבד כל נחיתה."),
            Who = new("Only those who run with the rope with ease and rise on each leg without pain. Needs a rope.", "רק למי שרצים בחבל בקלות, ועולים על כל רגל לבד בלי כאב. צריך חבל."),
            How =
            [
                new("Jump rope on one foot, the other bent behind.", "לקפוץ בחבל על רגל אחת, והשנייה כפופה מאחור."),
                new("Very low jumps, from the ankle.", "קפיצות נמוכות מאוד, מהקרסול."),
                new("Change legs in the middle.", "להחליף רגל באמצע."),
            ],
            Watch = new("Stop at any pain in the foot, ankle or calf.", "עוצרים בכל כאב בכף הרגל, בקרסול או בשוק."),
            MakeEasier = new("Two jumps on each leg in turn.", "שתי קפיצות על כל רגל לסירוגין."),
        },
        new(ExerciseId.DeadHang, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 15, IsTime = true, IsHeld = true, Needs = [Equipment.PullUpBar], Harder = ExerciseId.ScapularPull,
            Name = new("Hanging from a bar", "תלייה על מתח"),
            Why = new("Works the grip and gets the shoulders used to carrying the body.", "מחזק את האחיזה, ומרגיל את הכתפיים לשאת את הגוף."),
            Who = new("A first step towards pull-ups, for those whose shoulders are comfortable over the head. Needs a firm bar.", "צעד ראשון בדרך למתח, למי שנוח להם עם ידיים מעל הראש. צריך מוט מתח יציב."),
            How =
            [
                new("Hold the bar a little wider than the shoulders, thumbs around it.", "לאחוז במוט קצת יותר רחב מהכתפיים, והאגודל סביב המוט."),
                new("Bend the knees until the feet leave the floor, and hang with straight arms.", "לכופף ברכיים עד שהרגליים עוזבות את הרצפה, ולהיתלות בידיים ישרות."),
                new("Keep the shoulders a little away from the ears, and breathe.", "להרחיק מעט את הכתפיים מהאוזניים, ולנשום."),
                new("Put the feet on the floor or on a step at the end. Don't jump down.", "בסוף מניחים רגליים על הרצפה או על מדרגה. לא קופצים למטה."),
            ],
            Watch = new("The body stays still and doesn't swing.", "הגוף יציב ולא מתנדנד."),
            MakeEasier = new("Leave the toes on the floor, to carry part of the weight.", "להשאיר את קצות האצבעות על הרצפה, שיישאו חלק מהמשקל."),
            MakeHarder = new("Hang a few seconds longer.", "להיתלות עוד כמה שניות."),
        },
        new(ExerciseId.ScapularPull, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 6, Needs = [Equipment.PullUpBar], Easier = ExerciseId.DeadHang, Harder = ExerciseId.NegativePullUp,
            Name = new("Shoulder pulls on a bar", "הורדת השכמות, בתלייה על מוט"),
            Why = new("Teaches the first part of a pull-up: the shoulder blades go down and back.", "מלמד את החלק הראשון של המתח: השכמות יורדות ונאספות."),
            Who = new("Those who hang for 15 seconds with ease. Needs a firm bar.", "למי שנתלים 15 שניות בקלות. צריך מוט מתח יציב."),
            How =
            [
                new("Hang from the bar with straight arms.", "להיתלות על המוט בידיים ישרות."),
                new("Without bending the elbows, pull the shoulders down, away from the ears. The body rises a little.", "בלי לכופף מרפקים, למשוך את הכתפיים למטה, הרחק מהאוזניים. הגוף עולה מעט."),
                new("Go back down slowly to the hang.", "לחזור לאט לתלייה."),
            ],
            Watch = new("A small movement, only a few centimetres, and the arms stay straight.", "תנועה קטנה, כמה סנטימטרים בלבד, והידיים נשארות ישרות."),
            MakeEasier = new("Toes on the floor.", "קצות האצבעות על הרצפה."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.LowBarRow, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.ParallelBars], Easier = ExerciseId.PronePull, Harder = ExerciseId.NegativePullUp,
            Name = new("Row under a low bar", "משיכה מתחת למוט נמוך"),
            Why = new("Works the back and the front of the arms, with part of the weight on the feet.", "מחזק את הגב ואת היד הקדמית, כשחלק מהמשקל על הרגליים."),
            Who = new("Those who can't do a pull-up yet, and also those who can. Needs a low firm bar, or one of the parallel bars.", "למי שעוד לא עושים מתח, וגם למי שכן. צריך מוט נמוך ויציב, או אחד המוטות של המקבילים."),
            How =
            [
                new("Hold the bar and walk the feet forward until you lean back under it, with straight arms.", "לאחוז במוט ולצעוד קדימה, עד שנשענים אחורה מתחתיו בידיים ישרות."),
                new("Body in one line, heels on the floor.", "הגוף בקו אחד, והעקבים על הרצפה."),
                new("Pull the chest to the bar, elbows close to the body.", "למשוך את החזה אל המוט, והמרפקים קרובים לגוף."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The pelvis doesn't sink.", "האגן לא שוקע."),
            MakeEasier = new("Stand more upright, or bend the knees.", "לעמוד זקוף יותר, או לכופף ברכיים."),
            MakeHarder = new("Walk the feet further forward.", "להרחיק את הרגליים קדימה."),
        },
        new(ExerciseId.NegativePullUp, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 3, Amount = 3, Needs = [Equipment.PullUpBar], Easier = ExerciseId.LowBarRow, Harder = ExerciseId.ChinUp,
            Name = new("Slow way down from a pull-up", "ירידה איטית ממתח"),
            Why = new("The way down is the part most people can do first, and it builds the strength for a whole pull-up.", "הירידה היא החלק שמצליחים בו קודם, והיא בונה את הכוח למתח מלא."),
            Who = new("Those who row under a bar with ease, and can't do a pull-up yet. Needs a firm bar and something firm to step up on.", "למי שהמשיכה מתחת למוט קלה להם, ועוד לא עושים מתח. צריך מוט יציב, ומשהו יציב לעלות עליו."),
            How =
            [
                new("Step up on a bench or a step until the chin is over the bar.", "לעלות על ספסל או מדרגה, עד שהסנטר מעל המוט."),
                new("Take the feet off, and go down as slowly as you can, about 3 to 5 seconds.", "להוריד את הרגליים מהספסל, ולרדת הכי לאט שאפשר, בערך 3 עד 5 שניות."),
                new("When the arms are straight, step up again. Don't pull up.", "כשהידיים ישרות, עולים שוב על הספסל. לא מושכים למעלה."),
            ],
            Watch = new("The whole way down is slow, also the end. No sudden drop.", "כל הירידה איטית, גם בסוף. בלי נפילה פתאומית."),
            MakeEasier = new("Keep one foot on the bench to help.", "להשאיר רגל אחת על הספסל, שתעזור."),
            MakeHarder = new("Go down in 5 to 8 seconds.", "לרדת ב-5 עד 8 שניות."),
        },
        new(ExerciseId.ChinUp, ExerciseGroup.Upper, 5, SideRule.None)
        {
            Sets = 3, Amount = 4, Needs = [Equipment.PullUpBar], Easier = ExerciseId.NegativePullUp, Harder = ExerciseId.PullUp,
            Name = new("Chin-up, palms towards you", "מתח באחיזה הפוכה"),
            Why = new("Works the back and the front of the arms.", "מחזק את הגב ואת היד הקדמית."),
            Who = new("Those who go down slowly from a pull-up three times with ease. For many it is a little easier than an ordinary pull-up. Needs a firm bar.", "למי שיורדים לאט ממתח שלוש פעמים בקלות. להרבה אנשים זה קצת יותר קל ממתח רגיל. צריך מוט יציב."),
            How =
            [
                new("Hold the bar at the width of the shoulders, palms towards you.", "לאחוז במוט ברוחב הכתפיים, וכפות הידיים אליכם."),
                new("Pull the shoulders down, and then the elbows, until the chin is over the bar.", "למשוך את הכתפיים למטה ואז את המרפקים, עד שהסנטר מעל המוט."),
                new("Go down slowly until the arms are straight.", "לרדת לאט עד שהידיים ישרות."),
            ],
            Watch = new("No swinging and no kicking with the legs.", "בלי תנופה ובלי בעיטות."),
            MakeEasier = new("A foot on a bench helps on the way up.", "רגל על ספסל עוזרת בעלייה."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.PullUp, ExerciseGroup.Upper, 5, SideRule.None)
        {
            Sets = 3, Amount = 3, Needs = [Equipment.PullUpBar], Easier = ExerciseId.ChinUp,
            Name = new("Pull-up", "מתח"),
            Why = new("Works the back, the arms and the grip, with the weight of the whole body.", "מחזק את הגב, הידיים והאחיזה, עם כל משקל הגוף."),
            Who = new("Those who do a few chin-ups with ease. Needs a firm bar.", "למי שעושים כמה עליות מתח באחיזה הפוכה בקלות. צריך מוט יציב."),
            How =
            [
                new("Hold the bar a little wider than the shoulders, palms away from you.", "לאחוז במוט קצת יותר רחב מהכתפיים, וכפות הידיים הרחק מכם."),
                new("Pull the shoulders down, and then the elbows towards the ribs, until the chin is over the bar.", "למשוך את הכתפיים למטה, ואז את המרפקים אל הצלעות, עד שהסנטר מעל המוט."),
                new("Go down slowly until the arms are straight.", "לרדת לאט עד שהידיים ישרות."),
            ],
            Watch = new("Stop one repetition before the form breaks.", "עוצרים חזרה אחת לפני שהתנועה מתקלקלת."),
            MakeEasier = new("Only the slow way down, or a foot on a bench.", "רק ירידה איטית, או רגל על ספסל."),
            MakeHarder = new("Go down in 4 seconds.", "לרדת ב-4 שניות."),
        },
        new(ExerciseId.HangingKneeRaise, ExerciseGroup.Core, 4, SideRule.None)
        {
            Sets = 2, Amount = 6, Needs = [Equipment.PullUpBar], Easier = ExerciseId.SupportKneeRaise,
            Name = new("Knee raises, hanging", "הרמת ברכיים בתלייה"),
            Why = new("Works the belly, the front of the hips and the grip.", "מפעיל את הבטן, את קדמת הירך ואת האחיזה."),
            Who = new("Those who hang for 20 seconds with ease. Needs a firm bar.", "למי שנתלים 20 שניות בקלות. צריך מוט מתח יציב."),
            How =
            [
                new("Hang from the bar, shoulders a little away from the ears.", "להיתלות על המוט, והכתפיים מעט רחוקות מהאוזניים."),
                new("Lift both knees to the height of the hips, and round the lower back a little at the end.", "להרים את שתי הברכיים לגובה האגן, ובסוף לעגל מעט את הגב התחתון."),
                new("Go down slowly and wait until the body is still.", "לרדת לאט, ולחכות שהגוף יתייצב."),
            ],
            Watch = new("No swinging: a slow way down stops it.", "בלי תנופה: ירידה איטית עוצרת אותה."),
            MakeEasier = new("One knee at a time.", "ברך אחת בכל פעם."),
            MakeHarder = new("Legs straighter.", "רגליים ישרות יותר."),
        },
        new(ExerciseId.BarSupport, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 15, IsTime = true, IsHeld = true, Needs = [Equipment.ParallelBars], Harder = ExerciseId.NegativeDip,
            Name = new("Holding yourself on parallel bars", "החזקה על מקבילים"),
            Why = new("Gets the arms and the shoulders used to carrying the whole body.", "מרגיל את הידיים והכתפיים לשאת את כל הגוף."),
            Who = new("A first step towards dips. Needs firm parallel bars.", "צעד ראשון בדרך למקבילים. צריך מקבילים יציבים."),
            How =
            [
                new("Stand between the bars and hold one in each hand.", "לעמוד בין המוטות ולאחוז אחד בכל יד."),
                new("Push down until the arms are straight and the feet leave the floor.", "לדחוף למטה עד שהידיים ישרות והרגליים באוויר."),
                new("Shoulders away from the ears, back tall, and breathe.", "כתפיים רחוקות מהאוזניים, גב זקוף, ולנשום."),
                new("Put the feet on the floor or on a step at the end. Don't jump down.", "בסוף מניחים רגליים על הרצפה או על מדרגה. לא קופצים למטה."),
            ],
            Watch = new("The shoulders don't climb up to the ears.", "הכתפיים לא עולות לאוזניים."),
            MakeEasier = new("Toes on the floor, to carry part of the weight.", "קצות האצבעות על הרצפה, שיישאו חלק מהמשקל."),
            MakeHarder = new("Bend the knees and lift them a little.", "לכופף ברכיים ולהרים אותן מעט."),
        },
        new(ExerciseId.NegativeDip, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 3, Amount = 4, Needs = [Equipment.ParallelBars], Easier = ExerciseId.BarSupport, Harder = ExerciseId.Dip,
            Name = new("Slow way down on parallel bars", "ירידה איטית במקבילים"),
            Why = new("Builds the strength for a whole dip: the chest, the shoulders and the back of the arms.", "בונה את הכוח למקבילים מלאים: חזה, כתפיים ויד אחורית."),
            Who = new("Those who hold themselves on the bars for 20 seconds and do push-ups. Not with a painful shoulder. Needs firm parallel bars.", "למי שמחזיקים את עצמם על המוטות 20 שניות ועושים שכיבות סמיכה. לא עם כתף כואבת. צריך מקבילים יציבים."),
            How =
            [
                new("Get up to straight arms with the help of the feet.", "לעלות לידיים ישרות בעזרת הרגליים."),
                new("Lean forward a little, and go down slowly, about 3 to 5 seconds.", "להישען מעט קדימה, ולרדת לאט, בערך 3 עד 5 שניות."),
                new("Stop when the elbows are at a right angle, put the feet down and go up with their help.", "לעצור כשהמרפקים בזווית ישרה, להניח רגליים ולעלות בעזרתן."),
            ],
            Watch = new("No deeper than a right angle at the elbows.", "לא יורדים מתחת לזווית ישרה במרפקים."),
            MakeEasier = new("Feet on the floor all the way.", "הרגליים על הרצפה כל הדרך."),
            MakeHarder = new("Go down in 5 to 8 seconds.", "לרדת ב-5 עד 8 שניות."),
        },
        new(ExerciseId.Dip, ExerciseGroup.Upper, 5, SideRule.None)
        {
            Sets = 3, Amount = 4, Needs = [Equipment.ParallelBars], Easier = ExerciseId.NegativeDip,
            Name = new("Dips on parallel bars", "מקבילים"),
            Why = new("Works the chest, the shoulders and the back of the arms, with the weight of the whole body.", "מחזק את החזה, הכתפיים והיד האחורית, עם כל משקל הגוף."),
            Who = new("Those who go down slowly on the bars with ease. Not with a painful shoulder. Needs firm parallel bars.", "למי שיורדים לאט במקבילים בקלות. לא עם כתף כואבת. צריך מקבילים יציבים."),
            How =
            [
                new("Hold yourself on straight arms, shoulders away from the ears.", "להחזיק את הגוף בידיים ישרות, וכתפיים רחוקות מהאוזניים."),
                new("Lean forward a little, and go down until the elbows are at a right angle.", "להישען מעט קדימה, ולרדת עד שהמרפקים בזווית ישרה."),
                new("Push the bars down and come up.", "לדחוף את המוטות למטה ולעלות."),
            ],
            Watch = new("No deeper than a right angle, and no swinging.", "לא יורדים מתחת לזווית ישרה, ובלי תנופה."),
            MakeEasier = new("A foot on the floor or on a bench helps on the way up.", "רגל על הרצפה או על ספסל עוזרת בעלייה."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.SupportKneeRaise, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.ParallelBars], Harder = ExerciseId.HangingKneeRaise,
            Name = new("Knee raises on parallel bars", "הרמת ברכיים על מקבילים"),
            Why = new("Works the belly and the front of the hips, while the arms hold the body.", "מפעיל את הבטן ואת קדמת הירך, כשהידיים מחזיקות את הגוף."),
            Who = new("Those who hold themselves on the bars for 20 seconds with ease. Needs firm parallel bars.", "למי שמחזיקים את עצמם על המוטות 20 שניות בקלות. צריך מקבילים יציבים."),
            How =
            [
                new("Hold yourself on straight arms between the bars.", "להחזיק את הגוף בידיים ישרות בין המוטות."),
                new("Lift both knees to the height of the hips.", "להרים את שתי הברכיים לגובה האגן."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The shoulders stay away from the ears.", "הכתפיים נשארות רחוקות מהאוזניים."),
            MakeEasier = new("One knee at a time.", "ברך אחת בכל פעם."),
            MakeHarder = new("Legs straighter.", "רגליים ישרות יותר."),
        },
        new(ExerciseId.BenchPushUp, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Bench], Easier = ExerciseId.WallPushUp, Harder = ExerciseId.PushUp,
            Name = new("Push-up with hands on a bench", "שכיבות סמיכה על ספסל"),
            Why = new("Works the chest, the shoulders and the back of the arms, with less weight than on the floor.", "מחזק את החזה, הכתפיים והיד האחורית, עם פחות משקל מאשר על הרצפה."),
            Who = new("Those who find the wall easy and the floor hard. Needs a firm bench.", "למי שהקיר קל להם והרצפה עוד קשה. צריך ספסל יציב."),
            How =
            [
                new("Hands on the edge of the bench, a little wider than the shoulders, and the feet back.", "כפות הידיים על שפת הספסל, קצת יותר רחב מהכתפיים, והרגליים אחורה."),
                new("Go down in one straight line until the chest is close to the bench.", "לרדת בקו ישר אחד, עד שהחזה קרוב לספסל."),
                new("Push and come up.", "לדחוף ולעלות."),
            ],
            Watch = new("The pelvis doesn't sink.", "האגן לא שוקע."),
            MakeEasier = new("On something higher, such as a rail or a wall.", "על משהו גבוה יותר, כמו מעקה או קיר."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.BenchStepUp, ExerciseGroup.Legs, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 8, Needs = [Equipment.Bench], Easier = ExerciseId.StepUp,
            Name = new("Step-up on a bench", "עלייה על ספסל"),
            Why = new("Works the thigh and the buttock, one leg at a time.", "מחזק את הירך והישבן, כל רגל לבד."),
            Who = new("Those who climb stairs with ease and without knee pain. Needs a firm bench, not higher than the knee.", "למי שעולים במדרגות בקלות ובלי כאב בברך. צריך ספסל יציב, לא גבוה מהברך."),
            How =
            [
                new("Put one whole foot on the bench.", "להניח כף רגל שלמה על הספסל."),
                new("Push through its heel and come up to stand.", "לדחוף דרך העקב שלה, ולעלות לעמידה."),
                new("Go down slowly with the other foot. The first one stays on the bench.", "לרדת לאט עם הרגל השנייה. הראשונה נשארת על הספסל."),
                new("Change legs in the middle.", "להחליף רגל באמצע."),
            ],
            Watch = new("The knee points where the toes point, and the lower foot doesn't push off.", "הברך בכיוון האצבעות, והרגל התחתונה לא דוחפת."),
            MakeEasier = new("On a lower step.", "על מדרגה נמוכה יותר."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.ChestStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Chest stretch at a wall", "מתיחת חזה ליד הקיר"),
            Why = new("Stretches the chest and the front of the shoulder.", "מותח את החזה ואת קדמת הכתף."),
            Who = new("Those who sit a lot with the arms in front of them. Needs a wall or a door frame.", "למי שיושבים הרבה עם הידיים לפנים. צריך קיר או משקוף."),
            How =
            [
                new("Stand beside a wall, with the forearm on it and the elbow at the height of the shoulder.", "לעמוד לצד קיר, עם האמה עליו והמרפק בגובה הכתף."),
                new("Turn the chest slowly away from the wall, until a light stretch in the chest.", "לסובב לאט את החזה הרחק מהקיר, עד מתיחה קלה בחזה."),
                new("Stay there and keep breathing. Change sides in the middle.", "להישאר שם ולהמשיך לנשום. באמצע מחליפים צד."),
            ],
            Watch = new("A light stretch in the chest, not pain in the shoulder. If the hand tingles, turn less.", "מתיחה קלה בחזה, לא כאב בכתף. אם מרגישים נימול ביד, מסתובבים פחות."),
            MakeEasier = new("The elbow a little lower than the shoulder.", "המרפק קצת יותר נמוך מהכתף."),
            MakeHarder = new("A small step forward with the leg that is near the wall.", "צעד קטן קדימה עם הרגל שקרובה לקיר."),
        },
        new(ExerciseId.BackRotation, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 8,
            Name = new("Upper back turn on all fours", "סיבוב גב עליון על שש"),
            Why = new("Turns the upper back through its range.", "מסובב את הגב העליון לכל הטווח שלו."),
            Who = new("Those who sit a lot, or feel stiff when they turn. The knees need something soft.", "למי שיושבים הרבה, או מרגישים נוקשות בסיבוב. צריך משהו רך מתחת לברכיים."),
            How =
            [
                new("On hands and knees, hands under the shoulders.", "על ידיים וברכיים, הידיים מתחת לכתפיים."),
                new("Pass one hand a little under the body.", "להעביר יד אחת קצת מתחת לגוף."),
                new("Open it to the side and up to the ceiling, and let the chest and the eyes follow it.", "לפתוח אותה הצידה ולמעלה אל התקרה, כשהחזה והמבט הולכים אחריה."),
                new("Go back slowly. Change sides in the middle.", "לחזור לאט. באמצע מחליפים צד."),
            ],
            Watch = new("The pelvis stays in place, and the turn comes from the chest.", "האגן נשאר במקום, והסיבוב בא מהחזה."),
            MakeEasier = new("The hand behind the head, and only the elbow opens.", "היד מאחורי הראש, ורק המרפק נפתח."),
            MakeHarder = new("Stay at the top for two breaths.", "להישאר למעלה לשתי נשימות."),
        },
        new(ExerciseId.WallSlide, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 2, Amount = 10,
            Name = new("Arms up a wall", "החלקת ידיים על הקיר"),
            Why = new("Moves the shoulders through their range, up and down.", "מניע את הכתפיים לכל הטווח, למעלה ולמטה."),
            Who = new("Those who want to loosen the shoulders after sitting, or before an upper body workout. Needs a wall.", "למי שרוצים לשחרר את הכתפיים אחרי ישיבה, או לפני אימון גוף עליון. צריך קיר."),
            How =
            [
                new("Stand facing a wall, with both forearms on it.", "לעמוד מול קיר, עם שתי האמות עליו."),
                new("Slide the arms slowly up, as far as is comfortable.", "להחליק את הידיים לאט למעלה, עד כמה שנוח."),
                new("Slide them slowly back down.", "להחליק לאט בחזרה למטה."),
            ],
            Watch = new("The lower back doesn't arch, and the movement stops before pain.", "לא להקשית את הגב התחתון, ולעצור לפני כאב."),
            MakeEasier = new("Go up only half the way.", "לעלות רק חצי מהדרך."),
            MakeHarder = new("At the top, lift the hands off the wall for a moment.", "למעלה, להרחיק לרגע את כפות הידיים מהקיר."),
        },
        new(ExerciseId.SideStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Standing side stretch", "מתיחת צד הגוף בעמידה"),
            Why = new("Stretches the side of the body, from the hip to the arm.", "מותח את צד הגוף, מהאגן ועד היד."),
            Who = new("Those who want a short break from sitting. Nothing is needed.", "למי שרוצים הפסקה קצרה מישיבה. לא צריך שום דבר."),
            How =
            [
                new("Stand with the feet as wide as the hips, and one hand on the hip.", "לעמוד ברוחב האגן, עם יד אחת על המותן."),
                new("Lift the other arm over the head.", "להרים את היד השנייה מעל הראש."),
                new("Bend slowly to the side of the hand on the hip, until a light stretch, and stay there.", "להטות לאט את הגוף לצד של היד שעל המותן, עד מתיחה קלה, ולהישאר שם."),
            ],
            Watch = new("Only to the side, not forward. The weight stays on both feet.", "רק הצידה, לא קדימה. המשקל נשאר על שתי הרגליים."),
            MakeEasier = new("A smaller bend.", "הטיה קטנה יותר."),
            MakeHarder = new("Reach further with the upper hand on each breath out.", "להושיט את היד העליונה עוד קצת בכל נשיפה."),
        },
        new(ExerciseId.InnerThighStretch, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 2, Amount = 45, IsTime = true, IsHeld = true,
            Name = new("Inner thigh stretch, sitting", "מתיחת מפשעה בישיבה"),
            Why = new("Stretches the inner side of both thighs.", "מותח את הצד הפנימי של שתי הירכיים."),
            Who = new("Those who feel tight when they open the legs to the sides.", "למי שמרגישים מתיחות כשפותחים את הרגליים לצדדים."),
            How =
            [
                new("Sit on the floor with the soles of the feet together and the knees out.", "לשבת על הרצפה, כפות הרגליים צמודות זו לזו והברכיים לצדדים."),
                new("Hold the feet and sit tall.", "לאחוז בכפות הרגליים ולשבת זקוף."),
                new("Lean a little forward with a long back, until a light stretch, and stay there.", "להישען מעט קדימה בגב ארוך, עד מתיחה קלה, ולהישאר שם."),
            ],
            Watch = new("Don't push the knees down and don't bounce.", "לא לוחצים על הברכיים למטה ולא קופצים."),
            MakeEasier = new("Sit on a folded blanket, with the feet further from the body.", "לשבת על שמיכה מקופלת, וכפות הרגליים רחוקות יותר מהגוף."),
            MakeHarder = new("The feet closer to the body.", "כפות הרגליים קרובות יותר לגוף."),
        },
        new(ExerciseId.GluteStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Buttock stretch, lying", "מתיחת ישבן בשכיבה"),
            Why = new("Stretches the buttock while the back rests.", "מותח את הישבן כשהגב נח."),
            Who = new("Those who sit a lot, or feel the buttocks after a run.", "למי שיושבים הרבה, או מרגישים את הישבן אחרי ריצה."),
            How =
            [
                new("Lie on your back with the knees bent, and put one ankle on the other thigh.", "לשכב על הגב בברכיים כפופות, ולהניח קרסול אחד על הירך השנייה."),
                new("Hold behind the lower thigh with both hands.", "לאחוז בשתי הידיים מאחורי הירך התחתונה."),
                new("Bring it slowly to the chest until a light stretch in the buttock, and stay there.", "לקרב אותה לאט לחזה, עד מתיחה קלה בישבן, ולהישאר שם."),
            ],
            Watch = new("The stretch is in the buttock. If you feel it in the knee, bring the leg less close.", "המתיחה היא בישבן. אם מרגישים אותה בברך, מקרבים פחות."),
            MakeEasier = new("Leave the other foot on the floor.", "להשאיר את כף הרגל השנייה על הרצפה."),
            MakeHarder = new("Bring the thigh a little closer on each breath out.", "לקרב את הירך עוד קצת בכל נשיפה."),
        },
        new(ExerciseId.ThighFrontStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Front of the thigh stretch, standing", "מתיחת ירך קדמית בעמידה"),
            Why = new("Stretches the front of the thigh.", "מותח את הירך הקדמית."),
            Who = new("Those who feel the front of the thighs after running, stairs or squats. Needs a wall to hold.", "למי שמרגישים את הירך הקדמית אחרי ריצה, מדרגות או סקוואטים. צריך קיר להישען עליו."),
            How =
            [
                new("Stand on one leg, with a hand on a wall.", "לעמוד על רגל אחת, עם יד על הקיר."),
                new("Bend the other knee and hold the foot behind you.", "לכופף את הברך השנייה, ולאחוז בכף הרגל מאחור."),
                new("Bring the heel toward the buttock until a light stretch, and stay there.", "לקרב את העקב לישבן עד מתיחה קלה, ולהישאר שם."),
            ],
            Watch = new("The knees stay side by side, and the lower back doesn't arch.", "הברכיים נשארות זו ליד זו. לא להקשית את הגב התחתון."),
            MakeEasier = new("Hold the trouser leg or a towel around the foot.", "לאחוז במכנס, או במגבת שמסביב לכף הרגל."),
            MakeHarder = new("Squeeze the buttock of the leg that is stretched.", "לכווץ את הישבן של הרגל הנמתחת."),
        },
        new(ExerciseId.CalfStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Calf stretch at a wall", "מתיחת שוק מול הקיר"),
            Why = new("Stretches the calf of the back leg.", "מותח את השוק של הרגל האחורית."),
            Who = new("Those whose calves feel tight after running, walking or standing. Needs a wall.", "למי שמרגישים את השוקיים תפוסות אחרי ריצה, הליכה או עמידה. צריך קיר."),
            How =
            [
                new("Stand facing a wall with both hands on it, and take a long step back with one leg.", "לעמוד מול קיר עם שתי הידיים עליו, ולקחת צעד גדול אחורה עם רגל אחת."),
                new("The back leg is straight, with its heel on the floor.", "הרגל האחורית ישרה, והעקב שלה על הרצפה."),
                new("Bend the front knee and move the body forward until a light stretch in the calf, and stay there.", "לכופף את הברך הקדמית ולהזיז את הגוף קדימה, עד מתיחה קלה בשוק, ולהישאר שם."),
            ],
            Watch = new("The back heel stays down, and its toes point to the wall.", "העקב האחורי נשאר למטה, והאצבעות פונות אל הקיר."),
            MakeEasier = new("A shorter step.", "צעד קצר יותר."),
            MakeHarder = new("Bend the back knee a little too, with the heel down.", "לכופף קצת גם את הברך האחורית, כשהעקב למטה."),
        },
        new(ExerciseId.MarchInPlace, ExerciseGroup.Mobility, 1, SideRule.None)
        {
            Sets = 1, Amount = 40, IsTime = true, Harder = ExerciseId.JogInPlace,
            Name = new("Marching in place", "צעידה במקום"),
            Why = new("An easy start: the hips and the arms move, and the pulse begins to rise.", "התחלה קלה: האגן והידיים זזים, והדופק מתחיל לעלות."),
            Who = new("Almost anyone, before a run or any other workout.", "כמעט לכל אחד, לפני ריצה או לפני כל אימון אחר."),
            How =
            [
                new("Stand tall, with the elbows bent.", "לעמוד זקוף, עם מרפקים כפופים."),
                new("Lift one knee, and swing the opposite arm forward.", "להרים ברך אחת, ולהניע קדימה את היד הנגדית."),
                new("Put the foot down quietly and change legs.", "להניח את כף הרגל בשקט ולהחליף רגל."),
            ],
            Watch = new("The back stays tall. There is no need to lift the knee above the hip.", "הגב נשאר זקוף. אין צורך להרים את הברך מעל גובה האגן."),
            MakeEasier = new("Lower knees, with a hand on a wall.", "ברכיים נמוכות יותר, עם יד על קיר."),
            MakeHarder = new("A quicker rhythm.", "קצב מהיר יותר."),
        },
        new(ExerciseId.JogInPlace, ExerciseGroup.Calf, 2, SideRule.None)
        {
            Sets = 1, Amount = 40, IsTime = true, Easier = ExerciseId.MarchInPlace, Harder = ExerciseId.HighKnees,
            Name = new("Easy run in place", "ריצה קלה במקום"),
            Why = new("Warms the legs up with small, light steps.", "מחמם את הרגליים בצעדים קטנים וקלים."),
            Who = new("Those who walk and climb stairs without pain, before a run or a workout.", "למי שהולכים ועולים במדרגות בלי כאב, לפני ריצה או אימון."),
            How =
            [
                new("Run in place with small steps, the feet close to the floor.", "לרוץ במקום בצעדים קטנים, כשכפות הרגליים קרובות לרצפה."),
                new("Bent elbows, loose shoulders and hands.", "מרפקים כפופים, כתפיים וידיים רפויות."),
                new("Land quietly under the body, with soft knees.", "לנחות בשקט מתחת לגוף, בברכיים רכות."),
            ],
            Watch = new("Slow enough to talk. If a landing hurts, go back to marching.", "לאט, כך שאפשר לדבר. אם הנחיתה כואבת, חוזרים לצעידה."),
            MakeEasier = new("Marching in place.", "צעידה במקום."),
            MakeHarder = new("Quicker small steps, just as quiet.", "צעדים קטנים ומהירים יותר, שקטים באותה מידה."),
        },
        new(ExerciseId.ButtKicks, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 1, Amount = 30, IsTime = true, Easier = ExerciseId.JogInPlace,
            Name = new("Run with heels to the buttocks", "ריצה עם עקבים לכיוון הישבן"),
            Why = new("Bends the knees quickly, and moves the front of the thigh.", "מכופף את הברכיים מהר, ומניע את הירך הקדמית."),
            Who = new("Those who run in place with ease and without knee pain.", "למי שרצים במקום בקלות ובלי כאב בברך."),
            How =
            [
                new("Start with an easy run in place.", "להתחיל בריצה קלה במקום."),
                new("Bring each heel up behind, toward the buttock.", "להרים את העקבים מאחור, רגל אחרי רגל, לכיוון הישבן."),
                new("Land quietly on the front of the foot.", "לנחות בשקט על החלק הקדמי של כף הרגל."),
            ],
            Watch = new("The heel doesn't have to touch. The knees point down, and the back doesn't arch.", "העקבים לא חייבים לגעת. הברכיים פונות למטה, ולא להקשית את הגב."),
            MakeEasier = new("One heel at a time, walking.", "עקב אחד בכל פעם, בהליכה."),
            MakeHarder = new("A quicker rhythm.", "קצב מהיר יותר."),
        },
        new(ExerciseId.HighKnees, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 1, Amount = 20, IsTime = true, Easier = ExerciseId.JogInPlace, Harder = ExerciseId.RopeHighKnees,
            Name = new("Run with high knees", "ריצה עם ברכיים גבוהות"),
            Why = new("Works the front of the hips and the calves, and raises the pulse quickly.", "עובד על קדמת האגן והשוקיים, והדופק עולה מהר."),
            Who = new("Those who run in place with ease and without pain.", "למי שרצים במקום בקלות ובלי כאב."),
            How =
            [
                new("Start with an easy run in place.", "להתחיל בריצה קלה במקום."),
                new("Lift each knee towards the height of the hip, and swing the opposite arm.", "להרים כל ברך לכיוון גובה האגן, ולהניע את היד הנגדית."),
                new("Land quietly on the front of the foot.", "לנחות בשקט על החלק הקדמי של כף הרגל."),
            ],
            Watch = new("Don't lean back to lift the knees. Lower knees are better than a bent back.", "לא נשענים אחורה כדי להרים ברכיים. עדיף ברכיים נמוכות יותר מגב כפוף."),
            MakeEasier = new("Marching with high knees, without a jump.", "צעידה עם ברכיים גבוהות, בלי קפיצה."),
            MakeHarder = new("A quicker rhythm.", "קצב מהיר יותר."),
        },
        new(ExerciseId.SkipInPlace, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 1, Amount = 30, IsTime = true, Easier = ExerciseId.MarchInPlace,
            Name = new("Skips with a knee lift", "דילוגים עם הרמת ברך"),
            Why = new("Practises rhythm, and a light push from the front of the foot.", "מתרגל קצב ודחיפה קלה מקדמת כף הרגל."),
            Who = new("Those who run in place with ease and without pain.", "למי שרצים במקום בקלות ובלי כאב."),
            How =
            [
                new("Start by marching in place.", "להתחיל בצעידה במקום."),
                new("With each knee that goes up, make a small jump on the other foot.", "עם כל ברך שעולה, לעשות קפיצה קטנה על הרגל השנייה."),
                new("Land quietly and change legs. The opposite arm swings forward.", "לנחות בשקט ולהחליף רגל. היד הנגדית זזה קדימה."),
            ],
            Watch = new("A small jump is enough. The rhythm matters more than the height.", "מספיקה קפיצה קטנה. הקצב חשוב יותר מהגובה."),
            MakeEasier = new("Marching, and only rising on the toes in place of the jump.", "צעידה, ובמקום הקפיצה רק לעלות על האצבעות."),
            MakeHarder = new("Move slowly forward while skipping.", "להתקדם לאט תוך כדי דילוג."),
        },
        new(ExerciseId.NarrowPushUp, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 3, Amount = 6, Easier = ExerciseId.PushUp,
            Name = new("Narrow push-up", "שכיבות סמיכה צרות"),
            Why = new("Works the back of the arms more than an ordinary push-up, and the chest and shoulders too.", "מחזק את היד האחורית יותר משכיבת סמיכה רגילה, וגם את החזה והכתפיים."),
            Who = new("Those who do ordinary push-ups with ease.", "למי ששכיבות סמיכה רגילות כבר קלות להם."),
            How =
            [
                new("Hands on the floor right under the shoulders, legs straight, on the toes.", "כפות הידיים על הרצפה, בדיוק מתחת לכתפיים, ורגליים ישרות על האצבעות."),
                new("Go down in one straight line, with the elbows close to the ribs.", "לרדת בקו ישר אחד, עם מרפקים קרובים לצלעות."),
                new("Push the floor and come up.", "לדחוף את הרצפה ולעלות."),
            ],
            Watch = new("The elbows go back and not out to the sides.", "המרפקים הולכים אחורה, ולא לצדדים."),
            MakeEasier = new("On the knees.", "על הברכיים."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.FeetUpPushUp, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 3, Amount = 6, Needs = [Equipment.Chair], Easier = ExerciseId.PushUp,
            Name = new("Push-up with the feet on a chair", "שכיבות סמיכה עם רגליים על כיסא"),
            Why = new("Works the chest, the shoulders and the back of the arms, with more weight on the hands than on the floor.", "מחזק את החזה, הכתפיים והיד האחורית, עם יותר משקל על הידיים מאשר על הרצפה."),
            Who = new("Those who do full push-ups with ease. Needs a chair that doesn't move, against a wall.", "למי ששכיבות סמיכה מלאות קלות להם. צריך כיסא יציב, צמוד לקיר."),
            How =
            [
                new("Hands on the floor a little wider than the shoulders, and the feet on the seat, one after the other.", "כפות הידיים על הרצפה, קצת יותר רחב מהכתפיים, ומעלים את הרגליים על המושב, אחת אחרי השנייה."),
                new("Go down in one straight line, until the face is close to the floor.", "לרדת בקו ישר אחד, עד שהפנים קרובות לרצפה."),
                new("Push the floor and come up.", "לדחוף את הרצפה ולעלות."),
            ],
            Watch = new("The lower back doesn't sink.", "הגב התחתון לא שוקע."),
            MakeEasier = new("Feet on a low step, or on the floor.", "רגליים על מדרגה נמוכה, או על הרצפה."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.PlankUpDown, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 2, Amount = 6, Easier = ExerciseId.ShoulderTap,
            Name = new("Plank, down and up", "פלאנק יורד ועולה"),
            Why = new("Works the back of the arms, the shoulders and the belly, which keeps the body steady.", "מפעיל את היד האחורית, את הכתפיים ואת הבטן, ששומרת על גוף יציב."),
            Who = new("Those who hold a plank with ease.", "למי שמחזיקים פלאנק בקלות."),
            How =
            [
                new("Stand on the hands and toes, hands under the shoulders and feet wide.", "לעמוד על כפות הידיים והאצבעות, ידיים מתחת לכתפיים ורגליים בפיסוק."),
                new("Go down to the forearms, one arm after the other.", "לרדת לאמות, יד אחרי יד."),
                new("Come back up to the hands, one after the other. Change the arm that begins.", "לעלות בחזרה לכפות הידיים, יד אחרי יד. מחליפים את היד שמתחילה."),
            ],
            Watch = new("The pelvis hardly moves from side to side.", "האגן כמעט לא זז מצד לצד."),
            MakeEasier = new("On the knees.", "על הברכיים."),
            MakeHarder = new("Feet closer together.", "רגליים קרובות יותר."),
        },
        new(ExerciseId.ReversePlank, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, IsHeld = true, Easier = ExerciseId.Bridge,
            Name = new("Reverse plank", "פלאנק הפוך"),
            Why = new("Works the back of the shoulders, the back of the arms and the buttocks: the side of the body that push-ups leave out.", "מפעיל את הכתף האחורית, את היד האחורית ואת הישבן: הצד של הגוף ששכיבות סמיכה לא עובדות עליו."),
            Who = new("Those who do a bridge with ease, and whose wrists and shoulders are comfortable with the hands behind them.", "למי שגשר כבר קל להם, ונוח להם בפרקי הידיים ובכתפיים כשהידיים מאחור."),
            How =
            [
                new("Sit with straight legs, hands on the floor behind you and the fingers towards the feet.", "לשבת ברגליים ישרות, כפות הידיים על הרצפה מאחור, והאצבעות לכיוון הרגליים."),
                new("Push the floor and lift the pelvis, until there is a straight line from the shoulders to the heels.", "לדחוף את הרצפה ולהרים את האגן, עד שיש קו ישר מהכתפיים לעקבים."),
                new("Hold, and keep breathing.", "להחזיק, ולהמשיך לנשום."),
            ],
            Watch = new("The chest stays open, and the head goes on in the line of the back.", "החזה פתוח, והראש ממשיך את קו הגב."),
            MakeEasier = new("With bent knees and the feet on the floor.", "בברכיים כפופות וכפות רגליים על הרצפה."),
            MakeHarder = new("Lift one leg for a moment, and then the other.", "להרים רגל אחת לרגע, ואז את השנייה."),
        },
        new(ExerciseId.ProneRaise, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 3, Amount = 10, Harder = ExerciseId.BandPullApart,
            Name = new("Arm raises lying on the belly", "הרמות ידיים בשכיבה על הבטן"),
            Why = new("Works the upper back and the back of the shoulders, without equipment.", "מפעיל את הגב העליון ואת הכתף האחורית, בלי ציוד."),
            Who = new("Those who sit a lot, and those who do push-ups and want work for the other side.", "למי שיושבים הרבה, ולמי שעושים שכיבות סמיכה ורוצים לעבוד גם על הצד השני."),
            How =
            [
                new("Lie on your belly, arms long ahead in a wide V and the thumbs up.", "לשכב על הבטן, ידיים ארוכות קדימה בצורת V רחב, ואגודלים למעלה."),
                new("Lift the arms a little from the floor, as far as is comfortable.", "להרים מעט את הידיים מהרצפה, כמה שנוח."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The shoulders stay away from the ears, and the forehead is close to the floor.", "הכתפיים רחוקות מהאוזניים, והמצח קרוב לרצפה."),
            MakeEasier = new("Arms wider to the sides.", "ידיים רחבות יותר לצדדים."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.BackpackRow, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Backpack], Easier = ExerciseId.PronePull, Harder = ExerciseId.DumbbellRowBoth,
            Name = new("Backpack row", "חתירה עם תיק גב"),
            Why = new("Works the back and the front of the arms.", "מחזק את הגב ואת היד הקדמית."),
            Who = new("Those who want pulling work, beside push-ups. Needs a closed backpack with a few books or bottles.", "למי שרוצים תרגיל משיכה, לצד שכיבות סמיכה. צריך תיק גב סגור עם כמה ספרים או בקבוקים."),
            How =
            [
                new("Hold the backpack in both hands, bend the knees a little and lean forward with a straight back.", "להחזיק את התיק בשתי הידיים, לכופף מעט ברכיים ולהישען קדימה בגב ישר."),
                new("Pull the elbows up and back, until the backpack comes close to the belly.", "למשוך את המרפקים למעלה ואחורה, עד שהתיק מתקרב לבטן."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The back stays straight and doesn't swing.", "הגב נשאר ישר ולא מתנדנד."),
            MakeEasier = new("Take something out, or lean less.", "להוציא משהו מהתיק, או להישען פחות."),
            MakeHarder = new("Put one more book in, or stop for 2 seconds at the top.", "להוסיף ספר, או לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.BackpackPress, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 3, Amount = 8, Needs = [Equipment.Backpack], Easier = ExerciseId.WallPushUp,
            Name = new("Overhead press with a backpack", "לחיצת כתפיים עם תיק גב"),
            Why = new("Works the shoulders and the back of the arms.", "מחזק את הכתפיים ואת היד האחורית."),
            Who = new("Those who lift their arms over the head with ease. Needs a closed backpack with a few books or bottles.", "למי שמרימים ידיים מעל הראש בנוחות. צריך תיק גב סגור עם כמה ספרים או בקבוקים."),
            How =
            [
                new("Stand and hold the backpack from both sides, in front of the chest.", "לעמוד ולהחזיק את התיק משני הצדדים, מול החזה."),
                new("Push it up over the head.", "לדחוף אותו למעלה, מעל הראש."),
                new("Go down slowly to the chest.", "לרדת לאט עד החזה."),
            ],
            Watch = new("The lower back doesn't arch, and the backpack is closed.", "הגב התחתון נשאר ישר, והתיק סגור."),
            MakeEasier = new("Take something out.", "להוציא משהו מהתיק."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.BackpackCurl, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Backpack], Harder = ExerciseId.DumbbellCurl,
            Name = new("Arm curl with a backpack", "כפיפת מרפקים עם תיק גב"),
            Why = new("Works the front of the arms.", "מחזק את היד הקדמית."),
            Who = new("Those who want stronger arms for carrying and pulling. Needs a closed backpack with a few books or bottles.", "למי שרוצים ידיים חזקות יותר לסחיבה ולמשיכה. צריך תיק גב סגור עם כמה ספרים או בקבוקים."),
            How =
            [
                new("Stand and hold the top handle or the straps of the backpack in both hands.", "לעמוד ולהחזיק בשתי הידיים את הידית העליונה או את הרצועות של התיק."),
                new("Bend the elbows and bring the hands up to the chest.", "לכופף מרפקים ולהעלות את הידיים לחזה."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The elbows stay beside the body, and the body doesn't swing.", "המרפקים צמודים לגוף, והגוף לא מתנדנד."),
            MakeEasier = new("Take something out.", "להוציא משהו מהתיק."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.BandPullUp, ExerciseGroup.Upper, 4, SideRule.None)
        {
            Sets = 3, Amount = 5, Needs = [Equipment.PullUpBar, Equipment.Band], Easier = ExerciseId.LowBarRow, Harder = ExerciseId.PullUp,
            Name = new("Pull-up with the help of a band", "מתח בעזרת גומייה"),
            Why = new("Works the upper back and the arms in a whole pull-up, while the band takes a part of the weight.", "מחזק את הגב העליון ואת הידיים בעליית מתח שלמה, והגומייה לוקחת חלק מהמשקל."),
            Who = new("Those who are on the way to a first pull-up. Needs a long closed band, strong and without tears.", "למי שבדרך למתח הראשון. צריך גומייה ארוכה וסגורה, חזקה ובלי קרעים."),
            How =
            [
                new("Hang the band on the bar, pass its end through it and pull until it is tight.", "תולים את הגומייה על המוט, מעבירים קצה אחד דרך השני ומהדקים."),
                new("Hold the bar a little wider than the shoulders, and put one knee in the band.", "לאחוז במוט, קצת יותר רחב מהכתפיים, ולהכניס ברך אחת לגומייה."),
                new("Pull the elbows down until the chin is over the bar.", "למשוך את המרפקים למטה, עד שהסנטר מעל המוט."),
                new("Go down slowly until the arms are straight. At the end stand on something before taking the knee out.", "לרדת לאט, עד שהידיים ישרות. בסוף עומדים על משהו לפני שמוציאים את הברך."),
            ],
            Watch = new("No swinging, and the band is held back when the knee comes out, or it jumps up.", "בלי תנופה, ומחזיקים את הגומייה כשמוציאים את הברך, אחרת היא קופצת."),
            MakeEasier = new("A thicker band.", "גומייה עבה יותר."),
            MakeHarder = new("A thinner band.", "גומייה דקה יותר."),
        },
        new(ExerciseId.LSit, ExerciseGroup.Core, 5, SideRule.None)
        {
            Sets = 3, Amount = 10, IsTime = true, IsHeld = true, Needs = [Equipment.ParallelBars], Easier = ExerciseId.SupportKneeRaise,
            Name = new("Legs forward on parallel bars", "החזקת רגליים ישרות במקבילים"),
            Why = new("Works the belly and the front of the hips, while the arms carry the body.", "מחזק את הבטן ואת קדמת האגן, בזמן שהידיים נושאות את הגוף."),
            Who = new("Those who lift their knees on parallel bars with ease. In English it is called an L-sit.", "למי שהרמות ברכיים במקבילים כבר קלות להם. באנגלית קוראים לזה L-sit."),
            How =
            [
                new("Hold yourself on the bars with straight arms, and push the shoulders down.", "להחזיק את הגוף על המוטות בידיים ישרות, ולדחוף את הכתפיים למטה."),
                new("Lift the knees, and straighten the legs forward as far as you can.", "להרים ברכיים, וליישר את הרגליים קדימה כמה שאפשר."),
                new("Hold, and keep breathing.", "להחזיק, ולהמשיך לנשום."),
            ],
            Watch = new("The shoulders stay away from the ears. When they rise, it is time to go down.", "הכתפיים רחוקות מהאוזניים. כשהן עולות, זה הזמן לרדת."),
            MakeEasier = new("With bent knees, or only one leg straight.", "בברכיים כפופות, או רק רגל אחת ישרה."),
            MakeHarder = new("A few seconds more.", "עוד כמה שניות."),
        },
        new(ExerciseId.SupportedPistol, ExerciseGroup.Legs, 5, SideRule.Halfway)
        {
            Sets = 2, Amount = 6, Easier = ExerciseId.SplitSquat,
            Name = new("One-leg squat with support", "סקוואט על רגל אחת עם תמיכה"),
            Why = new("Works the front of the thigh and the buttock of one leg, and the balance.", "מחזק את קדמת הירך ואת הישבן ברגל אחת, וגם את שיווי המשקל."),
            Who = new("Those who do split squats with ease, and whose knees are comfortable in a deep squat. Hold a door frame or a post that doesn't move.", "למי שסקוואט מפוצל קל להם, ונוח להם בברכיים בסקוואט עמוק. מחזיקים במשקוף או בעמוד יציב."),
            How =
            [
                new("Stand on one leg, hold the frame or the post, and send the other leg forward.", "לעמוד על רגל אחת, להחזיק במשקוף או בעמוד, ולשלוח את הרגל השנייה קדימה."),
                new("Sit back and go down slowly, as low as you control. The hands slide down with you.", "לשבת אחורה ולרדת לאט, כמה שאפשר בשליטה. הידיים מחליקות למטה יחד איתכם."),
                new("Push the floor and come up, with as little help from the hands as you can.", "לדחוף את הרצפה ולעלות, עם כמה שפחות עזרה מהידיים."),
            ],
            Watch = new("The heel stays on the floor, and the knee points where the toes do.", "העקב נשאר על הרצפה, והברך פונה לכיוון האצבעות."),
            MakeEasier = new("Go down only half way, or to a chair.", "לרדת רק חצי דרך, או עד כיסא."),
            MakeHarder = new("Hold with one hand.", "להחזיק ביד אחת."),
        },
        new(ExerciseId.DumbbellRowBoth, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 3, Amount = 10, Needs = [Equipment.Dumbbells], Easier = ExerciseId.DumbbellRow,
            Name = new("Dumbbell row with both arms", "חתירה בשתי ידיים עם משקולות"),
            Why = new("Works the back and the front of the arms, and the back of the body holds the position.", "מחזק את הגב ואת היד הקדמית, והגב התחתון מחזיק את התנוחה."),
            Who = new("Those who can lean forward with a straight back. Needs two dumbbells, and no chair.", "למי שיכולים להישען קדימה בגב ישר. צריך שתי משקולות, בלי כיסא."),
            How =
            [
                new("A dumbbell in each hand, the knees a little bent, and lean forward with a straight back.", "משקולת בכל יד, ברכיים מעט כפופות, ולהישען קדימה בגב ישר."),
                new("Pull both elbows up and back, close to the body.", "למשוך את שני המרפקים למעלה ואחורה, קרוב לגוף."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The back stays straight and doesn't swing.", "הגב נשאר ישר ולא מתנדנד."),
            MakeEasier = new("A lighter weight, or one hand on a chair.", "משקל קל יותר, או יד אחת על כיסא."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.SideRaise, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 10, Needs = [Equipment.Dumbbells], Harder = ExerciseId.DumbbellPress,
            Name = new("Side raises with dumbbells", "הרמות ידיים לצדדים עם משקולות"),
            Why = new("Works the shoulders.", "מחזק את הכתפיים."),
            Who = new("Those who want stronger shoulders without lifting over the head. Needs two light dumbbells.", "למי שרוצים כתפיים חזקות יותר בלי להרים מעל הראש. צריך שתי משקולות קלות."),
            How =
            [
                new("Stand with a light dumbbell in each hand, arms beside the body.", "לעמוד עם משקולת קלה בכל יד, ידיים לצד הגוף."),
                new("Lift the arms to the sides, elbows a little bent, up to the height of the shoulders.", "להרים את הידיים לצדדים, במרפקים מעט כפופים, עד גובה הכתפיים."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The shoulders stay away from the ears, and the body doesn't swing.", "הכתפיים רחוקות מהאוזניים, והגוף לא מתנדנד."),
            MakeEasier = new("A lighter weight, or without one.", "משקל קל יותר, או בלי משקל."),
            MakeHarder = new("Go down in 3 seconds.", "לרדת ב-3 שניות."),
        },
        new(ExerciseId.WallCrunch, ExerciseGroup.Core, 1, SideRule.None)
        {
            Sets = 3, Amount = 10,
            Name = new("Crunch, feet on the wall", "כפיפת בטן, רגליים על הקיר"),
            Why = new("Works the front of the belly. The wall holds the legs.", "מפעיל את קדמת הבטן. הקיר מחזיק את הרגליים."),
            Who = new("A simple way to begin with crunches.", "דרך פשוטה להתחיל עם כפיפות בטן."),
            How =
            [
                new("Lie on the back with the feet flat on the wall, and the knees and the hips bent like on a chair.", "לשכב על הגב עם כפות הרגליים על הקיר. הברכיים והירכיים כפופות כמו בישיבה על כיסא."),
                new("Fingers beside the ears. Lift the head and the shoulders, as the belly gets tight.", "אצבעות ליד האוזניים. להרים את הראש והכתפיים כשהבטן מתכווצת."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The hands don't pull the head, and the lower back stays on the floor.", "הידיים לא מושכות את הראש, והגב התחתון נשאר על הרצפה."),
            MakeEasier = new("Lift only the head and the top of the shoulders.", "להרים רק את הראש ואת קצה הכתפיים."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.WallTwist, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.WallCrunch,
            Name = new("Diagonal crunch, feet on the wall", "כפיפת בטן באלכסון, רגליים על הקיר"),
            Why = new("Works the sides of the belly and its front. The wall holds the legs.", "מפעיל את צדי הבטן ואת הקדמה שלה. הקיר מחזיק את הרגליים."),
            Who = new("Those who do the straight crunch with ease.", "למי שכפיפת הבטן הישרה כבר קלה להם."),
            How =
            [
                new("Lie on the back with the feet flat on the wall, and the knees and the hips bent like on a chair.", "לשכב על הגב עם כפות הרגליים על הקיר. הברכיים והירכיים כפופות כמו בישיבה על כיסא."),
                new("Fingers beside the ears. Lift one shoulder towards the opposite knee.", "אצבעות ליד האוזניים. להרים כתף אחת לכיוון הברך הנגדית."),
                new("Go down slowly, and change sides.", "לרדת לאט, ולהחליף צד."),
            ],
            Watch = new("The shoulder moves, and not only the elbow.", "הכתף זזה, ולא רק המרפק."),
            MakeEasier = new("A small movement, only with the shoulder.", "תנועה קטנה, רק עם הכתף."),
            MakeHarder = new("Stop for 2 seconds on each side.", "לעצור 2 שניות בכל צד."),
        },
        new(ExerciseId.WallMarch, ExerciseGroup.Core, 1, SideRule.None)
        {
            Sets = 3, Amount = 12,
            Name = new("Knee to the chest from the wall", "ברכיים לחזה מהקיר"),
            Why = new("Works the belly, which keeps the pelvis still, and the front of the hips.", "מפעיל את הבטן, ששומרת על האגן יציב, ואת קדמת הירך."),
            Who = new("Those for whom two legs in the air are too much.", "למי ששתי רגליים באוויר זה עדיין יותר מדי."),
            How =
            [
                new("Lie on the back with the feet flat on the wall, and the knees and the hips bent like on a chair.", "לשכב על הגב עם כפות הרגליים על הקיר. הברכיים והירכיים כפופות כמו בישיבה על כיסא."),
                new("Rest the arms on the floor beside the body.", "להניח את הידיים על הרצפה לצד הגוף."),
                new("Take one foot off the wall and bring the knee towards the chest.", "להוריד כף רגל אחת מהקיר ולקרב את הברך לחזה."),
                new("Put it back quietly, and change legs.", "להחזיר אותה בשקט, ולהחליף רגל."),
            ],
            Watch = new("The lower back stays on the floor all the time.", "הגב התחתון נשאר על הרצפה כל הזמן."),
            MakeEasier = new("Slide the foot up the wall instead.", "להחליק את כף הרגל במעלה הקיר במקום להרים."),
            MakeHarder = new("Keep the head and the shoulders up all the time.", "להחזיק את הראש והכתפיים למעלה כל הזמן."),
        },
        new(ExerciseId.WallToeReach, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 10, Easier = ExerciseId.WallCrunch,
            Name = new("Reach for the toes, legs up the wall", "ידיים לבהונות, רגליים ישרות על הקיר"),
            Why = new("Works the front of the belly. The wall holds the straight legs.", "מפעיל את קדמת הבטן. הקיר מחזיק את הרגליים הישרות."),
            Who = new("Those who are comfortable with straight legs up the wall.", "למי שנוח להם עם רגליים ישרות על הקיר."),
            How =
            [
                new("Lie on the back close to the wall, with the legs up and the heels on it.", "לשכב על הגב קרוב לקיר, רגליים למעלה והעקבים עליו."),
                new("Hold the arms up, and lift the shoulders to bring the fingers closer to the toes.", "ידיים ישרות למעלה, ולהרים את הכתפיים כדי לקרב את האצבעות לבהונות."),
                new("Go down slowly.", "לרדת לאט."),
            ],
            Watch = new("The belly lifts, without a swing of the arms.", "הבטן מרימה, בלי תנופה של הידיים."),
            MakeEasier = new("A little farther from the wall, with bent knees.", "קצת יותר רחוק מהקיר, בברכיים כפופות."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.WallSway, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.WallMarch,
            Name = new("Legs from side to side on the wall", "רגליים מצד לצד על הקיר"),
            Why = new("Works the sides of the belly and its front, which move the legs and stop them.", "מפעיל את צדי הבטן ואת הקדמה שלה, שמזיזים את הרגליים ועוצרים אותן."),
            Who = new("Those who are comfortable with straight legs up the wall.", "למי שנוח להם עם רגליים ישרות על הקיר."),
            How =
            [
                new("Lie on the back close to the wall, with the legs straight up, together, and the heels on it.", "לשכב על הגב קרוב לקיר. הרגליים ישרות למעלה, צמודות, והעקבים על הקיר."),
                new("The arms rest on the floor, out to the sides.", "הידיים מונחות על הרצפה, פתוחות לצדדים."),
                new("From the middle, slide both legs together to one side.", "מהמרכז, להחליק את שתי הרגליים יחד לצד אחד."),
                new("Come back slowly to the middle, and go to the other side.", "לחזור לאט למרכז, ולהמשיך לצד השני."),
            ],
            Watch = new("Only as far as both shoulders stay on the floor.", "רק עד איפה ששתי הכתפיים נשארות על הרצפה."),
            MakeEasier = new("A smaller movement, with the knees a little bent.", "תנועה קטנה יותר, בברכיים מעט כפופות."),
            MakeHarder = new("The heels a little off the wall.", "העקבים קצת רחוק מהקיר."),
        },
        new(ExerciseId.WallSideReach, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.HeelReach,
            Name = new("Crunch to the sides, legs up the wall", "כפיפת בטן לצדדים, רגליים על הקיר"),
            Why = new("Works the sides of the belly and its front. The wall holds the legs.", "מפעיל את צדי הבטן ואת הקדמה שלה. הקיר מחזיק את הרגליים."),
            Who = new("Those who do the side heel reaches with ease.", "למי שהנגיעות בעקבים מהצד כבר קלות להם."),
            How =
            [
                new("Lie on the back close to the wall, with the legs straight up, together, and the heels on it.", "לשכב על הגב קרוב לקיר. הרגליים ישרות למעלה, צמודות, והעקבים על הקיר."),
                new("Lift the head and the shoulders a little, and keep them up.", "להרים מעט את הראש והכתפיים, ולהישאר למעלה."),
                new("From the middle, bend to one side, and the hand slides along the thigh towards the wall.", "מהמרכז, להתכופף לצד אחד, והיד מחליקה לאורך הירך לכיוון הקיר."),
                new("Come back to the middle, and go to the other side.", "לחזור למרכז, ולהמשיך לצד השני."),
            ],
            Watch = new("The side of the body bends, and the neck stays long.", "צד הגוף מתכופף, והצוואר נשאר ארוך."),
            MakeEasier = new("Put the head down each time in the middle.", "להניח את הראש בכל פעם שחוזרים למרכז."),
            MakeHarder = new("Stop for 2 seconds on each side.", "לעצור 2 שניות בכל צד."),
        },
        new(ExerciseId.SitLegsOver, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.SitKneesIn, Harder = ExerciseId.SitCircles,
            Name = new("Legs over a bottle", "רגליים מעל בקבוק"),
            Why = new("Works the belly and the front of the hips, and the sides of the belly help to move the legs across.", "מפעיל את הבטן ואת קדמת הירך, וצדי הבטן עוזרים להעביר את הרגליים מצד לצד."),
            Who = new("Those who want belly work while sitting, and whose wrists are comfortable with the hands behind.", "למי שרוצים לעבוד על הבטן בישיבה, ונוח להם בפרקי הידיים כשהידיים מאחור."),
            How =
            [
                new("Sit with straight legs and lean back a little on the hands, which are on the floor behind.", "לשבת ברגליים ישרות ולהישען מעט אחורה על הידיים, שמונחות על הרצפה מאחור."),
                new("Stand a bottle of water, or another small thing, beside the shins.", "להעמיד בקבוק מים, או חפץ קטן אחר, ליד השוקיים."),
                new("Lift both legs together, and take them over the bottle to the other side.", "להרים את שתי הרגליים יחד, ולהעביר אותן מעל הבקבוק לצד השני."),
                new("Touch the floor lightly, and go back over it.", "לגעת קלות ברצפה, ולחזור מעליו."),
            ],
            Watch = new("Slowly and without a swing, with a long back.", "לאט ובלי תנופה, בגב ארוך."),
            MakeEasier = new("Bend the knees.", "לכופף את הברכיים."),
            MakeHarder = new("Without touching the floor at the sides.", "בלי לגעת ברצפה בצדדים."),
        },
        new(ExerciseId.SitOpenClose, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 12, Easier = ExerciseId.SitKneesIn,
            Name = new("Open and close over a bottle", "פתיחה וסגירה מעל בקבוק"),
            Why = new("Works the belly and the front of the hips together. The belly holds the pelvis while both legs are in the air.", "מפעיל את הבטן ואת קדמת הירך יחד. הבטן מחזיקה את האגן כששתי הרגליים באוויר."),
            Who = new("Those who can keep both legs in the air for a few seconds while sitting.", "למי שמצליחים להחזיק את שתי הרגליים באוויר כמה שניות בישיבה."),
            How =
            [
                new("Sit with straight legs and lean back a little on the hands, which are on the floor behind.", "לשבת ברגליים ישרות ולהישען מעט אחורה על הידיים, שמונחות על הרצפה מאחור."),
                new("Stand a bottle of water, or another small thing, between the shins.", "להעמיד בקבוק מים, או חפץ קטן אחר, בין השוקיים."),
                new("Lift both legs and bring them together over the bottle.", "להרים את שתי הרגליים ולהצמיד אותן מעל הבקבוק."),
                new("Open them wide and a little lower, without touching the floor, and come back.", "לפתוח אותן לרווחה וקצת נמוך יותר, בלי לגעת ברצפה, ולחזור."),
            ],
            Watch = new("The back stays long, and does not round.", "הגב נשאר ארוך ולא מתעגל."),
            MakeEasier = new("Put the heels down for a moment each time the legs are open.", "להניח את העקבים לרגע בכל פעם שהרגליים פתוחות."),
            MakeHarder = new("Stop for 2 seconds when the legs are together.", "לעצור 2 שניות כשהרגליים צמודות."),
        },
        new(ExerciseId.SitKneesIn, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 3, Amount = 12, Harder = ExerciseId.SitOpenClose,
            Name = new("Knees in and out, sitting", "ברכיים פנימה והחוצה בישיבה"),
            Why = new("Works the belly and the front of the hips together. The belly holds the pelvis while both legs are in the air.", "מפעיל את הבטן ואת קדמת הירך יחד. הבטן מחזיקה את האגן כששתי הרגליים באוויר."),
            Who = new("Those who are starting with belly work while sitting.", "למי שמתחילים לעבוד על הבטן בישיבה."),
            How =
            [
                new("Sit and lean back a little on the hands, which are on the floor behind.", "לשבת ולהישען מעט אחורה על הידיים, שמונחות על הרצפה מאחור."),
                new("Lift the feet off the floor and bring the knees towards the chest.", "להרים את כפות הרגליים מהרצפה ולקרב את הברכיים לחזה."),
                new("Stretch the legs forward slowly, a little over the floor, and come back.", "ליישר לאט את הרגליים קדימה, קצת מעל הרצפה, ולחזור."),
            ],
            Watch = new("Stretch only as far as the back stays long.", "ליישר רק עד איפה שהגב נשאר ארוך."),
            MakeEasier = new("Touch the floor with the heels each time the legs are stretched.", "לגעת ברצפה עם העקבים בכל פעם שהרגליים ישרות."),
            MakeHarder = new("Lift the hands off the floor.", "להרים את הידיים מהרצפה."),
        },
        new(ExerciseId.SitCircles, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 3, Amount = 10, Easier = ExerciseId.SitLegsOver,
            Name = new("Leg circles, sitting", "עיגולים עם הרגליים בישיבה"),
            Why = new("Works the belly and the front of the hips together. The belly holds the pelvis while both legs are in the air.", "מפעיל את הבטן ואת קדמת הירך יחד. הבטן מחזיקה את האגן כששתי הרגליים באוויר."),
            Who = new("Those who take the legs over a bottle with ease.", "למי שכבר קל להם להעביר את הרגליים מעל בקבוק."),
            How =
            [
                new("Sit with straight legs and lean back a little on the hands, which are on the floor behind.", "לשבת ברגליים ישרות ולהישען מעט אחורה על הידיים, שמונחות על הרצפה מאחור."),
                new("Lift both legs together, a little over the floor.", "להרים את שתי הרגליים יחד, קצת מעל הרצפה."),
                new("Draw a circle in the air with the feet: to the side, up, to the other side and down.", "לצייר עיגול באוויר עם כפות הרגליים: הצידה, למעלה, לצד השני ולמטה."),
                new("In the middle of the time, change the direction.", "באמצע הזמן, להחליף כיוון."),
            ],
            Watch = new("Only the legs move, and the body stays still.", "רק הרגליים זזות, והגוף נשאר יציב."),
            MakeEasier = new("Smaller circles, with bent knees.", "עיגולים קטנים יותר, בברכיים כפופות."),
            MakeHarder = new("Larger circles.", "עיגולים גדולים יותר."),
        },
        new(ExerciseId.Boat, ExerciseGroup.Core, 4, SideRule.None)
        {
            Sets = 3, Amount = 20, IsTime = true, IsHeld = true,
            Name = new("Boat", "סירה"),
            Why = new("The belly and the front of the hips hold the body in balance, without help from the hands.", "הבטן וקדמת הירך מחזיקות את הגוף בשיווי משקל, בלי עזרה מהידיים."),
            Who = new("Those who can already lift both legs while sitting.", "למי שכבר מצליחים להרים את שתי הרגליים בישיבה."),
            How =
            [
                new("Sit with bent knees and lean back a little, with a long back.", "לשבת בברכיים כפופות ולהישען מעט אחורה, בגב ארוך."),
                new("Lift the feet until the shins are level with the floor, and stretch the arms forward.", "להרים את כפות הרגליים עד שהשוקיים מקבילות לרצפה, ולשלוח את הידיים קדימה."),
                new("Hold, and keep breathing.", "להחזיק, ולהמשיך לנשום."),
            ],
            Watch = new("The chest is open and the back does not round.", "החזה פתוח והגב לא מתעגל."),
            MakeEasier = new("Hold the thighs from behind, or leave the toes on the floor.", "להחזיק את הירכיים מאחור, או להשאיר את הבהונות על הרצפה."),
            MakeHarder = new("Straighten the legs.", "ליישר את הרגליים."),
        },
        new(ExerciseId.BandTurnOut, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 2, Amount = 12, Needs = [Equipment.Band], Harder = ExerciseId.BandPullApart,
            Name = new("Turning the arms out with a band", "סיבוב כתפיים החוצה עם גומייה"),
            Why = new("Works the small muscles at the back of the shoulder, which turn the arm out and steady it.", "מפעיל את השרירים הקטנים מאחורי הכתף, שמסובבים את הזרוע החוצה ומייצבים אותה."),
            Who = new("Those who swim, or do a lot of push-ups, and want work for the other side. Needs a long, light band without tears.", "למי ששוחים, או עושים הרבה שכיבות סמיכה, ורוצים לעבוד גם על הצד השני. צריך גומייה ארוכה וקלה, בלי קרעים."),
            How =
            [
                new("Stand with the elbows bent and close to the ribs, and hold the band with the palms up.", "לעמוד במרפקים כפופים וקרובים לצלעות, ולהחזיק את הגומייה בכפות ידיים שפונות למעלה."),
                new("Turn the hands out to the sides. The elbows stay in their place.", "לסובב את הידיים החוצה לצדדים. המרפקים נשארים במקום."),
                new("Come back slowly.", "לחזור לאט."),
            ],
            Watch = new("Only the forearms move, and the shoulders stay low.", "רק האמות זזות, והכתפיים נשארות נמוכות."),
            MakeEasier = new("Hold the band wider, or use a lighter one.", "להחזיק את הגומייה רחב יותר, או לקחת גומייה קלה יותר."),
            MakeHarder = new("Stop for 2 seconds when the hands are open.", "לעצור 2 שניות כשהידיים פתוחות."),
        },
        new(ExerciseId.BladePushUp, ExerciseGroup.Upper, 3, SideRule.None)
        {
            Sets = 2, Amount = 10, Easier = ExerciseId.WallPushUp, Harder = ExerciseId.PushUp,
            Name = new("Shoulder blade push-up", "שכיבת סמיכה לשכמות"),
            Why = new("Works the muscles that hold the shoulder blades to the ribs. The movement is small, and the elbows don't bend.", "מפעיל את השרירים שמחזיקים את השכמות צמודות לצלעות. התנועה קטנה, והמרפקים לא מתכופפים."),
            Who = new("Those who can hold a plank on straight arms.", "למי שמצליחים להחזיק פלאנק על ידיים ישרות."),
            How =
            [
                new("Lean on the hands and the toes with straight arms, and the body in one line.", "להישען על כפות הידיים והבהונות בידיים ישרות, והגוף בקו אחד."),
                new("Without bending the elbows, let the chest sink a little between the shoulders.", "בלי לכופף מרפקים, לתת לחזה לשקוע מעט בין הכתפיים."),
                new("Push the floor away, until the shoulder blades move apart.", "לדחוף את הרצפה, עד שהשכמות מתרחקות זו מזו."),
            ],
            Watch = new("The hips stay in line, and only the shoulder blades move.", "האגן נשאר בקו הגוף, ורק השכמות זזות."),
            MakeEasier = new("On the knees, or standing with the hands on a wall.", "על הברכיים, או בעמידה עם הידיים על הקיר."),
            MakeHarder = new("Stop for 2 seconds at the top.", "לעצור 2 שניות למעלה."),
        },
        new(ExerciseId.BellySwim, ExerciseGroup.Upper, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 16, Easier = ExerciseId.BirdDog,
            Name = new("Swimming on the belly", "שחייה על הבטן"),
            Why = new("The back and the buttocks lift an arm and the opposite leg, a little like in the front crawl.", "הגב והישבן מרימים יד ורגל נגדית, קצת כמו בשחיית חתירה."),
            Who = new("Those who swim or run, and are comfortable lying on the belly.", "למי ששוחים או רצים, ונוח להם לשכב על הבטן."),
            How =
            [
                new("Lie on your belly, with the arms long ahead and the legs straight.", "לשכב על הבטן, ידיים ארוכות קדימה ורגליים ישרות."),
                new("Lift one arm and the opposite leg a little from the floor.", "להרים מעט מהרצפה יד אחת ואת הרגל הנגדית."),
                new("Change sides, at an even pace.", "להחליף צד, בקצב אחיד."),
            ],
            Watch = new("The arm and the leg reach far and not high, and the eyes look at the floor.", "היד והרגל נשלחות רחוק ולא גבוה, והמבט לרצפה."),
            MakeEasier = new("Only the arms, or only the legs.", "רק הידיים, או רק הרגליים."),
            MakeHarder = new("Keep both arms and both legs a little over the floor all the time.", "להשאיר את שתי הידיים ושתי הרגליים מעט מעל הרצפה כל הזמן."),
        },
        new(ExerciseId.ArrowOnToes, ExerciseGroup.Upper, 1, SideRule.None)
        {
            Sets = 2, Amount = 12, Easier = ExerciseId.HeelRaiseBoth,
            Name = new("Arrow on the toes", "חץ על קצות האצבעות"),
            Why = new("A drill of the glide position: the body gets long, and the calves work.", "דריל של תנוחת הגלישה: הגוף מתארך, והשוקיים עובדות."),
            Who = new("Those who swim and want to practise the glide on land. The calf work is good practice for runners too.", "למי ששוחים ורוצים לתרגל את הגלישה ביבשה. העבודה לשוקיים מתאימה גם לרצים."),
            How =
            [
                new("Stand with the feet together, stretch the arms up, and put one hand on the other.", "לעמוד ברגליים צמודות, למתוח את הידיים למעלה, ולהניח כף יד על כף יד."),
                new("Rise on the toes and get as long as you can.", "לעלות על קצות האצבעות, ולהתארך כמה שאפשר."),
                new("Stop for a moment and go down slowly. The arms stay up.", "לעצור לרגע ולרדת לאט. הידיים נשארות למעלה."),
            ],
            Watch = new("The belly is a little firm, and the lower back doesn't arch.", "הבטן אסופה מעט, והגב התחתון לא מתקשת."),
            MakeEasier = new("The arms a little apart, or beside a wall.", "ידיים מעט פתוחות, או ליד קיר."),
            MakeHarder = new("Close the eyes at the top, beside a wall.", "לעצום עיניים למעלה, ליד קיר."),
        },
        new(ExerciseId.CrawlArms, ExerciseGroup.Upper, 1, SideRule.Alternate)
        {
            Sets = 2, Amount = 20, Harder = ExerciseId.BellySwim,
            Name = new("Front crawl arms", "ידיים של שחיית חתירה"),
            Why = new("A drill of the front crawl on land: the shoulders go round slowly, and the back holds the body still.", "דריל של שחיית חתירה ביבשה: הכתפיים מסתובבות לאט, והגב מחזיק את הגוף יציב."),
            Who = new("Those who swim, and those who want an easy movement for the shoulders.", "למי ששוחים, ולמי שרוצים תנועה קלה לכתפיים."),
            How =
            [
                new("Stand with the knees a little bent, and lean forward from the hips with a long back.", "לעמוד בברכיים כפופות מעט, ולהטות את הגוף קדימה מהירכיים, בגב ארוך."),
                new("Reach one arm ahead, pull it down and back past the thigh, and bring it ahead again over the back with a high elbow.", "לשלוח יד אחת קדימה, למשוך אותה למטה ואחורה עד אחרי הירך, ולהחזיר קדימה מעל הגב במרפק גבוה."),
                new("The other arm does the same half a turn later.", "היד השנייה עושה אותו דבר, בהפרש של חצי סיבוב."),
            ],
            Watch = new("Slowly, and only as far as the shoulder is comfortable.", "לאט, ורק עד איפה שנוח לכתף."),
            MakeEasier = new("One arm at a time, with the other hand on the thigh.", "יד אחת בכל פעם, כשהיד השנייה על הירך."),
            MakeHarder = new("Lean lower, until the back is nearly level with the floor.", "להטות את הגוף נמוך יותר, עד שהגב כמעט מקביל לרצפה."),
        },
        new(ExerciseId.JumpingJack, ExerciseGroup.Calf, 3, SideRule.None)
        {
            Sets = 2, Amount = 30, IsTime = true, Easier = ExerciseId.StepJack, Harder = ExerciseId.CrossJack,
            Name = new("Jumping jacks", "קפיצות פיסוק"),
            Why = new("Raises the pulse quickly, and the arms and the legs learn to move together.", "מעלה את הדופק מהר, והידיים והרגליים לומדות לזוז יחד."),
            Who = new("Those who hop in place with ease and without pain.", "למי שקופצים במקום בקלות ובלי כאב."),
            How =
            [
                new("Stand with the feet together and the arms beside the body.", "לעמוד ברגליים צמודות, ידיים לצד הגוף."),
                new("Jump with the feet apart, and lift the arms to the sides until they are over the head.", "לקפוץ לפיסוק, ולהרים את הידיים דרך הצדדים אל מעל הראש."),
                new("Jump back together, and bring the arms down.", "לקפוץ חזרה לרגליים צמודות, ולהוריד את הידיים."),
            ],
            Watch = new("Small jumps and quiet landings, with soft knees.", "קפיצות קטנות ונחיתה שקטה, בברכיים רכות."),
            MakeEasier = new("Step to the side in place of the jump.", "צעד הצידה במקום הקפיצה."),
            MakeHarder = new("Faster, or cross the arms and the legs on the way back.", "מהר יותר, או להצליב ידיים ורגליים בחזרה."),
        },
        new(ExerciseId.StepJack, ExerciseGroup.Calf, 1, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true, Harder = ExerciseId.JumpingJack,
            Name = new("Side steps with the arms up", "פיסוק בצעד, עם ידיים למעלה"),
            Why = new("The movement of jumping jacks without a jump: a quiet way to warm up and to practise moving arms and legs together.", "התנועה של קפיצות פיסוק בלי קפיצה: דרך שקטה להתחמם ולתרגל ידיים ורגליים יחד."),
            Who = new("Almost everyone who stands and walks without pain.", "כמעט לכל מי שעומדים והולכים בלי כאב."),
            How =
            [
                new("Stand with the feet together and the arms beside the body.", "לעמוד ברגליים צמודות, ידיים לצד הגוף."),
                new("Step to one side with one foot, and lift both arms to the sides and over the head.", "לעשות צעד הצידה עם רגל אחת, ולהרים את שתי הידיים דרך הצדדים אל מעל הראש."),
                new("Come back to the middle, and do the same to the other side.", "לחזור למרכז, ולעשות אותו דבר לצד השני."),
            ],
            Watch = new("The foot is put down softly, and the back stays tall.", "מניחים את כף הרגל ברכות, והגב נשאר זקוף."),
            MakeEasier = new("Lift the arms only to the height of the shoulders.", "להרים את הידיים רק עד גובה הכתפיים."),
            MakeHarder = new("The same with a jump: jumping jacks.", "אותו דבר בקפיצה: קפיצות פיסוק."),
        },
        new(ExerciseId.SplitJack, ExerciseGroup.Calf, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true, Easier = ExerciseId.MarchInPlace,
            Name = new("Jumps with one foot ahead", "קפיצות קדימה ואחורה"),
            Why = new("The legs change places in the air and the arms go the other way, so it takes attention and not only strength.", "הרגליים מתחלפות באוויר והידיים זזות הפוך, אז צריך כאן ריכוז ולא רק כוח."),
            Who = new("Those who hop in place with ease and without pain.", "למי שקופצים במקום בקלות ובלי כאב."),
            How =
            [
                new("Stand with one foot a small step ahead of the other, and the opposite arm ahead.", "לעמוד כשרגל אחת צעד קטן לפני השנייה, והיד הנגדית קדימה."),
                new("Jump, and change the legs in the air.", "לקפוץ, ולהחליף בין הרגליים באוויר."),
                new("The arms change together with the legs.", "הידיים מתחלפות יחד עם הרגליים."),
            ],
            Watch = new("A small distance between the feet is enough. Land quietly.", "מספיק מרחק קטן בין כפות הרגליים. נוחתים בשקט."),
            MakeEasier = new("Change the legs with a step, without a jump.", "להחליף רגליים בצעד, בלי קפיצה."),
            MakeHarder = new("Two jumps ahead and back, and then one jump with the feet apart.", "שתי קפיצות קדימה ואחורה, ואז קפיצת פיסוק אחת."),
        },
        new(ExerciseId.CrossJack, ExerciseGroup.Calf, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true, Easier = ExerciseId.JumpingJack,
            Name = new("Jumping jacks with a cross", "קפיצות פיסוק עם הצלבה"),
            Why = new("Each time another leg and another arm are in front, so the head works too.", "בכל פעם רגל אחרת ויד אחרת מלפנים, אז גם הראש עובד."),
            Who = new("Those who already do jumping jacks with ease.", "למי שכבר עושים קפיצות פיסוק בקלות."),
            How =
            [
                new("Jump with the feet apart, and open the arms to the sides at the height of the shoulders.", "לקפוץ לפיסוק, ולפתוח את הידיים לצדדים בגובה הכתפיים."),
                new("Jump back, and cross the legs and the arms before the body.", "לקפוץ חזרה, ולהצליב את הרגליים ואת הידיים לפני הגוף."),
                new("Open again, and next time put the other leg and the other arm in front.", "לפתוח שוב, ובפעם הבאה להעביר מלפנים את הרגל השנייה ואת היד השנייה."),
            ],
            Watch = new("Begin slowly. If the feet get mixed up, stop and start again.", "מתחילים לאט. אם הרגליים מתבלבלות, עוצרים ומתחילים שוב."),
            MakeEasier = new("Cross only the arms, and the legs as in jumping jacks.", "להצליב רק את הידיים, והרגליים כמו בקפיצות פיסוק."),
            MakeHarder = new("Quicker, without losing the order.", "מהר יותר, בלי לאבד את הסדר."),
        },
        new(ExerciseId.StandingCross, ExerciseGroup.Core, 2, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true,
            Name = new("Knee to the opposite elbow, standing", "ברך למרפק הנגדי בעמידה"),
            Why = new("Works the belly and the front of the hips while standing on one leg, with an arm and a leg that cross.", "עובד על הבטן ועל קדמת האגן בעמידה על רגל אחת, עם יד ורגל שמצטלבות."),
            Who = new("Those who stand on one leg for a moment without holding on.", "למי שעומדים לרגע על רגל אחת בלי להיעזר."),
            How =
            [
                new("Stand tall, with the hands before the chin and the elbows bent.", "לעמוד זקוף, ידיים לפני הסנטר ומרפקים כפופים."),
                new("Lift one knee across, and bring the opposite elbow down towards it.", "להרים ברך אחת באלכסון, ולהוריד אליה את המרפק הנגדי."),
                new("Come back up tall, and change sides.", "לחזור לעמידה זקופה, ולהחליף צד."),
            ],
            Watch = new("They don't have to touch. The knee comes up more than the back bends.", "לא חייבים לגעת. הברך עולה יותר ממה שהגב מתכופף."),
            MakeEasier = new("A lower knee, with one hand on a wall.", "ברך נמוכה יותר, עם יד אחת על קיר."),
            MakeHarder = new("With a small jump on the standing leg.", "עם קפיצה קטנה על הרגל העומדת."),
        },
        new(ExerciseId.BearCrawl, ExerciseGroup.Core, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true, Easier = ExerciseId.BirdDog, Harder = ExerciseId.LizardCrawl,
            Name = new("Bear walk", "הליכת דוב"),
            Why = new("The belly holds the body still while an arm and the opposite leg move.", "הבטן מחזיקה את הגוף יציב בזמן שיד ורגל נגדית זזות."),
            Who = new("Those who are on hands and knees without pain in the wrists.", "למי שנמצאים על ידיים וברכיים בלי כאב בשורש כף היד."),
            How =
            [
                new("Hands under the shoulders, knees under the hips, and the knees a little above the floor.", "ידיים מתחת לכתפיים, ברכיים מתחת לאגן, והברכיים מעט מעל הרצפה."),
                new("Take a small step with one hand and the opposite foot, together.", "לעשות צעד קטן עם יד אחת ועם הרגל הנגדית, יחד."),
                new("A few steps ahead and a few back. On a mat, small steps are enough.", "כמה צעדים קדימה וכמה אחורה. על מזרן מספיקים צעדים קטנים."),
            ],
            Watch = new("The back is level, and the hips don't sway from side to side.", "הגב ישר, והאגן לא מתנדנד מצד לצד."),
            MakeEasier = new("Stay in place, and only lift the knees for a few seconds.", "להישאר במקום, ורק להרים את הברכיים לכמה שניות."),
            MakeHarder = new("Slower, with the knees closer to the floor.", "לאט יותר, כשהברכיים קרובות יותר לרצפה."),
        },
        new(ExerciseId.CrabWalk, ExerciseGroup.Upper, 3, SideRule.Alternate)
        {
            Sets = 2, Amount = 30, IsTime = true,
            Name = new("Crab walk", "הליכת סרטן"),
            Why = new("Works the back of the arms and the buttocks, face up.", "עובד על גב הזרוע ועל הישבן, עם הפנים למעלה."),
            Who = new("Those who lean on their hands behind the back without pain in the shoulders or the wrists.", "למי שנשענים על הידיים מאחורי הגב בלי כאב בכתפיים או בשורש כף היד."),
            How =
            [
                new("Sit with bent knees, and the hands on the floor behind the hips.", "לשבת בברכיים כפופות, כפות הידיים על הרצפה מאחורי האגן."),
                new("Lift the hips a little off the floor.", "להרים מעט את האגן מהרצפה."),
                new("Walk with one hand and the opposite foot together, a few steps ahead and a few back.", "ללכת עם יד אחת ועם הרגל הנגדית יחד, כמה צעדים קדימה וכמה אחורה."),
            ],
            Watch = new("The chest is open and the shoulders are far from the ears.", "החזה פתוח, והכתפיים רחוקות מהאוזניים."),
            MakeEasier = new("Sit down to rest every few steps.", "לשבת לנוח אחרי כל כמה צעדים."),
            MakeHarder = new("Keep the hips higher.", "להחזיק את האגן גבוה יותר."),
        },
        new(ExerciseId.LizardCrawl, ExerciseGroup.Core, 4, SideRule.Alternate)
        {
            Sets = 2, Amount = 20, IsTime = true, Easier = ExerciseId.BearCrawl,
            Name = new("Lizard crawl", "זחילת לטאה"),
            Why = new("The whole body works close to the floor: arms, belly and hips.", "כל הגוף עובד קרוב לרצפה: ידיים, בטן ואגן."),
            Who = new("Those who do push-ups and the bear walk with ease.", "למי שעושים שכיבות סמיכה והליכת דוב בקלות."),
            How =
            [
                new("Begin as in a push-up, with the body low and the elbows bent.", "להתחיל כמו בשכיבת סמיכה, כשהגוף נמוך והמרפקים כפופים."),
                new("Bring one knee ahead beside the elbow, and reach the opposite hand ahead.", "להביא ברך אחת קדימה, לצד המרפק, ולשלוח קדימה את היד הנגדית."),
                new("Pull the body ahead, and change sides.", "למשוך את הגוף קדימה, ולהחליף צד."),
            ],
            Watch = new("Slowly. When the lower back sinks, rest or stand higher.", "לאט. כשהגב התחתון שוקע, נחים או מתרוממים מעט."),
            MakeEasier = new("Higher above the floor, or a bear walk.", "גבוה יותר מעל הרצפה, או הליכת דוב."),
            MakeHarder = new("Closer to the floor, with longer steps.", "קרוב יותר לרצפה, בצעדים ארוכים יותר."),
        },
        new(ExerciseId.BoardBalance, ExerciseGroup.Legs, 2, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, IsHeld = true, Needs = [Equipment.SpinBoard], Easier = ExerciseId.SingleLegStand, Harder = ExerciseId.BoardQuarterTurn,
            Name = new("One leg stand on a spin board", "עמידה על רגל אחת על לוח סיבובים"),
            Why = new("Practises standing still on something that wants to turn, before the turns themselves.", "מתרגל לעמוד יציב על משטח שרוצה להסתובב, לפני הסיבובים עצמם."),
            Who = new("Those who stand on one leg on the floor with ease. Needs a spin board, on a smooth and clear floor, in shoes, beside a wall.", "למי שעומדים בקלות על רגל אחת על הרצפה. צריך לוח סיבובים, על רצפה חלקה ופנויה, בנעליים, ליד קיר."),
            How =
            [
                new("Put the board beside a wall, with its curved side down, and one foot along the middle of it.", "להניח את הלוח ליד קיר, הצד הקמור למטה, וכף רגל אחת לאורך האמצע שלו."),
                new("Lift the other foot, with a soft knee in the standing leg.", "להרים את הרגל השנייה, כשהברך של הרגל העומדת רכה."),
                new("Stand tall and don't let the board turn.", "לעמוד זקוף, ולא לתת ללוח להסתובב."),
            ],
            Watch = new("The knee goes in the direction of the toes, and doesn't fall inward.", "הברך בכיוון האצבעות, ולא נופלת פנימה."),
            MakeEasier = new("A hand on the wall.", "יד על הקיר."),
            MakeHarder = new("Turn the head slowly from side to side.", "לסובב לאט את הראש מצד לצד."),
        },
        new(ExerciseId.BoardQuarterTurn, ExerciseGroup.Legs, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, Needs = [Equipment.SpinBoard], Easier = ExerciseId.BoardBalance, Harder = ExerciseId.BoardHalfTurn,
            Name = new("Quarter turns on a spin board", "רבע סיבוב על לוח סיבובים"),
            Why = new("Practises starting a turn and stopping it on one leg.", "מתרגל להתחיל סיבוב ולעצור אותו על רגל אחת."),
            Who = new("Those who stand steadily on the board. On a smooth and clear floor, in shoes, beside a wall.", "למי שעומדים יציב על הלוח. על רצפה חלקה ופנויה, בנעליים, ליד קיר."),
            How =
            [
                new("Stand on one leg on the board, with the arms open.", "לעמוד על רגל אחת על הלוח, ידיים פתוחות."),
                new("Turn a quarter of a circle, the whole body as one piece.", "להסתובב רבע סיבוב, כל הגוף כיחידה אחת."),
                new("Stop for a moment without putting the other foot down.", "לעצור לרגע בלי להוריד את הרגל השנייה."),
                new("Turn back to where you began.", "להסתובב חזרה למקום שהתחלתם בו."),
            ],
            Watch = new("The foot, the knee and the pelvis turn together. The knee alone doesn't twist.", "כף הרגל, הברך והאגן מסתובבים יחד. הברך לא מתפתלת לבדה."),
            MakeEasier = new("A smaller turn, with a finger on the wall.", "סיבוב קטן יותר, עם אצבע על הקיר."),
            MakeHarder = new("Stop for 3 seconds each time.", "לעצור 3 שניות בכל פעם."),
        },
        new(ExerciseId.BoardHalfTurn, ExerciseGroup.Legs, 3, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, Needs = [Equipment.SpinBoard], Easier = ExerciseId.BoardQuarterTurn, Harder = ExerciseId.BoardSpin,
            Name = new("Half turns on a spin board", "חצי סיבוב על לוח סיבובים"),
            Why = new("Practises a turn from facing ahead to facing back, as skaters do, and a clean stop after it.", "מתרגל מעבר מפנים קדימה לפנים אחורה, כמו בהחלקה, ועצירה נקייה אחריו."),
            Who = new("Those who stop well after a quarter turn. On a smooth and clear floor, in shoes, beside a wall.", "למי שעוצרים היטב אחרי רבע סיבוב. על רצפה חלקה ופנויה, בנעליים, ליד קיר."),
            How =
            [
                new("Stand on one leg on the board, with the arms open.", "לעמוד על רגל אחת על הלוח, ידיים פתוחות."),
                new("Bring the arms a little nearer, and turn half a circle.", "לקרב מעט את הידיים, ולהסתובב חצי סיבוב."),
                new("Open the arms to stop, and stand for a moment.", "לפתוח את הידיים כדי לעצור, ולעמוד לרגע."),
                new("Turn back the other way.", "להסתובב חזרה לכיוון השני."),
            ],
            Watch = new("Look first to where you turn. If you become dizzy, stop.", "מבט קודם אל המקום שמסתובבים אליו. אם מתחילה סחרחורת, עוצרים."),
            MakeEasier = new("Quarter turns.", "רבעי סיבוב."),
            MakeHarder = new("Stop with a deeper bend in the knee.", "לעצור עם ברך כפופה יותר."),
        },
        new(ExerciseId.BoardSpin, ExerciseGroup.Legs, 4, SideRule.Halfway)
        {
            Sets = 2, Amount = 30, IsTime = true, Needs = [Equipment.SpinBoard], Easier = ExerciseId.BoardHalfTurn,
            Name = new("A full spin on a spin board", "סיבוב שלם על לוח סיבובים"),
            Why = new("Practises a spin on one leg around a straight and steady line, as in spins on skates.", "מתרגל סיבוב על רגל אחת סביב ציר ישר ויציב, כמו בסיבובים על גלגיליות."),
            Who = new("Those who stop well after half a turn. On a smooth and clear floor, in shoes, beside a wall but far enough to turn freely.", "למי שעוצרים היטב אחרי חצי סיבוב. על רצפה חלקה ופנויה, בנעליים, ליד קיר אבל במרחק שמאפשר להסתובב."),
            How =
            [
                new("Stand on one leg on the board, tall, with the arms open.", "לעמוד על רגל אחת על הלוח, זקוף, ידיים פתוחות."),
                new("Bring the hands to the chest, and turn a whole circle.", "לאסוף את הידיים לחזה, ולהסתובב סיבוב שלם."),
                new("Open the arms to slow down, and stop.", "לפתוח את הידיים כדי להאט, ולעצור."),
                new("Rest a moment, and turn the other way.", "לנוח רגע, ולהסתובב לכיוון השני."),
            ],
            Watch = new("Stay tall over the standing foot. If you become dizzy, stop and hold on to something.", "להישאר זקוף מעל הרגל העומדת. אם מתחילה סחרחורת, עוצרים ונשענים על משהו."),
            MakeEasier = new("Half turns.", "חצאי סיבוב."),
            MakeHarder = new("Two circles in a row.", "שני סיבובים ברצף."),
        },
        new(ExerciseId.WheelHold, ExerciseGroup.Core, 2, SideRule.None)
        {
            Sets = 2, Amount = 20, IsTime = true, IsHeld = true, Needs = [Equipment.Wheel], Easier = ExerciseId.KneePlank, Harder = ExerciseId.WheelShort,
            Name = new("Hold with an ab wheel, on the knees", "החזקה עם גלגל בטן, על הברכיים"),
            Why = new("Gets the belly and the shoulders used to a wheel that wants to roll away, before the rolling itself.", "מרגיל את הבטן והכתפיים לגלגל שרוצה לברוח, לפני הגלגול עצמו."),
            Who = new("Those who hold a plank on the knees with ease. Needs an ab wheel and something soft under the knees.", "למי שמחזיקים פלאנק על הברכיים בקלות. צריך גלגל בטן ומשהו רך מתחת לברכיים."),
            How =
            [
                new("Kneel, and hold the wheel by both handles under the shoulders.", "לכרוע על הברכיים, ולאחוז בשתי ידיות הגלגל, מתחת לכתפיים."),
                new("Tighten the belly and the buttocks, and move the pelvis forward until there is a straight line from the shoulders to the knees. The wheel rolls a little ahead.", "לכווץ את הבטן ואת הישבן, ולהעביר את האגן קדימה עד שיש קו ישר מהכתפיים לברכיים. הגלגל מתגלגל מעט קדימה."),
                new("Hold with straight arms, and keep breathing.", "להחזיק בידיים ישרות, ולהמשיך לנשום."),
            ],
            Watch = new("The lower back doesn't sink. If it does, come back and rest.", "הגב התחתון לא שוקע. אם הוא שוקע, חוזרים ונחים."),
            MakeEasier = new("Keep the pelvis further back.", "להשאיר את האגן יותר אחורה."),
            MakeHarder = new("Let the wheel go a little further ahead.", "לתת לגלגל להתקדם עוד מעט."),
        },
        new(ExerciseId.WheelShort, ExerciseGroup.Core, 3, SideRule.None)
        {
            Sets = 2, Amount = 6, Needs = [Equipment.Wheel], Easier = ExerciseId.WheelHold, Harder = ExerciseId.WheelRollout,
            Name = new("Short rollout to a wall", "גלגול קצר עד הקיר"),
            Why = new("Works the belly, which keeps the back from sinking while the arms go away. The wall stops the wheel in time.", "מפעיל את הבטן, ששומרת שהגב לא ישקע כשהידיים מתרחקות. הקיר עוצר את הגלגל בזמן."),
            Who = new("Those who hold with the wheel for 20 seconds with a steady back. Needs an ab wheel, a wall and something soft under the knees.", "למי שמחזיקים עם הגלגל 20 שניות בגב יציב. צריך גלגל בטן, קיר ומשהו רך מתחת לברכיים."),
            How =
            [
                new("Kneel facing a wall, so far from it that the wheel reaches it about halfway out.", "לכרוע על הברכיים מול קיר, במרחק שבו הגלגל מגיע אליו בערך באמצע הדרך."),
                new("Tighten the belly and the buttocks, and roll slowly ahead with straight arms until the wheel touches the wall.", "לכווץ את הבטן ואת הישבן, ולגלגל לאט קדימה בידיים ישרות, עד שהגלגל נוגע בקיר."),
                new("Pull the wheel back under the shoulders.", "למשוך את הגלגל חזרה, אל מתחת לכתפיים."),
            ],
            Watch = new("The pelvis moves ahead with the arms, and the lower back doesn't sink. If you feel it in the lower back, come nearer to the wall.", "האגן מתקדם יחד עם הידיים, והגב התחתון לא שוקע. אם מרגישים את זה בגב התחתון, מתקרבים לקיר."),
            MakeEasier = new("Come nearer to the wall.", "להתקרב לקיר."),
            MakeHarder = new("Move a little further from the wall.", "להתרחק מעט מהקיר."),
        },
        new(ExerciseId.WheelRollout, ExerciseGroup.Core, 4, SideRule.None)
        {
            Sets = 2, Amount = 6, Needs = [Equipment.Wheel], Easier = ExerciseId.WheelShort, Harder = ExerciseId.WheelDiagonal,
            Name = new("Ab wheel rollout on the knees", "גלגול מלא על הברכיים"),
            Why = new("Works the belly hard while the body is long, and with it the sides and the back muscles that pull the arms.", "מפעיל חזק את הבטן כשהגוף ארוך, ויחד איתה את הצדדים ואת שרירי הגב שמושכים את הידיים."),
            Who = new("Those who do the short rollout with a steady back. Not when the shoulders or the lower back hurt. Needs an ab wheel and something soft under the knees.", "למי שעושים את הגלגול הקצר בגב יציב. לא כשהכתפיים או הגב התחתון כואבים. צריך גלגל בטן ומשהו רך מתחת לברכיים."),
            How =
            [
                new("Kneel, and hold the wheel under the shoulders.", "לכרוע על הברכיים, ולאחוז בגלגל מתחת לכתפיים."),
                new("Tighten the belly and the buttocks, and roll slowly ahead with straight arms.", "לכווץ את הבטן ואת הישבן, ולגלגל לאט קדימה בידיים ישרות."),
                new("Go only as far as the back stays steady, with the body above the floor.", "להתרחק רק עד איפה שהגב נשאר יציב, כשהגוף מעל הרצפה."),
                new("Pull the wheel back under the shoulders.", "למשוך את הגלגל חזרה, אל מתחת לכתפיים."),
            ],
            Watch = new("The lower back doesn't sink. The moment it does, that was too far.", "הגב התחתון לא שוקע. ברגע שהוא שוקע, הגעתם רחוק מדי."),
            MakeEasier = new("A shorter way, with a wall that stops the wheel.", "דרך קצרה יותר, עם קיר שעוצר את הגלגל."),
            MakeHarder = new("Stop for 2 seconds at the far end.", "לעצור 2 שניות בקצה."),
        },
        new(ExerciseId.WheelDiagonal, ExerciseGroup.Core, 5, SideRule.Alternate)
        {
            Sets = 2, Amount = 4, Needs = [Equipment.Wheel], Easier = ExerciseId.WheelRollout,
            Name = new("Diagonal rollout on the knees", "גלגול באלכסון על הברכיים"),
            Why = new("Like the full rollout, with more work for the sides of the belly.", "כמו הגלגול המלא, עם יותר עבודה לצדי הבטן."),
            Who = new("Those who do 8 full rollouts with a steady back. Not when the shoulders or the lower back hurt. Needs an ab wheel and something soft under the knees.", "למי שעושים 8 גלגולים מלאים בגב יציב. לא כשהכתפיים או הגב התחתון כואבים. צריך גלגל בטן ומשהו רך מתחת לברכיים."),
            How =
            [
                new("Kneel, hold the wheel under the shoulders, and turn it a little to one side.", "לכרוע על הברכיים, לאחוז בגלגל מתחת לכתפיים, ולהפנות אותו מעט לצד אחד."),
                new("Tighten the belly, and roll slowly ahead and to that side, with straight arms.", "לכווץ את הבטן, ולגלגל לאט קדימה ולאותו צד, בידיים ישרות."),
                new("Pull the wheel back to the middle, and change sides.", "למשוך את הגלגל חזרה לאמצע, ולהחליף צד."),
            ],
            Watch = new("The pelvis stays level and doesn't twist, and the lower back doesn't sink.", "האגן נשאר ישר ולא מתפתל, והגב התחתון לא שוקע."),
            MakeEasier = new("A shorter way, or straight ahead.", "דרך קצרה יותר, או ישר קדימה."),
            MakeHarder = new("Stop for a moment at the far end.", "לעצור לרגע בקצה."),
        },
        new(ExerciseId.PlankReach, ExerciseGroup.Core, 4, SideRule.Alternate)
        {
            Sets = 2, Amount = 6, Easier = ExerciseId.ShoulderTap,
            Name = new("Plank with opposite arm and leg", "פלאנק עם יד ורגל נגדיות"),
            Why = new("Works the belly and the shoulders, which keep the body from turning when only one hand and one foot are on the floor.", "מפעיל את הבטן ואת הכתפיים, ששומרות שהגוף לא יסתובב כשרק יד אחת ורגל אחת על הרצפה."),
            Who = new("Those who do shoulder taps with ease, and the same movement on hands and knees. Needs only a mat.", "למי שעושים נגיעות כתף בקלות, וגם את אותה תנועה על ידיים וברכיים. צריך רק מזרן."),
            How =
            [
                new("Stand on the hands and toes, hands under the shoulders and feet wide.", "לעמוד על כפות הידיים והאצבעות, ידיים מתחת לכתפיים ורגליים בפיסוק."),
                new("Lift one arm ahead and the opposite leg a little off the floor, slowly.", "להרים לאט יד אחת קדימה, ואת הרגל הנגדית מעט מהרצפה."),
                new("Hold for a moment, put both back quietly, and change sides.", "להחזיק רגע, להחזיר את שתיהן בשקט, ולהחליף צד."),
            ],
            Watch = new("The pelvis stays level and the lower back doesn't sink. When it does, stop.", "האגן נשאר ישר והגב התחתון לא שוקע. כשהוא שוקע, עוצרים."),
            MakeEasier = new("Only an arm or only a leg, or on hands and knees.", "רק יד או רק רגל, או על ידיים וברכיים."),
            MakeHarder = new("Hold for 3 seconds at the top.", "להחזיק 3 שניות למעלה."),
        },
        new(ExerciseId.WristRaise, ExerciseGroup.Upper, 2, SideRule.None)
        {
            Sets = 2, Amount = 12, Needs = [Equipment.Dumbbells],
            Name = new("Wrist raises with dumbbells", "הרמת כפות הידיים עם משקולות"),
            Why = new("Works the back of the forearm, the side that gripping uses less.", "מחזק את גב האמה, הצד שעובד פחות באחיזה."),
            Who = new("Those who grip a lot, such as climbers, and want to work the other side of the forearm too. Needs two light dumbbells.", "למי שאוחזים הרבה, כמו מטפסים, ורוצים לעבוד גם על הצד השני של האמה. צריך שתי משקולות קלות."),
            How =
            [
                new("Stand with the elbows bent and close to the ribs, a light dumbbell in each hand and the palms down.", "לעמוד במרפקים כפופים וקרובים לצלעות, משקולת קלה בכל יד וכפות הידיים למטה."),
                new("Lift only the hands, from the wrists. The forearms stay still.", "להרים רק את כפות הידיים, מפרק כף היד. האמות לא זזות."),
                new("Go down slowly, as far as is comfortable.", "לרדת לאט, עד כמה שנוח."),
            ],
            Watch = new("A light weight and a slow way down. Stop if the wrist or the elbow hurts.", "משקל קל וירידה איטית. עוצרים אם כואב בפרק כף היד או במרפק."),
            MakeEasier = new("Without a weight, or with a small bottle of water.", "בלי משקל, או עם בקבוק מים קטן."),
            MakeHarder = new("Go down in 4 seconds.", "לרדת ב-4 שניות."),
        },
        new(ExerciseId.ForearmStretch, ExerciseGroup.Mobility, 1, SideRule.Halfway)
        {
            Sets = 1, Amount = 60, IsTime = true, IsHeld = true,
            Name = new("Forearm stretch", "מתיחת אמה"),
            Why = new("Stretches the inner side of the forearm, where the muscles that close the fingers are.", "מותח את הצד הפנימי של האמה, שבו השרירים שסוגרים את האצבעות."),
            Who = new("Those who grip or type a lot, and want a short stretch after it. Nothing is needed.", "למי שאוחזים או מקלידים הרבה, ורוצים מתיחה קצרה אחרי זה. לא צריך שום דבר."),
            How =
            [
                new("Hold one arm straight ahead, with the palm up.", "להושיט יד אחת ישרה קדימה, כף היד למעלה."),
                new("Let the fingers drop toward the floor, and with the other hand bring them gently toward the body.", "להוריד את האצבעות לכיוון הרצפה, ובעזרת היד השנייה לקרב אותן בעדינות לגוף."),
                new("Stay at a light stretch and keep breathing. Change sides in the middle.", "להישאר במתיחה קלה ולהמשיך לנשום. באמצע מחליפים צד."),
            ],
            Watch = new("A light stretch, not pain in the wrist. If the fingers tingle, let go a little.", "מתיחה קלה, לא כאב בפרק כף היד. אם מרגישים נימול באצבעות, משחררים קצת."),
            MakeEasier = new("Bend the elbow a little.", "לכופף מעט את המרפק."),
        },
        new(ExerciseId.KneeToElbowPushUp, ExerciseGroup.Upper, 4, SideRule.Alternate)
        {
            Sets = 2, Amount = 4, Easier = ExerciseId.PushUp,
            Name = new("Push-up with a knee to the elbow", "שכיבות סמיכה עם ברך למרפק"),
            Why = new("Works the chest and the arms together with the belly and the front of the hip, on one foot.", "מפעיל את החזה והידיים יחד עם הבטן וקדמת הירך, על רגל אחת."),
            Who = new("Those who do ten full push-ups with ease and want movement in them. It is also called a Spiderman push-up.", "למי שעושים בקלות עשר שכיבות סמיכה מלאות ורוצים להוסיף להן תנועה. קוראים לזה גם שכיבת סמיכה ספיידרמן."),
            How =
            [
                new("Stand on the hands and toes, the body in one line.", "לעמוד על כפות הידיים והאצבעות, והגוף בקו ישר."),
                new("Go down slowly, and on the way bring one knee out to the side, toward the elbow.", "לרדת לאט, ותוך כדי הירידה להביא ברך אחת הצידה, לכיוון המרפק."),
                new("Push up, put the foot back, and change sides.", "לעלות, להחזיר את הרגל, ולהחליף צד."),
            ],
            Watch = new("The lower back doesn't sink, and the pelvis hardly turns. The knee goes only as far as is comfortable.", "הגב התחתון לא שוקע, והאגן כמעט לא מסתובב. הברך מגיעה רק עד כמה שנוח."),
            MakeEasier = new("Bring the knee to the side without going down.", "להביא את הברך הצידה בלי לרדת."),
            MakeHarder = new("Stop for 2 seconds at the bottom.", "לעצור 2 שניות למטה."),
        },
        new(ExerciseId.PushUpReach, ExerciseGroup.Upper, 4, SideRule.Alternate)
        {
            Sets = 2, Amount = 4, Easier = ExerciseId.PushUp,
            Name = new("Push-up, then opposite arm and leg", "שכיבת סמיכה ואז יד ורגל נגדיות"),
            Why = new("Works the chest and the arms, and then the belly and the shoulders, which keep the body from turning.", "מפעיל את החזה והידיים, ואחר כך את הבטן והכתפיים, ששומרות שהגוף לא יסתובב."),
            Who = new("Those who do full push-ups with ease, and also the plank with opposite arm and leg.", "למי שעושים בקלות שכיבות סמיכה מלאות, וגם פלאנק עם יד ורגל נגדיות."),
            How =
            [
                new("Do one slow push-up, the feet apart.", "לעשות שכיבת סמיכה אחת, לאט, ברגליים בפיסוק."),
                new("At the top, lift one arm ahead and the opposite leg a little off the floor, and hold for a moment.", "למעלה, להרים יד אחת קדימה ואת הרגל הנגדית מעט מהרצפה, ולהחזיק רגע."),
                new("Put both back quietly, and change sides the next time.", "להחזיר את שתיהן בשקט, ובפעם הבאה להחליף צד."),
            ],
            Watch = new("The pelvis stays level. When it turns or the lower back sinks, stop.", "האגן נשאר ישר. כשהוא מסתובב או שהגב התחתון שוקע, עוצרים."),
            MakeEasier = new("On the knees, and lift only an arm.", "על הברכיים, ולהרים רק יד."),
            MakeHarder = new("Hold the arm and the leg up for 3 seconds.", "להחזיק את היד והרגל למעלה 3 שניות."),
        },
    ];

    private static readonly Dictionary<ExerciseId, Exercise> ById = All.ToDictionary(e => e.Id);

    public static Exercise? Find(ExerciseId id) => ById.GetValueOrDefault(id);

    public static Exercise Get(ExerciseId id) => Find(id) ?? throw new ArgumentOutOfRangeException(nameof(id), id, "This exercise isn't in the library.");
}
