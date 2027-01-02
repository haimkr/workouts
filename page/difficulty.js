// How hard a workout is, 1 to 5: the same sum as Difficulty.cs, for a workout that comes from a link or was made here. tools/check-pages.mjs compares the two on all the ready workouts.
const USUAL_WORK = 0.65, USUAL_MINUTES = 10, SECONDS_OF_ONE = 3, MAX = 5;

/** @param {(number: number) => number} levelOf the level of an exercise. The workout is without the warm-up that was put before it. */
export function difficulty({ rounds, steps }, levelOf) {
    let work = 0, rest = 0, hard = 0;
    for (const step of steps) {
        const seconds = step.unit === 's' ? step.amount : step.amount * SECONDS_OF_ONE;
        work += seconds;
        rest += step.rest;
        hard += seconds * levelOf(step.exercise);
    }
    const minutes = (work + rest) * rounds / 60;
    const score = hard / work + 2 * (work / (work + rest) - USUAL_WORK) + 0.4 * Math.log2(Math.max(3, minutes) / USUAL_MINUTES);
    const levels = [...new Set(steps.map(s => s.exercise))].map(levelOf);
    return levels.filter(l => l === MAX).length > 1 ? MAX : Math.min(MAX, Math.max(1, Math.round(Math.max(score, Math.max(...levels) - 1))));
}
