// A warm-up that is put before any workout, by the person's choice. It becomes steps of the workout itself, so the voice, the music, the time
// and the link know it, and no code needs anything new. Pure, so it is tested in Node.
import { writeCode } from './code.js';
import { isSet, warmUpOf } from './order.js';

const REST = 10;
/** By number and seconds. The quiet one has no jumps: marching, and between it a squat and a hip hinge. The other runs in place. */
const STEPS = {
    quiet: [[121, 40], [6, 30], [121, 40], [41, 30], [121, 40]],
    aerobic: [[121, 40], [122, 40], [123, 40], [124, 30], [122, 40]],
};
export const WARM = ['none', ...Object.keys(STEPS)];

/** Which of them a workout begins with. */
export const attachedOf = ({ rounds, steps }) => Object.keys(STEPS).find(kind => rounds === 1 && steps.length > STEPS[kind].length
    && STEPS[kind].every(([exercise, amount], i) => steps[i].exercise === exercise && steps[i].unit === 's' && steps[i].amount === amount && steps[i].rest === REST)) ?? 'none';

/** The warm-up, and the rest of the workout as it was before, in its rounds. */
export function apart(workout) {
    const kind = attachedOf(workout);
    if (kind === 'none') {
        return { kind, warm: [], workout };
    }
    const count = STEPS[kind].length;
    const steps = workout.steps.slice(count);
    const same = (a, b) => ['exercise', 'unit', 'amount', 'rest', 'revision'].every(key => a[key] === b[key]);
    const size = steps.findIndex((_, i) => i > 1 && steps.length % i === 0 && steps.every((s, j) => same(s, steps[j % i])));
    const isRounds = size > 0 && !isSet({ steps });
    return { kind, warm: workout.steps.slice(0, count), workout: { ...workout, rounds: isRounds ? steps.length / size : 1, steps: isRounds ? steps.slice(0, size) : steps } };
}

/**
 * The same workout with this warm-up, or without one. It stays as it is where none belongs: stretching, a warm-up, one exercise alone,
 * repetitions without a clock, a workout that has a warm-up of its own, and one that would grow outside the limits of a link.
 */
export function withWarm(whole, kind, exercises) {
    const { workout } = apart(whole);
    const isFit = !['m', 'w'].includes(workout.kind) && workout.steps.every(s => s.unit === 's') && new Set(workout.steps.map(s => s.exercise)).size > 1
        && warmUpOf(workout, n => exercises[n]?.warm.length > 0) === 0;
    if (kind === 'none' || !isFit) {
        return workout;
    }
    const warm = STEPS[kind].map(([exercise, amount]) => ({ exercise, revision: exercises[exercise].revision, unit: 's', amount, rest: REST }));
    const made = { ...workout, rounds: 1, steps: [...warm, ...Array(workout.rounds).fill(workout.steps).flat()] };
    return writeCode(made) === null ? workout : made;
}

/** What can be chosen for this workout; nothing when no warm-up fits. */
export const choicesOf = (workout, exercises) => WARM.filter(kind => kind === 'none' || attachedOf(withWarm(workout, kind, exercises)) === kind);
