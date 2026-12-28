// Puts a workout together from four answers: how long, what there is, what to work on and how hard. Fixed rules of ours and
// chance between exercises that fit alike; the same answers and the same turn always give the same workout. Pure, so it is
// tested in Node.
import { minutes, timeline } from './clock.js';
import { fromWeek } from './program.js';

export const LENGTHS = ['5', '10', '20', '30'];
export const AREAS = ['whole', 'legs', 'belly', 'upper', 'stretch'];
export const STYLES = ['usual', 'beat'];
/** What a rhythm routine can be: with rounds a longer one says the same again and again, and stretching has no beat. */
export const BEAT_LENGTHS = ['5', '10', '15'];
export const BEAT_AREAS = ['whole', 'legs', 'belly', 'upper'];
const MOST_STEPS = 30, MOST_SETS = 4, FEWEST = 3, MOST = 9;
const SECONDS = { 1: 30, 2: 30, 3: 40, 4: 45, 5: 45 };
const REST = 15, WITH_WEIGHTS = 20;

const restOf = e => e.needs.some(n => ['dumbbells', 'backpack'].includes(n)) ? WITH_WEIGHTS : REST;
const isWork = e => !e.notRecommended && !ONLY_WARM_UP.includes(e.number);
const works = (exercise, ...parts) => exercise.main.some(p => parts.includes(p));
/** What a place in the workout is for. */
const KINDS = {
    squat: e => e.group === 'Legs' && works(e, 'thighfront'),
    hinge: e => ['Legs', 'Pelvis'].includes(e.group) && works(e, 'thighback', 'buttocks') && !works(e, 'thighfront'),
    hip: e => ['Legs', 'Pelvis'].includes(e.group) && works(e, 'hipside'),
    calf: e => e.group === 'Calf',
    push: e => e.group === 'Upper' && works(e, 'chest', 'shoulders', 'backarm') && !works(e, 'upperback', 'belly'),
    pull: e => e.group === 'Upper' && works(e, 'upperback', 'frontarm', 'forearm'),
    front: e => e.group === 'Core' && works(e, 'belly') && !works(e, 'sides'),
    side: e => e.group === 'Core' && works(e, 'sides'),
    back: e => e.group === 'Core' && works(e, 'lowerback'),
    stretch: e => e.group === 'Mobility',
};
/** The order of the places, from the start again when it ends. */
const PLACES = {
    whole: ['squat', 'push', 'hinge', 'pull', 'front', 'calf', 'back', 'side', 'hip'],
    legs: ['squat', 'hinge', 'calf', 'hip'],
    belly: ['front', 'back', 'side', 'front'],
    upper: ['push', 'pull', 'push', 'pull', 'front'],
    stretch: ['stretch'],
};
/** What the warm-up prepares, in this order: first the whole body moves, and then what the workout is for. */
const WARM_UP = { whole: ['moving', 'legs', 'upper'], legs: ['moving', 'legs', 'legs'], belly: ['moving', 'core', 'core'], upper: ['moving', 'upper', 'upper'] };

/** Marching and easy running warm up. They are not what a workout is made of, and not a stretch. */
const ONLY_WARM_UP = [121, 122, 123, 124];

/** Simple movements that go up and down at an even pace, so they can be counted on the beat: those that are done standing, then the others. */
const STANDING = [6, 40, 41, 44, 125, 155, 156, 157, 158, 159];
const ON_THE_BEAT = [...STANDING, 9, 24, 27, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 49, 60, 61, 62, 63, 64, 65, 126, 128, 130, 160, 161, 162];
/** Nobody goes to a wall and back in a rest of ten seconds, so these come only with each other. */
const ON_THE_WALL = [139, 140, 141, 142, 143, 144];
const MOST_ROUNDS = 6;

/** Easy movements before the work, from those that suit it. Each turn begins from the next one in the list, so the workouts of a week don't all open alike. */
function warmUp(kinds, exercises, isFit, turn) {
    const chosen = [];
    kinds.forEach(kind => {
        const all = Object.keys(exercises).map(Number).filter(n => exercises[n].warm.includes(kind) && isFit(exercises[n], n) && !chosen.includes(n));
        all.length > 0 && chosen.push(all[turn % all.length]);
    });
    return chosen;
}

/** Chance that can be repeated. */
function chance(seed) {
    let state = Math.imul(seed + 1, 0x9e3779b1) >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let x = Math.imul(state ^ (state >>> 15), 1 | state);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

/** A rhythm routine: three to five exercises in rounds. Each works something else than the one before it, and those that are done standing come first. */
function buildBeat({ length, area, level }, exercises, turn) {
    const random = chance(turn);
    const target = Number(length);
    const all = numbers => numbers.filter(n => exercises[n] && !exercises[n].notRecommended && exercises[n].level <= Number(level)).map(n => ({ ...exercises[n], number: n }));
    const wall = all(ON_THE_WALL);
    const isOnWall = area === 'belly' && wall.length * MOST_ROUNDS * 0.5 >= target * 0.8 && random() < 0.4; // half a minute each time
    const wanted = (isOnWall ? wall : all(ON_THE_BEAT)).map(e => ({ e, wish: random() * 1.5 + (e.level === Number(level) ? 1 : 0) }));
    const places = isOnWall ? ['front', 'side'] : PLACES[area];
    const chosen = [];
    for (let i = 0, without = 0; chosen.length < 5 && without < places.length; i++) {
        const last = chosen.at(-1)?.main ?? [];
        const [best] = wanted.filter(({ e }) => !chosen.includes(e) && KINDS[places[i % places.length]](e))
            .map(({ e, wish }) => ({ e, wish: wish - (e.main[0] === last[0] ? 3 : 0) })).sort((a, b) => b.wish - a.wish);
        best && chosen.push(best.e);
        without = best ? 0 : without + 1;
    }
    if (chosen.length === 0) {
        return null;
    }
    const seconds = Number(level) >= 4 ? 30 : 20;
    const whole = (count, rounds) => {
        const some = chosen.slice(0, count);
        const inOrder = [...some.filter(e => STANDING.includes(e.number)), ...some.filter(e => !STANDING.includes(e.number))];
        return {
            kind: 'b', name: null, unit: 's', amount: seconds, rest: 10, rounds,
            steps: inOrder.map((e, i) => ({ exercise: e.number, revision: e.revision, unit: 's', amount: seconds, rest: i === inOrder.length - 1 ? 20 : 10 })),
        };
    };
    const usual = target < 10 ? 3 : target < 15 ? 4 : 5;
    let best = null;
    for (let count = Math.min(FEWEST, chosen.length); count <= chosen.length; count++) {
        for (let rounds = 2; rounds <= MOST_ROUNDS; rounds++) {
            const workout = whole(count, rounds);
            const time = timeline(workout, () => false).reduce((sum, p) => sum + p.ms, 0) / 60000;
            const cost = Math.abs(time - target) / target * 10 + Math.abs(count - usual) + Math.abs(rounds - 4) * 0.5;
            if (best === null || cost < best.cost) {
                best = { cost, workout };
            }
        }
    }
    return { workout: best.workout, isFew: chosen.length < FEWEST, isShort: minutes(timeline(best.workout, () => false)) < target * 0.75 };
}

/**
 * @param {{style: 'usual'|'beat', length: string, gear: string[], area: string, part: string, level: string}} answers area is one of AREAS, or empty when a part of the body was chosen
 * @param {object} exercises by number, as the page has them
 * @param {number} turn another workout for the same answers
 * @returns {{workout: object, isFew: boolean, isShort: boolean} | null} isFew: fewer exercises fit than there is time for; null when none does
 */
export function build({ style = 'usual', length, gear, area, part, level }, exercises, turn = 0) {
    if (style === 'beat') {
        return buildBeat({ length, area, level }, exercises, turn);
    }
    const random = chance(turn);
    const target = Number(length);
    const isStretch = area === 'stretch';
    const fits = Object.entries(exercises).map(([number, e]) => ({ ...e, number: Number(number) }))
        .filter(e => isWork(e) && e.level <= Number(level) && e.needs.every(n => gear.includes(n)));
    // First the level that was asked for and the equipment that somebody took out, and then chance.
    const wanted = fits.map(e => ({ e, wish: random() * 1.5 + (e.level === Number(level) ? 1 : 0) + (e.needs.length > 0 ? 0.8 : 0) }));

    const chosen = [];
    const take = isIn => {
        const last = chosen.at(-1)?.main ?? [];
        const [best] = wanted.filter(({ e }) => !chosen.includes(e) && isIn(e))
            .map(({ e, wish }) => ({ e, wish: wish - (e.main.some(p => last.includes(p)) ? 3 : 0) })).sort((a, b) => b.wish - a.wish);
        best && chosen.push(best.e);
        return Boolean(best);
    };
    if (part) {
        const isOther = e => e.group !== 'Mobility' && ![...e.main, ...e.also].includes(part);
        const isStrong = e => e.group !== 'Mobility' && e.main.includes(part);
        const own = fits.some(isStrong) ? isStrong : e => e.main.includes(part); // some parts are only stretched or rolled
        const places = [...PLACES.whole];
        while (chosen.length < MOST && take(own)) { // one for the part, and one for something else while it rests
            while (places.length > 0 && !take(e => isOther(e) && KINDS[places[0]](e))) {
                places.shift();
            }
            places.push(...places.splice(0, 1));
        }
    } else {
        let without = 0;
        for (let i = 0; chosen.length < MOST && without < PLACES[area].length; i++) {
            without = take(KINDS[PLACES[area][i % PLACES[area].length]]) ? 0 : without + 1;
        }
    }
    if (chosen.length === 0) {
        return null;
    }

    const step = (e, seconds, rest) => ({ exercise: e.number, revision: e.revision, unit: 's', amount: seconds, rest });
    const stepOf = e => e.level > 2 && e.seconds <= 20 && e.side !== 'halfway' ? step(e, Math.max(10, e.seconds), e.level > 3 ? 45 : 30) // a few hard ones, and a longer rest
        : e.side === 'halfway' ? step(e, isStretch || Number(level) > 2 ? 60 : 40, isStretch ? 10 : restOf(e)) : step(e, isStretch ? 45 : Math.min(SECONDS[level], Math.max(e.seconds, 20)), isStretch ? 10 : restOf(e));
    const before = target < 10 || isStretch ? [] : warmUp((WARM_UP[area] ?? WARM_UP.whole).slice(0, target === 10 ? 2 : 3), exercises,
        (e, n) => !e.notRecommended && e.level <= Number(level) && e.needs.length === 0 && !chosen.some(c => c.number === n),
        turn + AREAS.indexOf(area) + 1 + LENGTHS.indexOf(length) + Number(level))
        .map(n => step({ ...exercises[n], number: n }, 30, 10));
    const hasSides = n => exercises[n].side === 'halfway';
    const whole = (count, sets) => ({
        kind: isStretch ? 'm' : area === 'belly' ? 'c' : 's', name: null, unit: 's', amount: isStretch ? 45 : SECONDS[level], rest: isStretch ? 10 : REST, rounds: 1,
        steps: [...before, ...chosen.slice(0, count).flatMap(e => Array(sets).fill(stepOf(e)))],
    });
    // How many exercises, and how many times each: the nearest to the time, and between those alike not too many times.
    const usual = isStretch ? 1 : target < 10 ? 1 : target < 20 ? 2 : 3;
    let best = null;
    for (let count = Math.min(FEWEST, chosen.length); count <= chosen.length; count++) {
        for (let sets = 1; sets <= (isStretch ? 2 : MOST_SETS); sets++) {
            const workout = whole(count, sets);
            if (workout.steps.length > MOST_STEPS) {
                continue;
            }
            const time = timeline(workout, hasSides).reduce((sum, p) => sum + p.ms, 0) / 60000;
            const cost = Math.abs(time - target) / target * 10 + Math.abs(sets - usual);
            if (best === null || cost < best.cost) {
                best = { cost, workout };
            }
        }
    }
    const { workout } = best;
    const own = part ? chosen.filter(e => e.main.includes(part)) : chosen;
    return { workout, isFew: own.length < (part ? 2 : 4), isShort: minutes(timeline(workout, hasSides)) < target * 0.75 };
}

/** The equipment that has an exercise for the part, when nothing fits without it. */
export const missing = (part, exercises) => [...new Set(Object.values(exercises).filter(e => !e.notRecommended && e.main.includes(part)).flatMap(e => e.needs))];

/** Four weeks, three times a week: this workout and two more for the same answers. From the third week each exercise is five seconds longer. */
export function buildProgram(answers, exercises, turn, nameOf) {
    const week = [0, 1, 2].map(more => build(answers, exercises, turn + more)).map(({ workout }, i) => ({ ...workout, name: nameOf(i + 1) }));
    return fromWeek(week, { weeks: 4, name: nameOf(0), seconds: { from: 3, amount: 5 }, rounds: null });
}
