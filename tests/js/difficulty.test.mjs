import assert from 'node:assert/strict';
import test from 'node:test';
import { difficulty } from '../../page/difficulty.js';

// Here the number of an exercise is also its level.
const of = (amount, rest, rounds, ...exercises) => difficulty({ rounds, steps: exercises.map(exercise => ({ exercise, unit: 's', amount, rest })) }, n => n);

test('a harder exercise, less rest or more rounds never make a workout easier', () => {
    assert.equal(of(40, 20, 10, 2), 2);
    assert.ok(of(40, 20, 3, 3) > of(40, 20, 3, 2));
    assert.ok(of(40, 0, 3, 2) >= of(40, 40, 3, 2));
    assert.ok(of(40, 20, 9, 2) >= of(40, 20, 1, 2));
});

test('never more than one level under the hardest exercise, and always 1 to 5', () => {
    assert.equal(of(20, 40, 1, 1, 1, 1, 1, 5), 4);
    assert.equal(of(10, 120, 1, 1), 1);
    assert.equal(of(60, 0, 20, 5), 5);
});

test('two exercises of the hardest level make it the hardest, but one that is done twice does not', () => {
    const levelOf = n => n > 100 ? 5 : 1, steps = list => list.map(exercise => ({ exercise, unit: 'r', amount: 5, rest: 60 }));
    assert.equal(difficulty({ rounds: 1, steps: steps([1, 2, 3, 101, 102]) }, levelOf), 5);
    assert.equal(difficulty({ rounds: 1, steps: steps([1, 2, 3, 101, 101]) }, levelOf), 4);
});
