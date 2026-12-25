import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { changeExercises, readCode, tidy } from '../../page/code.js';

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

test('changing exercises keeps all the rest of the code', () => {
    const code = `1.c.s40p20.3.n${Buffer.from('v5-p.5').toString('base64url')}.5-12s50p30v1-5p0.z`;
    assert.equal(changeExercises(code, step => step), code);
    const changed = changeExercises(code, step => step.exercise === 5 ? { exercise: 14, revision: 0 } : { ...step, revision: 2 });
    assert.equal(changed, code.replace('.5-12s50p30v1-5p0.', '.14-12s50p30v2-14p0.'));
    assert.equal(readCode(changed, isKnown).result, 'ok');
});
