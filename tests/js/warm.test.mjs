import assert from 'node:assert/strict';
import test from 'node:test';
import { writeCode } from '../../page/code.js';
import { apart, attachedOf, choicesOf, withWarm } from '../../page/warm.js';

const exercises = Object.fromEntries([6, 41, 121, 122, 123, 124, 31, 32, 33].map(n => [n, { revision: 0, warm: n < 30 || n > 40 ? ['x'] : [] }]));
const step = (exercise, amount = 40, rest = 15) => ({ exercise, unit: 's', amount, rest, revision: 0 });
const workout = { kind: 'c', name: 'x', unit: 's', amount: 40, rest: 15, rounds: 2, steps: [step(31), step(32, 60), step(33)] };

test('it comes before the workout once, and the rounds come back as they were', () => {
    for (const kind of ['quiet', 'aerobic']) {
        const made = withWarm(workout, kind, exercises);
        assert.equal(attachedOf(made), kind);
        assert.equal(made.steps.length, 5 + 6);
        assert.notEqual(writeCode(made), null);
        assert.deepEqual(apart(made).workout, workout);
        assert.deepEqual(withWarm(made, 'none', exercises), workout);
        assert.deepEqual(withWarm(made, 'quiet', exercises), withWarm(workout, 'quiet', exercises)); // one takes the place of the other
    }
});

test('sets in a row stay in a row', () => {
    const row = { ...workout, rounds: 1, steps: [step(31), step(31), step(32), step(32)] };
    assert.deepEqual(apart(withWarm(row, 'quiet', exercises)).workout, row);
});

test('it is not put where it has no place', () => {
    const same = w => assert.deepEqual([withWarm(w, 'quiet', exercises), choicesOf(w, exercises)], [w, ['none']]);
    same({ ...workout, kind: 'm' });
    same({ ...workout, kind: 'w' });
    same({ ...workout, rounds: 1, steps: [step(31), step(31)] });
    same({ ...workout, steps: [{ ...step(31), unit: 'r' }, step(32)] });
    same({ ...workout, rounds: 1, steps: [step(121, 30, 10), step(31), step(32)] }); // it has one of its own
    same({ ...workout, rounds: 9 }); // too long for a link
    assert.deepEqual(choicesOf(workout, exercises), ['none', 'quiet', 'aerobic']);
});
