import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readCode, renew, tidyName, writeCode } from '../../page/code.js';
import { add, bringBack, MOST, parse } from '../../page/mine.js';

const read = code => readCode(code, () => true).workout;
const nameIn = code => read(code).name;
const OLD = '1.c.s40p20.3.5-12.z';
const A = renew(OLD);
const B = renew('1.c.s30p20.1.14.z');

test('writing what was read gives the same code', () => {
    const good = JSON.parse(readFileSync(new URL('../codes.json', import.meta.url), 'utf8')).filter(e => e.result === 'ok');
    assert.ok(good.length > 10);
    for (const { code } of good) {
        assert.equal(writeCode(read(code)), renew(code));
    }
});

test('a workout outside the limits has no code', () => {
    const w = read(A);
    for (const bad of [{ steps: [] }, { rounds: 21 }, { rest: 601 }, { amount: 4 }, { name: 'a\u202eb' }, { steps: Array(31).fill(w.steps[0]) }, { amount: NaN }]) {
        assert.equal(writeCode({ ...w, ...bad }), null, JSON.stringify(bad));
    }
});

test('a typed name keeps what a link can hold', () => {
    assert.equal(tidyName('  בטן   של בוקר 💪 '), 'בטן של בוקר');
    assert.equal(tidyName('שָׁלוֹם — “caf\u00e9”'), 'שלום – "cafe"');
    assert.equal(tidyName('💪\u202e'), null);
    for (const text of ['א'.repeat(39) + ' ב', 'x'.repeat(90), '<b>&"\'']) {
        assert.equal(nameIn(writeCode({ ...read(A), name: tidyName(text) })), tidyName(text));
    }
});

test('saving never changes an older workout, and the same name gets a number', () => {
    let codes = add([], { ...read(A), name: 'בטן' }, 'x').codes;
    codes = add(codes, { ...read(B), name: 'בטן' }, 'x').codes;
    codes = add(codes, { ...read(B), rounds: 2, name: 'בטן 2' }, 'x').codes;
    assert.deepEqual(codes.map(nameIn), ['בטן 3', 'בטן 2', 'בטן']);
    assert.equal(add(codes, read(codes[1]), 'x').codes, codes); // the same workout isn't kept twice
    assert.equal(nameIn(add([], read(A), 'שלי').code), 'שלי');
    const long = add([], { ...read(A), name: 'x'.repeat(40) }, 'x').codes;
    assert.equal(nameIn(add(long, { ...read(B), name: 'x'.repeat(40) }, 'x').code), 'x'.repeat(36) + ' 2');
});

test('workouts come back from pasted text, once each', () => {
    const text = `שלום\nhttps://example.org/workouts/#${A}\n${B}. https://example.org/#nothing ${OLD}`;
    assert.deepEqual(bringBack([B], text), { codes: [A, B], found: 2, added: 1, left: 0 });
    assert.deepEqual(bringBack([B], 'x'), { codes: [B], found: 0, added: 0, left: 0 });
});

test('pasted text adds only up to a limit, and takes nothing away', () => {
    const many = Array.from({ length: MOST + 20 }, (_, i) => writeCode({ ...read(A), amount: 5 + i }));
    const first = bringBack([B], many.join('\n'));
    assert.deepEqual([first.codes.length, first.codes.at(-1), first.found, first.added, first.left], [MOST, B, MOST + 20, MOST - 1, 21]);
    assert.deepEqual(bringBack(many, B), { codes: many, found: 1, added: 0, left: 1 });
});

test('broken storage is an empty list and never an error', () => {
    for (const saved of [null, '', '{', '{}', '[1,null,"x"]']) {
        assert.deepEqual(parse(saved), []);
    }
    assert.deepEqual(parse(JSON.stringify([OLD, 'x', B, A])), [A, B]); // one that was kept in the old way isn't there twice
});
