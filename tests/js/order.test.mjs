import assert from 'node:assert/strict';
import test from 'node:test';
import { together, twiceInARow } from '../../page/order.js';

const step = (exercise, amount = 40) => ({ exercise, unit: 's', amount, rest: 15, revision: 0 });
const workout = { kind: 'c', name: null, unit: 's', amount: 40, rest: 15, rounds: 3, steps: [step(4, 20), step(24), step(7, 60), step(24), step(14)] };
const short = steps => steps.map(s => `${s.exercise}:${s.amount}`);

test('each exercise twice in a row, one side and then the other, and once through', () => {
    const w = twiceInARow(workout, 60, n => n === 7);
    assert.equal(w.rounds, 1);
    assert.deepEqual(short(w.steps), ['4:20', '4:20', '24:60', '24:60', '7:120', '14:60', '14:60']);
    assert.equal(workout.rounds, 3); // the first one doesn't change
});

test('the same exercise in a row is shown once, with how many times', () => {
    const w = twiceInARow(workout, 30, n => n === 7);
    assert.deepEqual(together(w.steps).map(g => `${g.times}x${g.step.exercise}:${g.step.amount}`), ['2x4:20', '2x24:30', '1x7:60', '2x14:30']);
    assert.equal(together(workout.steps).length, 5);
});
