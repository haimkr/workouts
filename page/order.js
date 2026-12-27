// The same workout in another order: all the times of an exercise in a row, and then the next one. Pure, so it is tested in Node.
export const SECONDS = ['30', '45', '60'];
export const TIMES = ['auto', '2', '3'];
const LONGEST_SIDE = 60;

/** A workout in which an exercise follows itself was made in that order on purpose, such as four planks in a row, and it stays as it is. */
export const isSet = workout => workout.steps.some((step, i, all) => step.exercise === all[i + 1]?.exercise);

/**
 * Once through the exercises, each a few times in a row. With 'auto' it is as many times as is usual for that exercise, and
 * the seconds of the workout; a workout of one round is short on purpose, and stays so. Else two or three times, for so many
 * seconds; a step that is short on purpose, such as small hops, stays short. An exercise of one side at a time is the right
 * side and then the left, which count as two times.
 * @param {(number: number) => {sets: number, hasSides: boolean}} about
 */
export function inARow(workout, times, seconds, about) {
    if (isSet(workout)) {
        return workout;
    }
    const steps = workout.steps.filter((step, i, all) => all.findIndex(s => s.exercise === step.exercise) === i);
    return {
        ...workout, rounds: 1, steps: steps.flatMap(step => {
            const { sets, hasSides } = about(step.exercise);
            let count = times === 'auto' ? (workout.rounds === 1 ? 1 : sets) : Number(times);
            let amount = times === 'auto' ? step.amount : step.amount < workout.amount ? Math.min(step.amount, seconds) : seconds;
            if (hasSides && step.amount < workout.amount) {
                count = times === 'auto' ? count : count - 1; // short on purpose, so the sides don't grow
                amount = step.amount;
            } else if (hasSides) {
                const all = times === 'auto' ? amount * count : 2 * seconds * (count - 1);
                count = all > 2 * LONGEST_SIDE || (times !== 'auto' && count > 2) ? 2 : 1;
                amount = all / count;
            }
            return Array(count).fill({ ...step, amount });
        }),
    };
}

/**
 * How many steps at the start are a warm-up, so the page can say so. No code says it: they are different exercises that suit a warm-up,
 * each once, with a rest shorter than that of the workout. A workout that is all a warm-up has no such part.
 * @param {(number: number) => boolean} suits
 */
export function warmUpOf({ kind, rounds, rest, steps }, suits) {
    const found = steps.findIndex((s, i) => !suits(s.exercise) || s.rest >= rest || steps.some((other, j) => j !== i && other.exercise === s.exercise));
    return kind === 'w' || rounds > 1 || found < 0 ? 0 : found;
}

/** Where a step is as a person counts: which exercise of how many, and which time of how many when it repeats. */
export function countedAt(steps, at) {
    const groups = together(steps);
    let before = 0;
    const group = groups.findIndex(g => (before += g.times) > at);
    const { times } = groups[group];
    return { exercise: group + 1, exercises: groups.length, time: at - (before - times) + 1, times };
}

/** The steps, with those that repeat one after the other together. */
export function together(steps) {
    const groups = [];
    for (const step of steps) {
        const last = groups.at(-1);
        if (last && ['exercise', 'unit', 'amount', 'rest'].every(key => last.step[key] === step[key])) {
            last.times++;
        } else {
            groups.push({ step, times: 1 });
        }
    }
    return groups;
}
