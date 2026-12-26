// Reads the code of a workout in a link (DESIGN.md §5). The C# side is src/Workouts/WorkoutCode.cs, and tests/codes.json
// holds both to the same answers: a change here needs the same change there.
const MAX = { length: 700, steps: 30, seconds: 1800, repetitions: 200, rest: 600, rounds: 20, name: 40, revision: 99, total: 7200 };
const MIN_SECONDS = 5;

const NUMBER = '(?:0|[1-9][0-9]{0,3})';
const STEP = `${NUMBER}(?:[sr]${NUMBER})?(?:p${NUMBER})?(?:v${NUMBER})?`;
const VERSION = /^([1-9][0-9]{0,2})\./;
const WHOLE = new RegExp(`^1\\.([a-z])\\.([sr])(${NUMBER})p(${NUMBER})\\.(${NUMBER})\\.(?:n([A-Za-z0-9_-]{1,160})\\.)?(${STEP}(?:-${STEP})*)\\.z$`);
const ONE_STEP = new RegExp(`^(${NUMBER})(?:([sr])(${NUMBER}))?(?:p(${NUMBER}))?(?:v(${NUMBER}))?$`);
const NAME = /^(?! )(?!.* {2})[ -~\u05D0-\u05EA\u05F3\u05F4\u05BE\u2013]+(?<! )$/;

export const isName = name => name.length <= MAX.name && NAME.test(name);

/** Takes away what a message or a mail program may have added around a code. */
export const tidy = text => text.replace(/^[\s#\u200e\u200f\u202a-\u202e\u2066-\u2069]+|[\s.,;:!?)\]"'\u200e\u200f\u202a-\u202e\u2066-\u2069]+$/g, '');

/**
 * @param {string} code
 * @param {(number: number) => boolean} isKnown
 * @returns {{result: 'ok'|'bad'|'newer'|'unknown', workout?: object, at?: number}} seconds are for both sides together, repetitions for each side
 */
export function readCode(code, isKnown) {
    const version = VERSION.exec(code);
    if (!version) {
        return { result: 'bad' };
    }
    if (version[1] !== '1') {
        return { result: 'newer' };
    }
    const whole = code.length <= MAX.length && WHOLE.exec(code);
    if (!whole) {
        return { result: 'bad' };
    }
    const [, kind, unit, amountText, restText, roundsText, nameText, stepsText] = whole;
    const [amount, rest, rounds] = [amountText, restText, roundsText].map(Number);
    const name = nameText === undefined ? null : readName(nameText);
    if (name === undefined || !isAmount(unit, amount) || rest > MAX.rest || rounds < 1 || rounds > MAX.rounds) {
        return { result: 'bad' };
    }
    const steps = [];
    for (const part of stepsText.split('-')) {
        const [, exercise, ownUnit, ownAmount, ownRest, ownRevision] = ONE_STEP.exec(part);
        const step = { exercise: Number(exercise), unit: ownUnit ?? unit, amount: Number(ownAmount ?? amount), rest: Number(ownRest ?? rest), revision: Number(ownRevision ?? 0) };
        const repeats = (ownUnit === unit && step.amount === amount) || (ownRest !== undefined && step.rest === rest);
        if (step.exercise < 1 || !isAmount(step.unit, step.amount) || step.rest > MAX.rest || repeats || ownRevision === '0' || step.revision > MAX.revision) {
            return { result: 'bad' };
        }
        steps.push(step);
    }
    const total = rounds * steps.reduce((sum, s) => sum + (s.unit === 's' ? s.amount : 0) + s.rest, 0);
    if (steps.length > MAX.steps || total > MAX.total) {
        return { result: 'bad' };
    }
    const unknown = steps.findIndex(s => !isKnown(s.exercise));
    return unknown >= 0 ? { result: 'unknown', at: unknown + 1 } : { result: 'ok', workout: { kind, name, unit, amount, rest, rounds, steps } };
}

/** The code of a workout, as readCode gives it, or null when it is outside the limits. */
export function writeCode({ kind, name, unit, amount, rest, rounds, steps }) {
    const parts = steps.map(s => String(s.exercise)
        + (s.unit === unit && s.amount === amount ? '' : s.unit + s.amount) + (s.rest === rest ? '' : 'p' + s.rest) + (s.revision > 0 ? 'v' + s.revision : ''));
    const code = `1.${kind}.${unit}${amount}p${rest}.${rounds}.${name ? `n${encodeName(name)}.` : ''}${parts.join('-')}.z`;
    return readCode(code, () => true).result === 'ok' ? code : null;
}

const encodeName = name => btoa(String.fromCharCode(...new TextEncoder().encode(name))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

/** What a person typed, as a name that a link can hold; null when nothing is left. */
export function tidyName(text) {
    const plain = text.normalize('NFKD').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replaceAll('\u2014', '\u2013').replace(/\s+/g, ' ')
        .replace(/[^ -~\u05D0-\u05EA\u05F3\u05F4\u05BE\u2013]/g, '').replace(/ +/g, ' ').trim();
    return plain.slice(0, MAX.name).trim() || null;
}

/**
 * The same workout with other exercises in some places. The amounts, the rests and the name stay.
 * @param {string} code a code that was read as ok
 * @param {(step: {exercise: number, revision: number}) => {exercise: number, revision: number}} change
 */
export function changeExercises(code, change) {
    const fields = code.split('.');
    fields[fields.length - 2] = fields.at(-2).split('-').map(part => {
        const [, exercise, unit, amount, rest, revision] = ONE_STEP.exec(part);
        const now = change({ exercise: Number(exercise), revision: Number(revision ?? 0) });
        return `${now.exercise}${unit ? unit + amount : ''}${rest ? 'p' + rest : ''}${now.revision > 0 ? 'v' + now.revision : ''}`;
    }).join('-');
    return fields.join('.');
}

const isAmount = (unit, amount) => unit === 's' ? amount >= MIN_SECONDS && amount <= MAX.seconds : amount >= 1 && amount <= MAX.repetitions;

/** The name, or undefined when it isn't one. */
function readName(encoded) {
    try {
        const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
        const again = btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
        const name = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
        return again === encoded && isName(name) ? name : undefined;
    } catch {
        return undefined;
    }
}
