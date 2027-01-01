namespace Workouts;

/// <summary>With shoes or without: how the figure is drawn, and a line of advice where it makes a difference.</summary>
public static class Footwear
{
    /// <summary>
    /// Drawn in shoes: standing with a weight or a band, steps, jumping, running and the outdoor gym.
    /// Everything on a mat, the stretches, the balance and the rolling are drawn with bare feet.
    /// </summary>
    private static readonly HashSet<int> InShoes =
    [
        1, 2, 3, 4, 5, 6, 7, 8, 12, 19, 40, 41, 43, 44, 46, 47, 48, 53, 57, 60, 66, 67, 68, 69, 70, 71, 72, 82, 83, 84,
        .. Enumerable.Range(95, 18), // from the rope at the side to the step-up on a bench
        121, 122, 123, 124, 125, 131, 132, 133, 134, 135, 137, 138, 139, 140, 141, 142, 143, 144, 150, 155, 156, 157, 158, 159, 163, 164, 165, 166, 172,
    ];

    private static readonly HashSet<int> Jumps = [4, 5, 95, 96, 97, 98, 99, 122, 123, 124, 125, 155, 157, 158];

    /// <summary>The feet push against the floor, so a sock would slip.</summary>
    private static readonly HashSet<int> Pushing = [6, 7, 8, 9, 14, 15, 23, 29, 41, 42, 44, 57, 60, 62, 63, 65, 74, 75, 76, 77, 78, 82, 83, 91, 92, 119, 120, 126, 127, 128, 129, 136, 151, 153, 160, 161, 162, 171, 174, 175];

    public static bool IsBare(ExerciseId exercise) => !InShoes.Contains((int)exercise);

    /// <summary>What to wear on the feet; null where it makes no difference that we know of.</summary>
    public static Text? Advice(ExerciseId exercise) =>
        Jumps.Contains((int)exercise) ? new("Better in shoes. Barefoot is a new load for the foot, so get used to it slowly, with only a few jumps.", "עדיף בנעליים. יחף זה עומס חדש לכף הרגל, אז מתרגלים לזה לאט ובמעט קפיצות.")
        : Pushing.Contains((int)exercise) ? new("Barefoot or in shoes. With only socks you may slip on a smooth floor.", "יחף או בנעליים. עם גרביים בלבד אפשר להחליק על רצפה חלקה.")
        : null;
}
