// A few workouts for a few weeks, as one code in a link (DESIGN.md §5). The C# side is src/Workouts/ProgramCode.cs, and tests/programs.json
// holds both to the same answers: a change here needs the same change there. Pure, so it is tested in Node.
import { isName, tidy, writeCode } from './code.js';
import { packer, unpacker } from './packed.js';

export const MAX = { length: 900, weeks: 12, workouts: 6, inWeek: 7, seconds: 30, rounds: 5 };

const KINDS = 'abcdefghijklmnopqrstuvwxyz';
/** What is inside, in three bits. Another number is from a later version of the page. */
const PROGRAM = 0;

export const isProgram = code => code.startsWith('2.');

/**
 * @param {string} code
 * @param {(number: number) => boolean} isKnown
 * @returns {{result: 'ok'|'bad'|'newer'|'unknown', program?: object, at?: number}} program: weeks, name, week (places in workouts, from 1), seconds and rounds ({from, amount} or null), workouts
 */
export function readProgram(code, isKnown) {
    const packed = isProgram(code) && code.length <= MAX.length && code.endsWith('z') ? unpacker(code.slice(2, -1)) : null;
    if (packed === null) {
        return { result: 'bad' };
    }
    try {
        if (packed.take(3) !== PROGRAM) {
            return { result: 'newer' };
        }
        const [weeks, name] = [packed.take(4) + 1, packed.name()];
        const week = Array.from({ length: packed.take(3) + 1 }, () => packed.take(3) + 1);
        const rule = count => packed.take(1) === 0 ? null : { from: packed.take(4) + 2, amount: packed.take(count) + 1 };
        const program = { weeks, name, week, seconds: rule(5), rounds: rule(3), workouts: Array.from({ length: Math.max(...week) }, () => readWorkout(packed)) };
        if (packed.take(1) === 1) {
            return { result: 'newer' }; // something that this page doesn't know comes after the workouts
        }
        if (writeProgram(program) !== code) {
            return { result: 'bad' }; // outside the limits, or not the one way to write it
        }
        const unknown = program.workouts.findIndex(w => w.steps.some(s => !isKnown(s.exercise)));
        return unknown >= 0 ? { result: 'unknown', at: unknown + 1 } : { result: 'ok', program };
    } catch (error) {
        if (error instanceof RangeError) {
            return { result: 'bad' };
        }
        throw error;
    }
}

function readWorkout(packed) {
    const [kind, name] = [KINDS[packed.take(5)] ?? '?', packed.name()];
    const amounts = () => packed.take(1) === 0 ? ['s', packed.work()] : ['r', packed.take(8)];
    const [unit, amount] = amounts();
    const [rest, rounds] = [packed.rest(), packed.take(5) + 1];
    const steps = Array.from({ length: packed.take(5) + 1 }, () => {
        const step = { exercise: packed.long(), unit, amount, rest, revision: 0 };
        if (packed.take(1) === 1) {
            const [hasAmount, hasRest, hasRevision] = [packed.take(1), packed.take(1), packed.take(1)];
            [step.unit, step.amount] = hasAmount ? amounts() : [unit, amount];
            step.rest = hasRest ? packed.rest() : rest;
            step.revision = hasRevision ? packed.take(7) : 0;
        }
        return step;
    });
    return { kind, name, unit, amount, rest, rounds, steps };
}

function putWorkout(packed, { kind, name, unit, amount, rest, rounds, steps }) {
    const putAmount = (u, a) => {
        packed.put(u === 's' ? 0 : 1, 1);
        u === 's' ? packed.work(a) : packed.put(a, 8);
    };
    packed.put(KINDS.indexOf(kind), 5);
    packed.name(name);
    putAmount(unit, amount);
    packed.rest(rest);
    packed.put(rounds - 1, 5);
    packed.put(steps.length - 1, 5);
    for (const s of steps) {
        const own = [s.unit !== unit || s.amount !== amount, s.rest !== rest, s.revision > 0];
        packed.long(s.exercise);
        packed.put(own.includes(true) ? 1 : 0, 1);
        if (own.includes(true)) {
            own.forEach(isOwn => packed.put(isOwn ? 1 : 0, 1));
            own[0] && putAmount(s.unit, s.amount);
            own[1] && packed.rest(s.rest);
            own[2] && packed.put(s.revision, 7);
        }
    }
}

const isMore = (rule, weeks, most) => rule === null || (rule.from >= 2 && rule.from <= weeks && rule.amount >= 1 && rule.amount <= most);

/** The workouts are in the order in which they first come, and each of them comes. */
const isInside = ({ weeks, week, workouts, seconds, rounds }) => weeks >= 1 && weeks <= MAX.weeks && workouts.length >= 1 && workouts.length <= MAX.workouts
    && week.length >= 1 && week.length <= MAX.inWeek && new Set(workouts.map(writeCode)).size === workouts.length && [...new Set(week)].join() === workouts.map((_, i) => i + 1).join()
    && isMore(seconds, weeks, MAX.seconds) && isMore(rounds, weeks, MAX.rounds);

/** The code of a program, or null when it is outside the limits. Each of its workouts has to be one that can be a link of its own. */
export function writeProgram(program) {
    const { weeks, name, week, seconds, rounds, workouts } = program;
    if (!isInside(program) || (name !== null && !isName(name)) || workouts.some(w => writeCode(w) === null)) {
        return null;
    }
    const packed = packer();
    packed.put(PROGRAM, 3);
    packed.put(weeks - 1, 4);
    packed.name(name);
    packed.put(week.length - 1, 3);
    week.forEach(place => packed.put(place - 1, 3));
    for (const [rule, count] of [[seconds, 5], [rounds, 3]]) {
        packed.put(rule ? 1 : 0, 1);
        if (rule) {
            packed.put(rule.from - 2, 4);
            packed.put(rule.amount - 1, count);
        }
    }
    workouts.forEach(w => putWorkout(packed, w));
    packed.put(0, 1); // nothing more
    return `2.${packed.text()}z`; // a letter at the end, because a message may leave a dash out of the link
}

/** A program from the workouts of a week, one after the other. The same workout twice is written once. */
export function fromWeek(chosen, rest) {
    const codes = [...new Set(chosen.map(writeCode))];
    return { ...rest, week: chosen.map(w => codes.indexOf(writeCode(w)) + 1), workouts: codes.map(code => chosen.find(w => writeCode(w) === code)) };
}

/**
 * A workout of the program as it is in some week. One that would grow outside the limits of a workout stays as it was.
 * @param {number} at how many workouts of the program come before it
 * @param {(number: number) => boolean} hasSides more seconds are for each side
 */
export function workoutAt({ week, workouts, seconds, rounds }, at, hasSides) {
    const workout = workouts[week[at % week.length] - 1];
    const inWeek = Math.floor(at / week.length) + 1;
    const [addSeconds, addRounds] = [seconds, rounds].map(rule => rule && inWeek >= rule.from ? rule.amount : 0);
    const grown = {
        ...workout, rounds: workout.rounds + addRounds,
        steps: workout.steps.map(s => s.unit === 's' ? { ...s, amount: s.amount + addSeconds * (hasSides(s.exercise) ? 2 : 1) } : s),
    };
    return writeCode(grown) === null ? workout : grown;
}

export const countOf = ({ weeks, week }) => weeks * week.length;

// ---- the programs that a person follows: {code, at}, where at is how many workouts are behind them ----

/** What was kept, without anything that isn't a program. */
export function parsePrograms(saved) {
    try {
        const all = JSON.parse(saved ?? '[]');
        return Array.isArray(all) ? all.filter(p => typeof p === 'object' && p !== null && typeof p.code === 'string' && Number.isInteger(p.at) && p.at >= 0).flatMap(({ code, at }) => {
            const { result, program } = readProgram(code, () => true);
            return result === 'ok' ? [{ code, at: Math.min(at, countOf(program)) }] : [];
        }) : [];
    } catch {
        return [];
    }
}

/** Keeps the place in a program, and the program too when it isn't there yet. The last that was used is the first. */
export const place = (all, code, at) => [{ code, at }, ...all.filter(p => p.code !== code)];

/** Finds the programs in pasted text, links or codes, and adds those that aren't there, from their start. */
export function bringPrograms(all, text) {
    const found = [...new Set(text.split(/\s+/).map(word => tidy(word.slice(word.lastIndexOf('#') + 1))).filter(code => readProgram(code, () => true).result === 'ok'))];
    const added = found.filter(code => !all.some(p => p.code === code)).map(code => ({ code, at: 0 }));
    return { all: [...added, ...all], found: found.length, added: added.length };
}
