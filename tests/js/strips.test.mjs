import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MOVES } from '../../page/moves3d.js';
import { made } from '../../tools/pictures/made.mjs';

const folder = new URL('../../page/strip/', import.meta.url), files = readdirSync(folder).filter(f => f.endsWith('.webp'));

test('every exercise in three dimensions has a small picture of both figures, and there are no others', () => {
    const wanted = Object.keys(MOVES).flatMap(n => [`man-${n}`, `woman-${n}`]).sort();
    assert.deepEqual(files.map(f => /^(\w+-\d+)-\d+-\d+\.webp$/.exec(f)[1]).sort(), wanted);
});

test('the small pictures are of the figure and the movements as they are now: if not, run tools/pictures/make.mjs', () => {
    assert.equal(readFileSync(new URL('made-of.txt', folder), 'utf8').trim(), made());
});
