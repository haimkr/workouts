// The clock of a workout, without a page, a sound or a time of its own: the caller says what time it is, in milliseconds.
// So all of it is tested in Node (tests/js/clock.test.mjs).
export const READY_MS = 10_000;
/** To turn over between one side and the other: more than the workout says, and not a rest, since the other side is fresh. */
export const TURN_MS = 5_000;

/** With no tick for so long, the page was asleep: the clock stops where it was last seen and doesn't run on alone. */
export const GAP_MS = 2_000;

/**
 * The whole workout: a moment to get ready, then work and rest, with no rest after the last one.
 * In a pause, `at` is already the exercise that comes next. An exercise of two sides is one part: the first side until `sideAt`, then `turn`, then the second.
 * @param {(number: number) => boolean} changesHalfway
 */
export function timeline(workout, changesHalfway) {
    const parts = [{ part: 'ready', round: 1, at: 0, exercise: workout.steps[0].exercise, ms: READY_MS, sideAt: null }];
    let rest = 0;
    for (let round = 1; round <= workout.rounds; round++) {
        workout.steps.forEach((step, at) => {
            if (rest > 0) {
                parts.push({ part: 'rest', round, at, exercise: step.exercise, ms: rest, sideAt: null });
            }
            const ms = step.amount * 1000;
            parts.push({ part: 'work', round, at, exercise: step.exercise, ...(changesHalfway(step.exercise) ? { ms: ms + TURN_MS, sideAt: ms / 2, turn: TURN_MS } : { ms, sideAt: null }) });
            rest = step.rest * 1000;
        });
    }
    return parts;
}

export const minutes = parts => Math.max(1, Math.round(parts.reduce((sum, p) => sum + p.ms, 0) / 60_000));

/** status: running, paused or over. isWhole: over, and nothing was skipped. */
export const begin = now => ({ index: 0, elapsed: 0, seen: now, status: 'running', skipped: 0, isWhole: false });

/**
 * @param {'tick'|'pause'|'resume'|'skip'|'stop'} event
 * @returns {{state: object, cues: string[]}} the new state, and the sounds to make now: tick, side, work, rest, end
 */
export function next(parts, state, event, now) {
    if (state.status === 'over') {
        return { state, cues: [] };
    }
    if (event === 'resume') {
        return { state: state.status === 'paused' ? { ...state, status: 'running', seen: now } : state, cues: [] };
    }
    const cues = [];
    let s = { ...state };
    if (s.status === 'running') {
        const passed = Math.max(0, now - s.seen);
        s.seen = now;
        if (passed > GAP_MS) {
            s.status = 'paused';
        } else {
            s = run(parts, s, passed, cues);
        }
    }
    if (s.status === 'over') {
        return { state: s, cues };
    }
    if (event === 'pause') {
        s.status = 'paused';
    } else if (event === 'stop') {
        s.status = 'over';
    } else if (event === 'skip') {
        s.skipped += parts[s.index].part === 'work' ? 1 : 0;
        s = enter(parts, s, 0, cues);
    }
    return { state: s, cues };
}

function run(parts, s, passed, cues) {
    let left = passed;
    while (s.status !== 'over') {
        const part = parts[s.index];
        const to = Math.min(part.ms, s.elapsed + left);
        // By crossing and not by an exact second, so a late tick loses nothing.
        const crossed = at => s.elapsed < at && at <= to;
        if (part.sideAt !== null && crossed(part.sideAt)) {
            cues.push('side');
        }
        const starts = part.part !== 'work' ? part.ms : part.sideAt !== null ? part.sideAt + part.turn : null; // three ticks before it
        if (starts !== null && [3000, 2000, 1000].some(before => crossed(starts - before))) {
            cues.push('tick');
        }
        if (part.sideAt !== null && crossed(starts)) {
            cues.push('work');
        }
        left -= to - s.elapsed;
        s = { ...s, elapsed: to };
        if (to < part.ms) {
            break;
        }
        s = enter(parts, s, 0, cues);
    }
    return s;
}

function enter(parts, s, elapsed, cues) {
    if (s.index + 1 >= parts.length) {
        cues.push('end');
        return { ...s, status: 'over', isWhole: s.skipped === 0 };
    }
    cues.push(parts[s.index + 1].part);
    return { ...s, index: s.index + 1, elapsed };
}

/** What to show. In an exercise that changes sides halfway, side is 1, 'turn' or 2, and what is left is of that side. */
export function view(parts, state) {
    const part = parts[state.index];
    const [side, until] = part.sideAt === null ? [null, part.ms]
        : state.elapsed < part.sideAt ? [1, part.sideAt] : state.elapsed < part.sideAt + part.turn ? ['turn', part.sideAt + part.turn] : [2, part.ms];
    return {
        ...part,
        left: Math.ceil((until - state.elapsed) / 1000),
        side,
        next: part.part === 'work' ? parts.slice(state.index + 1).find(p => p.part === 'work')?.exercise ?? null : null,
    };
}

const HINT = 6000; // milliseconds for one sentence

/**
 * What to remind the person of now: one sentence after another, how the exercise is done and what to look after. In a rest it is how the next one begins;
 * in the exercise the most important one comes first, then how to make it easier and harder, and each round goes on from other ones.
 * @param {{how: object[], watch: object, makeEasier: object, makeHarder: object}} exercise
 * @param {boolean} hasWays the easier and the harder way are already on the screen
 * @returns {{text: object, label: string?}} the label is the name of a text of the page that comes before it
 */
export function hintAt({ how, watch, makeEasier, makeHarder }, part, elapsed, hasWays = false) {
    const [first, ...others] = [watch, ...how].map(text => ({ text }));
    const ways = hasWays ? [] : [['easier', makeEasier], ['harder', makeHarder]].filter(w => w[1]).map(([label, text]) => ({ label, text }));
    const all = part.part === 'work' ? [first, ...ways, ...others] : [...others, first];
    return all[(Math.floor(elapsed / HINT) + (part.part === 'work' ? 3 * (part.round - 1) : 0)) % all.length];
}

/** The state at a place in the workout, for a clock that follows a sound instead of the time. */
export function place(parts, ms, { status, skipped }) {
    let left = Math.max(0, ms);
    for (let index = 0; index < parts.length; index++) {
        if (left < parts[index].ms) {
            return { index, elapsed: left, seen: 0, status, skipped, isWhole: false };
        }
        left -= parts[index].ms;
    }
    return { index: parts.length - 1, elapsed: parts.at(-1).ms, seen: 0, status: 'over', skipped, isWhole: skipped === 0 };
}

/** Where a part begins, in milliseconds. */
export const beginning = (parts, index) => parts.slice(0, index).reduce((sum, p) => sum + p.ms, 0);
