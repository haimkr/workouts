// What the person did: the workouts that were finished, the newest first. Pure, so it is tested in Node; app.js keeps it in the browser, and it goes nowhere else.
import { readCode } from './code.js';

const MOST = 300;

const two = n => String(n).padStart(2, '0');
/** The day by the person's own clock. */
export const dayOf = date => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

const isOne = e => typeof e === 'object' && e !== null && /^\d{4}-\d\d-\d\d$/.test(e.day) && !Number.isNaN(Date.parse(e.day))
    && Number.isInteger(e.minutes) && e.minutes >= 0 && e.minutes < 1000 && typeof e.code === 'string' && readCode(e.code, () => true).result === 'ok';

/** What was kept, without anything that isn't a workout that was done. */
export function parse(saved) {
    try {
        const all = JSON.parse(saved ?? '[]');
        return Array.isArray(all) ? all.filter(isOne).map(({ day, code, minutes }) => ({ day, code, minutes })).slice(0, MOST) : [];
    } catch {
        return [];
    }
}

export const add = (all, code, minutes, now) => [{ day: dayOf(now), code, minutes }, ...all].slice(0, MOST);

/** Of the last seven days, and today is one of them. */
export function week(all, now) {
    const from = dayOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
    const some = all.filter(e => e.day >= from && e.day <= dayOf(now));
    return { count: some.length, minutes: some.reduce((sum, e) => sum + e.minutes, 0) };
}
