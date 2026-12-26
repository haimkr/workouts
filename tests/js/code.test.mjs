import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { changeExercises, readCode, renew, tidy, writeCode } from '../../page/code.js';

const examples = JSON.parse(readFileSync(new URL('../codes.json', import.meta.url), 'utf8'));
const isKnown = number => number >= 1 && number <= 30 && number !== 13;

for (const { note, code, now, result, workout, at } of examples) {
    test(`${result}: ${note}`, () => {
        const read = readCode(code, isKnown);
        assert.equal(read.result, result);
        assert.deepEqual(read.workout, workout);
        assert.equal(read.at, at);
        if (workout) { // and what is written now opens the same workout
            assert.equal(writeCode(workout), now);
            assert.deepEqual(readCode(now, isKnown), { result: 'ok', workout });
        }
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
    assert.equal(changeExercises(code, step => step), renew(code));
    const changed = changeExercises(code, step => step.exercise === 5 ? { exercise: 14, revision: 0 } : { exercise: step.exercise, revision: 2 });
    assert.equal(changed, renew(code.replace('.5-12s50p30v1-5p0.', '.14-12s50p30v2-14p0.')));
    assert.equal(readCode(changed, isKnown).result, 'ok');
});

test('a short code that was cut or changed in one letter never opens', () => {
    const code = renew(examples.find(e => e.workout?.name && e.workout.steps.length > 1).code);
    for (let i = 0; i < code.length; i++) {
        assert.notEqual(readCode(code.slice(0, i), () => true).result, 'ok');
        for (const letter of 'Aq9_-z') {
            const other = code.slice(0, i) + letter + code.slice(i + 1);
            assert.ok(other === code || readCode(other, () => true).result !== 'ok', `${i} ${letter}`);
        }
    }
});
