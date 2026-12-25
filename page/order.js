// The same workout in another order: each exercise twice in a row, and then the next one. Pure, so it is tested in Node.
export const SECONDS = ['30', '45', '60'];

/**
 * One time through the exercises, two sets of each. An exercise of one side at a time is one long set: the right side for so
 * many seconds, and then the left. A step that is short on purpose, such as small hops, stays short.
 * @param {(number: number) => boolean} changesHalfway
 */
export function twiceInARow(workout, seconds, changesHalfway) {
    const steps = workout.steps.filter((step, i, all) => all.findIndex(s => s.exercise === step.exercise) === i);
    return {
        ...workout, rounds: 1, steps: steps.flatMap(step => {
            const isShort = step.amount < workout.amount;
            if (changesHalfway(step.exercise)) {
                return [{ ...step, amount: 2 * seconds }];
            }
            const set = { ...step, amount: isShort ? Math.min(step.amount, seconds) : seconds };
            return [set, set];
        }),
    };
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
