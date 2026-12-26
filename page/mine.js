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

/** Finds the workouts in pasted text, links or codes, and adds those that aren't there. */
export function bringBack(codes, text) {
    const found = text.split(/\s+/).map(word => tidy(word.slice(word.lastIndexOf('#') + 1))).filter(code => readCode(code, () => true).result === 'ok').map(renew);
    const added = [...new Set(found)].filter(code => !codes.includes(code));
    return { codes: [...added, ...codes], found: new Set(found).size, added: added.length };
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
