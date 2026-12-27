import assert from 'node:assert/strict';
import test from 'node:test';
import { extendProgram, extendWorkout, swap, swapProgram, withExercise } from '../../page/add-to.js';
import { readCode, renew } from '../../page/code.js';
import { countOf, fromWeek, readProgram, writeProgram } from '../../page/program.js';

const all = () => true;
const read = code => readCode(code, all).workout;
const A = read('1.c.s40p20.3.5-12.z');
const added = { exercise: 14, revision: 1, sets: 3 };

test('an exercise is added at the end, in the times of the workout', () => {
    assert.equal(extendWorkout(A, added), renew('1.c.s40p20.3.5-12-14v1.z'));
    const inRows = read('1.c.s40p20.1.5-5-12-12.z');
    assert.deepEqual(withExercise(inRows, added).steps.map(s => s.exercise), [5, 5, 12, 12, 14, 14, 14]);
});

test('a full workout and a full program take no more', () => {
    assert.equal(extendWorkout({ ...A, rounds: 1, steps: Array(30).fill(A.steps[0]) }, added), null);
    const full = fromWeek(Array(7).fill(A), { weeks: 4, name: null, seconds: null, rounds: null });
    assert.notEqual(writeProgram(full), null);
    assert.equal(extendProgram(full, { at: 0, done: [] }, A), null);
});

test('in a program that began the person stays in the same week, at the same workout', () => {
    const B = { ...A, rounds: 2 };
    const program = fromWeek([A, B, A], { weeks: 4, name: 'x', seconds: { from: 3, amount: 5 }, rounds: null });
    for (const [at, now] of [[0, 0], [2, 2], [3, 4], [7, 9], [countOf(program), 16]]) {
        const more = extendProgram(program, { at, done: [0, 2, 3, 7] }, B);
        const longer = readProgram(more.code, all).program;
        assert.deepEqual([more.at, more.done], [now, [0, 2, 4, 9]]);
        assert.deepEqual([longer.week, longer.weeks, longer.name, longer.seconds], [[1, 2, 1, 2], 4, 'x', program.seconds]);
    }
});

test('one code takes the place of another, once, and only if that is still there', () => {
    assert.deepEqual(swap(['a', 'b', 'c'], 'b', 'x'), ['a', 'x', 'c']);
    assert.deepEqual(swap(['a', 'b'], 'b', 'a'), ['a']);
    assert.equal(swap(['a'], 'b', 'x'), null);
    const programs = [{ code: 'a', at: 1 }, { code: 'b', at: 2 }];
    assert.deepEqual(swapProgram(programs, 'b', { code: 'x', at: 3 }), [programs[0], { code: 'x', at: 3 }]);
    assert.equal(swapProgram(programs, 'c', { code: 'x', at: 3 }), null);
});
