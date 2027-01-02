/** The place of a day in the cycle, by the person's own clock, as DateOnly.DayNumber % days in C#. */
export function placeInCycle(date, days) {
    const DAY_NUMBER_OF_1970 = 719_162;
    return (DAY_NUMBER_OF_1970 + Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000) % days;
}

/**
 * Those of the chosen level, and where there is hardly any, also those that are the nearest to it: two at least, so that tomorrow has another one.
 * The easier ones come first, so that who chose an easy level gets a harder workout only when nothing easier is left. ReadyWorkouts.On in C# does the same.
 */
export function nearest(all, level) {
    const enough = Math.min(2, all.length);
    for (let far = 0; ; far++) {
        for (const most of [level + far - 1, level + far]) {
            const some = all.filter(r => r.level >= level - far && r.level <= most);
            if (some.length >= enough) {
                return some;
            }
        }
    }
}
