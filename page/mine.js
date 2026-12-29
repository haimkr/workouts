// The person's own workouts: a list of codes, the newest first. Pure, so it is tested in Node; app.js keeps it in the browser.
import { readCode, renew, tidy, writeCode } from './code.js';

const nameOf = code => readCode(code, () => true).workout?.name ?? null;

/** A saved workout never changes: another one with the same name gets a number after it. */
export function add(codes, workout, nameWithout) {
    const name = workout.name ?? nameWithout;
    const code = writeCode({ ...workout, name });
    if (code === null || codes.includes(code)) {
        return { codes, code };
    }
    const taken = new Set(codes.map(nameOf));
    const base = name.replace(/ \d{1,3}$/, '');
    let free = name;
    for (let n = 2; taken.has(free); n++) {
        free = `${base.slice(0, 36).trim()} ${n}`;
    }
    const named = writeCode({ ...workout, name: free });
    return { codes: [named, ...codes], code: named };
}

/** Pasted text may be from anyone, and what is kept is read again on every page, so it adds only up to this many. What is there already always stays. */
export const MOST = 300;

/** Finds the workouts in pasted text, links or codes, and adds those that aren't there. Those that had no room are counted in left. */
export function bringBack(codes, text) {
    const found = new Set(text.split(/\s+/).map(word => tidy(word.slice(word.lastIndexOf('#') + 1))).filter(code => readCode(code, () => true).result === 'ok').map(renew));
    const kept = new Set(codes);
    const missing = [...found].filter(code => !kept.has(code));
    const added = missing.slice(0, Math.max(0, MOST - codes.length));
    return { codes: [...added, ...codes], found: found.size, added: added.length, left: missing.length - added.length };
}

/** What was kept, without anything that isn't a workout. One that was kept in the first way of writing comes in that of now. */
export function parse(saved) {
    try {
        const codes = JSON.parse(saved ?? '[]');
        return Array.isArray(codes) ? [...new Set(codes.filter(c => typeof c === 'string' && readCode(c, () => true).result === 'ok').map(renew))] : [];
    } catch {
        return [];
    }
}
