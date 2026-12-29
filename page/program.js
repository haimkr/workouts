// A few workouts for a few weeks, as one code in a link (DESIGN.md §5). The C# side is src/Workouts/ProgramCode.cs, and tests/programs.json
// holds both to the same answers: a change here needs the same change there. Pure, so it is tested in Node.
import { isName, tidy, writeCode } from './code.js';
import { LETTERS, packer, PROGRAM, putWorkout, readWorkout, unpacker } from './packed.js';

export const MAX = { length: 900, weeks: 12, workouts: 6, inWeek: 7, seconds: 30, rounds: 5 };

/** Whether a code is of a program and not of one workout: the first three bits say what is inside. */
export const isProgram = code => code.startsWith('2.') && LETTERS.indexOf(code[2] ?? '-') >> 3 === PROGRAM;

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
        packed.take(3); // that it is a program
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
    const code = `2.${packed.text()}z`; // a letter at the end, because a message may leave a dash out of the link
    return code.length <= MAX.length ? code : null; // a longer one can't be read, so whoever keeps it would lose the program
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

// ---- the programs that a person follows: {code, at, done}: at is the workout that comes now, and done has the places of those that were done ----

/** What was kept, without anything that isn't a program. */
export function parsePrograms(saved) {
    try {
        const all = JSON.parse(saved ?? '[]');
        return Array.isArray(all) ? all.filter(p => typeof p === 'object' && p !== null && typeof p.code === 'string' && Number.isInteger(p.at) && p.at >= 0).flatMap(({ code, at, done }) => {
            const { result, program } = readProgram(code, () => true);
            const total = result === 'ok' ? countOf(program) : 0;
            const isPlace = i => Number.isInteger(i) && i >= 0 && i < total;
            return result === 'ok' ? [{ code, at: Math.min(at, total), done: Array.isArray(done) ? [...new Set(done.filter(isPlace))].sort((a, b) => a - b) : [] }] : [];
        }) : [];
    } catch {
        return [];
    }
}

/** Keeps the place in a program, and the program too when it isn't there yet. The last that was used is the first. */
export const place = (all, code, { at, done }) => [{ code, at, done }, ...all.filter(p => p.code !== code)];

/** One workout was done, or it wasn't after all. When it is the one that comes now, the next that wasn't done comes; taking that back brings it again. */
export function mark({ at, done }, one, isDone) {
    const now = isDone ? [...new Set([...done, one])].sort((a, b) => a - b) : done.filter(i => i !== one);
    if (isDone && one === at) {
        do {
            at++;
        } while (now.includes(at));
    } else if (!isDone && one < at && Array.from({ length: at - one - 1 }, (_, i) => one + 1 + i).every(i => now.includes(i))) {
        at = one;
    }
    return { at, done: now };
}

/** How many programs pasted text can bring the list to, for the same reason as in mine.js. */
export const MOST_PROGRAMS = 50;

/** Finds the programs in pasted text, links or codes, and adds those that aren't there, from their start. Those that had no room are counted in left. */
export function bringPrograms(all, text) {
    const found = [...new Set(text.split(/\s+/).map(word => tidy(word.slice(word.lastIndexOf('#') + 1))).filter(code => readProgram(code, () => true).result === 'ok'))];
    const kept = new Set(all.map(p => p.code));
    const missing = found.filter(code => !kept.has(code));
    const added = missing.slice(0, Math.max(0, MOST_PROGRAMS - all.length)).map(code => ({ code, at: 0, done: [] }));
    return { all: [...added, ...all], found: found.length, added: added.length, left: missing.length - added.length };
}
