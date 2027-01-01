// What each small picture is made of: a mark for every exercise and figure, that changes with what the movement shows and with nothing else.
// The looks (light, skin, cloth, hair, faces) are left out on purpose: a small change in them doesn't make all the pictures old.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { MAN } from '../../page/body3d.js';
import { MOVES } from '../../page/moves3d.js';
import { WOMAN } from '../../page/woman3d.js';

const FIGURES = { man: MAN, woman: WOMAN }, FILE = new URL('../../page/strip/made-of.txt', import.meta.url);
export const framesOf = move => move.isHeld ? 9 : move.pose.keys ? 19 : 13;

/** The place of the whole body in each frame of the picture, to a hundredth of a centimetre, and the side it is seen from. */
function markOf(move, who) {
    const last = framesOf(move) - 1, frames = Array.from({ length: last + 1 }, (_, i) => move.pose(i / last, who.shoulders));
    const text = JSON.stringify([move.best, frames], (_, value) => typeof value === 'number' ? Math.round(value * 100) / 100 : value);
    return createHash('sha256').update(text).digest('hex').slice(0, 12);
}

/** The marks as they should be now: Map of 'man-6' to its mark. */
export const marks = (moves = MOVES, figures = FIGURES) => new Map(Object.keys(figures).flatMap(name => Object.keys(moves).map(n => [`${name}-${n}`, markOf(moves[n], figures[name])])));

/** The exercises behind the page (backdrop.mjs). */
export const ON_THE_BACKDROP = [6, 149, 62, 44, 15, 5, 35, 7, 29, 9];

/** The marks of the pictures that there are. */
export const saved = (file = FILE) => new Map(readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map(line => line.split(' ')));

/** The file of the marks, a line for each picture, so that a change in one exercise is a change in its lines only. */
export const written = all => [...all].map(line => line.join(' ')).sort(new Intl.Collator('en', { numeric: true }).compare).join('\n') + '\n';
