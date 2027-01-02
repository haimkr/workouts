import assert from 'node:assert/strict';
import test from 'node:test';
import { begin, minutes, next, timeline, view } from '../../page/clock.js';
import { nearest, placeInCycle } from '../../page/day.js';

const step = (exercise, amount, rest = 20) => ({ exercise, unit: 's', amount, rest });
const workout = { rounds: 2, steps: [step(14, 40), step(15, 45, 30)] };
const parts = timeline(workout, number => number === 15);

/** Runs with a tick every `every` ms, and returns the last state and the cues with their times. */
function run(state, from, to, every = 100, list = parts) {
    const cues = [];
    for (let now = from + every; now <= to; now += every) {
        const result = next(list, state, 'tick', now);
        state = result.state;
        cues.push(...result.cues.map(cue => [cue, now]));
    }
    return { state, cues };
}

test('work and rest in turn, the last rest is between the rounds, and none at the end', () => {
    assert.deepEqual(parts.map(p => `${p.part} ${p.round}.${p.at + 1} ${p.ms / 1000}`), [
        'ready 1.1 10', 'work 1.1 40', 'rest 1.2 20', 'work 1.2 50', 'rest 2.1 30', 'work 2.1 40', 'rest 2.2 20', 'work 2.2 50']);
    assert.equal(minutes(parts), 4);
    assert.deepEqual(timeline({ rounds: 1, steps: [step(1, 30, 0), step(2, 30, 0)] }, () => false).map(p => p.part), ['ready', 'work', 'work']);
});

test('it ends exactly on time, whole, and every change is heard once', () => {
    const { state, cues } = run(begin(0), 0, 270_000, 130);
    assert.equal(state.status, 'over');
    assert.equal(state.isWhole, true);
    assert.equal(cues.filter(([c]) => c === 'side').length, 2);
    assert.equal(cues.filter(([c]) => c === 'tick').length, 6 * 3); // before the four exercises and twice before a second side
    assert.equal(cues.filter(([c]) => c === 'work').length, 6);
    const end = cues.find(([c]) => c === 'end')[1];
    assert.ok(end >= 260_000 && end < 260_130, `${end}`);
});

test('the sides change in the middle, also at half a second and with late ticks', () => {
    const list = timeline({ rounds: 1, steps: [step(15, 45)] }, () => true);
    const { cues } = run(begin(0), 0, 40_000, 1_900, list);
    const at = cues.find(([c]) => c === 'side')[1];
    assert.ok(at >= 32_500 && at < 34_400, `${at}`);
    const before = run(begin(0), 0, 32_400, 100, list).state;
    assert.equal(view(list, before).side, 1);
    const shown = seconds => { const v = view(list, { ...begin(0), index: 1, elapsed: seconds * 1000 }); return [v.side, v.left]; };
    assert.deepEqual([0, 22.4, 22.5, 27.4, 27.5, 49].map(shown), [[1, 23], [1, 1], ['turn', 5], ['turn', 1], [2, 23], [2, 1]]);
});

test('a pause keeps the exact time, however many there are', () => {
    let state = begin(0);
    let now = 0;
    for (let i = 0; i < 20; i++) {
        state = next(parts, state, 'tick', now += 150).state;
        state = next(parts, state, 'pause', now += 100).state;
        state = next(parts, state, 'tick', now += 60_000).state;
        state = next(parts, state, 'resume', now).state;
    }
    assert.equal(state.index, 0);
    assert.equal(state.elapsed, 20 * 250);
});

test('a phone that slept is paused where it was, without sounds', () => {
    const { state } = run(begin(0), 0, 15_000);
    const woke = next(parts, state, 'tick', 615_000);
    assert.equal(woke.state.status, 'paused');
    assert.equal(woke.state.elapsed, state.elapsed);
    assert.deepEqual(woke.cues, []);
});

test('a skip goes one part on, and a skipped exercise means it was not whole', () => {
    let state = next(parts, begin(0), 'skip', 100).state;
    assert.equal(view(parts, state).part, 'work');
    state = next(parts, state, 'skip', 200).state;
    assert.deepEqual([view(parts, state).part, view(parts, state).left], ['rest', 20]);
    state = next(parts, state, 'pause', 300).state;
    state = next(parts, state, 'skip', 90_000).state;
    assert.equal(state.status, 'paused'); // it doesn't start by itself
    assert.equal(view(parts, state).exercise, 15);
});

test('skipping the last exercise ends without being whole, and so does stop', () => {
    const last = { ...begin(0), index: parts.length - 1 };
    const skipped = next(parts, last, 'skip', 10);
    assert.deepEqual([skipped.state.status, skipped.state.isWhole], ['over', false]);
    assert.deepEqual([next(parts, last, 'stop', 10).state.status, next(parts, last, 'stop', 10).state.isWhole], ['over', false]);
    assert.deepEqual(next(parts, skipped.state, 'tick', 20).cues, []);
});

test('what comes next is said during the work, and nothing after the last one', () => {
    assert.equal(view(parts, { ...begin(0), index: 1 }).next, 15);
    assert.equal(view(parts, { ...begin(0), index: parts.length - 1 }).next, null);
});

test('the day of the cycle is by the local date', () => {
    // DateOnly(2027, 1, 1).DayNumber is 739981: the same numbers are in WorkoutTests.cs.
    assert.equal(placeInCycle(new Date(2027, 0, 1, 0, 0, 1), 6), 739_981 % 6);
    assert.equal(placeInCycle(new Date(2027, 0, 1, 23, 59, 59), 6), 739_981 % 6);
    assert.equal(placeInCycle(new Date(2027, 0, 2), 6), 739_982 % 6);
    for (let i = 0; i < 400; i++) { // over both changes of the summer clock
        assert.equal(placeInCycle(new Date(2027, 0, 1 + i), 6), (739_981 + i) % 6);
    }
});

test('a level without workouts gives the easier ones, and harder ones only when there is nothing easier', () => {
    const levels = (all, level) => nearest(all.map(l => ({ level: l })), level).map(r => r.level);
    assert.deepEqual(levels([1, 1, 3, 3, 4], 2), [1, 1]);
    assert.deepEqual(levels([1, 2, 2, 3], 2), [2, 2]);
    assert.deepEqual(levels([1, 2, 3, 3], 2), [1, 2]);
    assert.deepEqual(levels([3, 3, 4], 1), [3, 3]);
    assert.deepEqual(levels([2, 4, 4], 3), [2, 4, 4]);
    assert.deepEqual(levels([4], 1), [4]);
});
