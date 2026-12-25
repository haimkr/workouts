import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readCode, tidy } from '../../page/code.js';

const examples = JSON.parse(readFileSync(new URL('../codes.json', import.meta.url), 'utf8'));
const isKnown = number => number >= 1 && number <= 30 && number !== 13;

for (const { note, code, result, workout, at } of examples) {
    test(`${result}: ${note}`, () => {
        const read = readCode(code, isKnown);
        assert.equal(read.result, result);
        assert.deepEqual(read.workout, workout);
        assert.equal(read.at, at);
    });
}

test('what a message adds around a code is taken away', () => {
    const code = '1.c.s40p20.3.5-12.z';
    for (const text of ['#' + code, code + '.', code + ').', ' ' + code + '\u200f\n', '\u202b#' + code + '"']) {
        assert.equal(tidy(text), code);
    }
    assert.equal(tidy('#'), '');
});
