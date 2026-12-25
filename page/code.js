// Reads the code of a workout in a link (DESIGN.md §5). The C# side is src/Workouts/WorkoutCode.cs, and tests/codes.json
// holds both to the same answers: a change here needs the same change there.
const MAX = { length: 600, steps: 30, seconds: 1800, repetitions: 200, rest: 600, rounds: 20, name: 40, total: 7200 };
const MIN_SECONDS = 5;

const NUMBER = '(?:0|[1-9][0-9]{0,3})';
const STEP = `${NUMBER}(?:[sr]${NUMBER})?(?:p${NUMBER})?`;
const VERSION = /^([1-9][0-9]{0,2})\./;
const WHOLE = new RegExp(`^1\\.([a-z])\\.([sr])(${NUMBER})p(${NUMBER})\\.(${NUMBER})\\.(?:n([A-Za-z0-9_-]{1,160})\\.)?(${STEP}(?:-${STEP})*)\\.z$`);
const ONE_STEP = new RegExp(`^(${NUMBER})(?:([sr])(${NUMBER}))?(?:p(${NUMBER}))?$`);
const NAME = /^(?! )(?!.* {2})[ -~\u05D0-\u05EA\u05F3\u05F4\u05BE\u2013]+(?<! )$/;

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
        const [, exercise, ownUnit, ownAmount, ownRest] = ONE_STEP.exec(part);
        const step = { exercise: Number(exercise), unit: ownUnit ?? unit, amount: Number(ownAmount ?? amount), rest: Number(ownRest ?? rest) };
        const repeats = (ownUnit === unit && step.amount === amount) || (ownRest !== undefined && step.rest === rest);
        if (step.exercise < 1 || !isAmount(step.unit, step.amount) || step.rest > MAX.rest || repeats) {
            return { result: 'bad' };
        }
        steps.push(step);
    }
    const total = rounds * steps.reduce((sum, s) => sum + (s.unit === 's' ? s.amount : 0) + s.rest, 0);
    if (steps.length > MAX.steps || total > MAX.total) {
        return { result: 'bad' };
    }
    const unknown = steps.findIndex(s => !isKnown(s.exercise));
    return unknown >= 0 ? { result: 'unknown', at: unknown + 1 } : { result: 'ok', workout: { kind, name, rounds, steps } };
}

const isAmount = (unit, amount) => unit === 's' ? amount >= MIN_SECONDS && amount <= MAX.seconds : amount >= 1 && amount <= MAX.repetitions;

/** The name, or undefined when it isn't one. */
function readName(encoded) {
    try {
        const binary = atob(encoded.replaceAll('-', '+').replaceAll('_', '/'));
        const again = btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
        const name = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(Uint8Array.from(binary, c => c.charCodeAt(0)));
        return again === encoded && name.length <= MAX.name && NAME.test(name) ? name : undefined;
    } catch {
        return undefined;
    }
}
