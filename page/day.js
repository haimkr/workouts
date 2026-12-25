/** The place of a day in the cycle, by the person's own clock, as DateOnly.DayNumber % days in C#. */
export function placeInCycle(date, days) {
    const DAY_NUMBER_OF_1970 = 719_162;
    return (DAY_NUMBER_OF_1970 + Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000) % days;
}
