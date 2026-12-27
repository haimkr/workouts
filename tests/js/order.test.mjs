import assert from 'node:assert/strict';
import test from 'node:test';
import { countedAt, inARow, isSet, together, warmUpOf } from '../../page/order.js';

const step = (exercise, amount = 40) => ({ exercise, unit: 's', amount, rest: 15, revision: 0 });
const workout = { kind: 'c', name: null, unit: 's', amount: 40, rest: 15, rounds: 3, steps: [step(4, 20), step(24), step(7, 60), step(24), step(14)] };
const about = number => ({ sets: { 4: 3, 24: 2, 7: 2, 14: 3, 1: 3 }[number], hasSides: number === 7 || number === 1 });
const short = steps => together(steps).map(g => `${g.times}x${g.step.exercise}:${g.step.amount}`);

test('by the exercise: its usual number of times, one side and then the other, and once through', () => {
    const w = inARow(workout, 'auto', 60, about);
    assert.equal(w.rounds, 1);
    assert.deepEqual(short(w.steps), ['3x4:20', '2x24:40', '1x7:120', '3x14:40']);
    assert.deepEqual(short(inARow({ ...workout, steps: [step(1, 60)] }, 'auto', 60, about).steps), ['2x1:90']); // no side for more than a minute
    assert.equal(workout.rounds, 3); // the first one doesn't change
});

test('a short workout stays short when it goes by the exercise', () => {
    assert.deepEqual(short(inARow({ ...workout, rounds: 1 }, 'auto', 60, about).steps), ['1x4:20', '1x24:40', '1x7:60', '1x14:40']);
});

test('two or three times for as long as was chosen', () => {
    assert.deepEqual(short(inARow(workout, '2', 60, about).steps), ['2x4:20', '2x24:60', '1x7:120', '2x14:60']);
    assert.deepEqual(short(inARow({ ...workout, rounds: 1 }, '3', 30, about).steps), ['3x4:20', '3x24:30', '2x7:60', '3x14:30']);
});

test('one side at a time that is short on purpose stays short', () => {
    const w = { ...workout, steps: [step(1, 20)] };
    assert.deepEqual(short(inARow(w, 'auto', 60, about).steps), ['3x1:20']);
    assert.deepEqual(short(inARow(w, '3', 60, about).steps), ['2x1:20']);
});

test('a workout that repeats an exercise on purpose keeps its order', () => {
    const planks = { ...workout, rounds: 1, steps: [step(14, 60), step(14, 60), step(15, 60)] };
    assert.ok(isSet(planks) && !isSet(workout));
    assert.equal(inARow(planks, '3', 30, about), planks);
});

test('steps that differ are not put together', () => assert.equal(together(workout.steps).length, 5));

test('the warm-up is what suits it at the start, each once and with a shorter rest', () => {
    const suits = n => n < 10;
    const of = (steps, more = {}) => warmUpOf({ kind: 's', rounds: 1, rest: 20, steps: steps.map(([exercise, rest]) => ({ ...step(exercise), rest })), ...more }, suits);
    assert.equal(of([[1, 10], [2, 10], [30, 20], [30, 20]]), 2);
    assert.equal(of([[1, 20], [30, 20]]), 0); // an ordinary step
    assert.equal(of([[1, 10], [30, 20], [1, 20]]), 0); // it comes again, so it is the work
    assert.equal(of([[1, 10], [30, 20]], { rounds: 2 }), 0);
    assert.equal(of([[1, 10], [2, 10]]), 0);
});

test('a step is counted as a person counts: by exercise, and by the time it repeats', () => {
    const step = exercise => ({ exercise, unit: 's', amount: 30, rest: 20 });
    const steps = [step(1), step(1), step(2), step(1)];
    assert.deepEqual(steps.map((_, at) => countedAt(steps, at)), [
        { exercise: 1, exercises: 3, time: 1, times: 2 }, { exercise: 1, exercises: 3, time: 2, times: 2 },
        { exercise: 2, exercises: 3, time: 1, times: 1 }, { exercise: 3, exercises: 3, time: 1, times: 1 }]);
});
