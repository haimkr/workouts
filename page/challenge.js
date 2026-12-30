// The challenges: a test of the most one can do at once, two weeks of three workouts made of parts of it, and a new test. Pure, so it is tested in Node;
// challenge-page.js shows them. The parts, the rests and the order are our own judgement (DESIGN §7).
export const IN_BLOCK = 6;
const WEEK = 3;
/** kinds are from easy to hard, enough is from how many it is time for the next kind, and few until how many the one before suits more. */
export const CHALLENGES = {
    push: { kinds: [60, 61, 62], goals: [20, 40, 60, 80], unit: 'r', most: 300, enough: { 60: 30, 61: 25 }, few: 4 },
    plank: { kinds: [21, 14], goals: [60, 90, 120, 180], unit: 's', most: 900, enough: { 21: 60 }, few: 15 },
};
export const PULLS = ['band', 'none'];
const HARD_REST = 90, REST = 60, SHORT = 45;
/** Between two exercises of a pair: only to take the band. */
export const PAIR = 8;

const KEPT = 60; // tests and workouts that are kept
const isDay = day => typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day));
const isCount = (n, most) => Number.isInteger(n) && n >= 0 && n <= most;

/** What was kept in the browser, or null: also when anything in it isn't as it should be. */
export function parse(id, saved) {
    const { kinds, goals, most } = CHALLENGES[id];
    try {
        const { kind, goal, pull, at, tests, done } = JSON.parse(saved);
        const isGood = kinds.includes(kind) && goals.includes(goal) && PULLS.includes(pull) && isCount(at, IN_BLOCK) && Array.isArray(tests) && Array.isArray(done);
        return !isGood ? null : {
            kind, goal, pull, at,
            tests: tests.filter(x => isDay(x?.day) && kinds.includes(x.kind) && isCount(x.count, most)).map(({ day, kind, count }) => ({ day, kind, count })).slice(-KEPT),
            done: done.filter(x => isDay(x?.day) && isCount(x.total, 99_999)).map(({ day, total }) => ({ day, total })).slice(-KEPT),
        };
    } catch {
        return null;
    }
}

export const begin = id => ({ kind: CHALLENGES[id].kinds.at(-1), goal: CHALLENGES[id].goals[0], pull: 'band', at: 0, tests: [], done: [] });

/** The last test of the kind that is trained now, or null. */
export const lastTest = state => state.tests.findLast(x => x.kind === state.kind) ?? null;
/** Whether a test comes next: at the beginning, after six workouts, and after another kind was chosen. */
export const isTestNext = state => !lastTest(state) || lastTest(state).count === 0 || state.at >= IN_BLOCK;

export const addTest = (state, count, day) => ({ ...state, at: 0, tests: [...state.tests, { day, kind: state.kind, count }].slice(-KEPT) });
export const addDone = (state, total, day) => ({ ...state, at: Math.min(IN_BLOCK, state.at + 1), done: [...state.done, { day, total }].slice(-KEPT) });

/** Back to a workout that was marked as done, as if it and those after it weren't. */
export const backTo = (state, at) => at >= state.at ? state : { ...state, at, done: state.done.slice(0, Math.max(0, state.done.length - (state.at - at))) };
/** Without the last test, as long as no workout was done after it. */
export function withoutTest(state) {
    if (state.at > 0 || state.tests.length === 0) {
        return state;
    }
    const tests = state.tests.slice(0, -1);
    return { ...state, tests, at: tests.some(x => x.kind === state.kind) ? IN_BLOCK : 0 };
}

/**
 * What to say after a test: 'goal' when it was reached with the hardest kind, 'harder' or 'easier' when another kind suits more, or null.
 * An easier kind has its own end: it leads to the next one, and not to the goal.
 */
export function advice(id, state) {
    const { kinds, enough, few } = CHALLENGES[id], count = lastTest(state)?.count;
    if (count === undefined) {
        return null;
    }
    const at = kinds.indexOf(state.kind);
    return at < kinds.length - 1 ? count >= enough[state.kind] ? 'harder' : at > 0 && count < few ? 'easier' : null
        : count >= state.goal ? 'goal' : count < few ? 'easier' : null;
}
/** The goal after this one, or null. */
export const nextGoal = (id, goal) => CHALLENGES[id].goals.find(g => g > goal) ?? null;
/** The challenge to go on to. */
export const otherOf = id => id === 'push' ? 'plank' : 'push';

/**
 * The steps of the next workout: {exercise, amount, unit, rest}, with the seconds of rest after each. isMain is what the challenge counts, isOpen goes on as long as it goes well,
 * hasPair is followed at once by the exercise for the other side of the body, and side is 1 or 2 where each side is held by itself.
 */
export function stepsOf(id, state) {
    const { unit } = CHALLENGES[id], most = lastTest(state).count, day = state.at % WEEK, more = Math.floor(state.at / WEEK), { kind } = state;
    const part = share => unit === 's' ? Math.max(5, 5 * Math.round(most * share / 5)) : Math.max(1, Math.round(most * share));
    const main = (share, rest) => ({ exercise: kind, amount: part(share), unit, rest, isMain: true });
    const open = { ...main(0.5, 0), isOpen: true };
    const pairs = (count, share, rest, pair) => Array.from({ length: count }, () => [{ ...main(share, PAIR), hasPair: true }, { ...pair, unit: 'r', rest }]).flat();
    if (id === 'push') {
        const pull = { exercise: state.pull === 'band' ? [67, 66, 67][day] : 64, amount: 10 };
        const warm = { exercise: kind === 60 ? 66 : 60, amount: 8, unit: 'r', rest: 20 };
        const steps = kind !== 60 || state.pull === 'band' ? [warm] : [];
        if (day === 0) {
            steps.push(...pairs(3, 0.5 + 0.05 * more, REST, pull), main(0.5 + 0.05 * more, SHORT), ...(more ? [main(0.4, SHORT)] : []), { exercise: kind === 60 ? 21 : 14, amount: 20 + 10 * more, unit: 's', rest: 0 });
        } else if (day === 1) {
            const other = kind === 62 ? 126 : kind; // an easier day: other kinds of the same, each far from the end
            steps.push(...pairs(2, 0.45 + 0.05 * more, REST, pull), { ...main(0.3, SHORT), exercise: other }, { ...main(0.3, SHORT), exercise: other },
                ...(kind === 60 ? [] : [{ exercise: 63, amount: 10 + 4 * more, unit: 'r', rest: SHORT }]), { exercise: kind === 62 ? 14 : 21, amount: 20 + 10 * more, unit: 's', rest: 0 });
        } else {
            steps.push(...pairs(2 + more, 0.6 + 0.05 * more, HARD_REST, pull), open);
        }
        return steps;
    }
    const bridge = { exercise: 9, amount: 10 }, sideways = kind === 14 ? 15 : 22, hold = Math.min(45, part(0.35));
    const sides = [{ exercise: sideways, amount: hold, unit: 's', rest: 5, side: 1 }, { exercise: sideways, amount: hold, unit: 's', rest: SHORT, side: 2 }];
    return day === 0 ? [...pairs(2, 0.5 + 0.05 * more, SHORT, bridge), main(0.5 + 0.05 * more, SHORT), ...(more ? [main(0.4, SHORT)] : []), main(0.4, 0)]
        : day === 1 ? [main(0.45, SHORT), ...sides, { exercise: kind === 14 ? 63 : 26, amount: 10 + 4 * more, unit: 'r', rest: SHORT }, ...sides, { ...bridge, unit: 'r', rest: 0 }]
            : [...pairs(2 + more, 0.65 + 0.05 * more, REST, bridge), open];
}

/** How long a spoken number may be, and up to which there are recordings: they lie one after the other in one file, sound/count-he.mp3 and count-en.mp3. */
export const SLOT = 1.5, SPOKEN = 100;
/** Another challenge that was begun and isn't at its goal yet: better to finish it first. Or 'push' for who begins with the plank. */
export function firstOther(id, state, other) {
    const isOn = s => !!s && s.tests.length > 0;
    const isReached = isOn(other) && advice(otherOf(id), other) === 'goal';
    return isReached || isOn(state) && !isOn(other) ? null : isOn(other) ? 'finish' : id === 'plank' ? 'begin' : null;
}

/** The seconds of one repetition when they are counted out loud. */
export const paceOf = exercise => [63, 26].includes(exercise) ? 2 : [64, 66, 67, 9].includes(exercise) ? 3 : 2.5;
export const secondsOf = step => step.unit === 's' ? step.amount : step.amount * paceOf(step.exercise);
/** Of a whole workout, with the time to get ready. */
export const minutesOf = steps => Math.max(1, Math.round((10 + steps.reduce((sum, s) => sum + secondsOf(s) + s.rest, 0)) / 60));

/** Steps that are the same one after the other, as one line of a list: pairs are [a, b] and the rest [a], with how many times. */
export function linesOf(steps) {
    const lines = [], same = (a, b) => a.length === b.length && a.every((s, i) => s.exercise === b[i].exercise && s.amount === b[i].amount && !s.isOpen === !b[i].isOpen);
    for (let i = 0; i < steps.length;) {
        const size = steps[i].hasPair || steps[i].side === 1 ? 2 : 1, set = steps.slice(i, i += size), last = lines.at(-1);
        last && same(last.set, set) ? last.times++ : lines.push({ set, times: 1 });
    }
    return lines;
}
