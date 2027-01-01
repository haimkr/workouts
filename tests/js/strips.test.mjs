import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MOVES } from '../../page/moves3d.js';
import { marks, ON_THE_BACKDROP, saved } from '../../tools/pictures/made.mjs';

const folder = new URL('../../page/strip/', import.meta.url), files = readdirSync(folder).filter(f => f.endsWith('.webp'));

test('every exercise in three dimensions has a small picture of both figures, and there are no others', () => {
    const wanted = Object.keys(MOVES).flatMap(n => [`man-${n}`, `woman-${n}`]).sort();
    assert.deepEqual(files.map(f => /^(\w+-\d+)-\d+-\d+\.webp$/.exec(f)[1]).sort(), wanted);
});

test('every small picture is of the movement as it is now: if not, run tools/pictures/make.mjs, which draws only the old ones', () => {
    const now = marks(), kept = saved();
    assert.deepEqual([...now.keys()].filter(key => kept.get(key) !== now.get(key)), []);
    assert.equal(kept.size, now.size);
});

test('the figures behind the page are of the movements as they are now: if not, run tools/pictures/backdrop.mjs', () => {
    const now = marks(), kept = saved(new URL('../../page/backdrop/made-of.txt', import.meta.url));
    const wanted = ON_THE_BACKDROP.flatMap(n => [`man-${n}`, `woman-${n}`]);
    assert.deepEqual([...kept.keys()].sort(), wanted.sort());
    assert.deepEqual(wanted.filter(key => kept.get(key) !== now.get(key)), []);
});
