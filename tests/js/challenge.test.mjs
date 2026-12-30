import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDone, addTest, advice, backTo, begin, CHALLENGES, firstOther, IN_BLOCK, isTestNext, linesOf, minutesOf, nextGoal, parse, stepsOf, withoutTest } from '../../page/challenge.js';

const tested = (id, count, more = {}) => addTest({ ...begin(id), ...more }, count, '2026-12-30');

test('a challenge begins with a test, and after six workouts there is another one', () => {
    let state = begin('push');
    assert.ok(isTestNext(state));
    state = addTest(state, 30, '2026-12-30');
    for (let i = 0; i < IN_BLOCK; i++) {
        assert.ok(!isTestNext(state));
        state = addDone(state, 60, '2026-12-31');
    }
    assert.ok(isTestNext(state));
    assert.equal(addTest(state, 34, '2027-01-14').at, 0);
    assert.ok(isTestNext({ ...tested('push', 30), kind: 61 }), 'another kind has no test yet');
    assert.ok(isTestNext(tested('push', 0)), 'nothing can be made of zero');
});

test('what was kept comes back, and anything strange is refused', () => {
    const state = addDone(tested('plank', 50), 200, '2026-12-31');
    assert.deepEqual(parse('plank', JSON.stringify(state)), state);
    for (const bad of [null, '', '{', '[]', '{}', JSON.stringify({ ...state, kind: 62 }), JSON.stringify({ ...state, goal: 7 }), JSON.stringify({ ...state, at: 99 }), JSON.stringify({ ...state, tests: 5 })]) {
        assert.equal(parse('plank', bad), null, String(bad));
    }
    assert.deepEqual(parse('plank', JSON.stringify({ ...state, tests: [{ day: '<b>', kind: 14, count: 5 }, { day: '2026-12-30', kind: 14, count: -1 }] })).tests, []);
});

test('every workout is made of parts of the test, and is neither empty nor endless', () => {
    for (const [id, { kinds, most }] of Object.entries(CHALLENGES)) for (const kind of kinds) for (const pull of ['band', 'none']) for (const count of [1, 4, 20, 60, 100, most]) for (let at = 0; at < IN_BLOCK; at++) {
        const steps = stepsOf(id, { ...tested(id, count, { kind, pull }), at }), name = `${id} ${kind} ${pull} ${count} ${at}`;
        assert.ok(steps.every(s => Number.isInteger(s.amount) && s.amount >= 1 && s.rest >= 0), name);
        assert.ok(steps.filter(s => s.isMain && count >= 10).every(s => s.amount <= count * 0.8), `${name}: never near the most`);
        assert.ok(steps.filter(s => s.isMain).length >= (id === 'plank' ? 1 : 3), name);
        assert.equal(steps.at(-1).rest, 0, name);
        assert.ok(pull === 'band' || steps.every(s => ![66, 67].includes(s.exercise)), `${name}: no band`);
        assert.ok(count > 60 || minutesOf(steps) <= 20, `${name}: ${minutesOf(steps)} minutes`);
        steps.forEach((s, i) => s.hasPair && assert.ok(!steps[i + 1].isMain, `${name}: a pair is with the other side of the body`));
        assert.equal(linesOf(steps).reduce((sum, l) => sum + l.set.length * l.times, 0), steps.length, name);
    }
});

test('the hard day comes third, and the second week asks for more', () => {
    const total = at => stepsOf('push', { ...tested('push', 40), at }).filter(s => s.isMain).reduce((sum, s) => sum + s.amount, 0);
    assert.ok(total(1) < total(0));
    for (const at of [0, 1, 2]) {
        assert.ok(total(at + 3) > total(at), `day ${at}`);
    }
});

test('what is said after a test', () => {
    assert.equal(advice('push', begin('push')), null);
    assert.equal(advice('push', tested('push', 12)), null);
    assert.equal(advice('push', tested('push', 20)), 'goal');
    assert.equal(advice('push', tested('push', 2)), 'easier');
    assert.equal(advice('push', tested('push', 2, { kind: 60 })), null, 'there is nothing easier');
    assert.equal(advice('push', tested('push', 40, { kind: 61 })), 'harder', 'on the knees the goal isn\'t reached yet');
    assert.equal(advice('plank', tested('plank', 60)), 'goal');
    assert.equal(nextGoal('push', 20), 40);
    assert.equal(nextGoal('push', 80), null);
});

test('one challenge at a time is only a suggestion', () => {
    const push = tested('push', 12), plank = tested('plank', 30);
    assert.equal(firstOther('plank', null, null), 'begin');
    assert.equal(firstOther('push', null, null), null);
    assert.equal(firstOther('plank', null, push), 'finish');
    assert.equal(firstOther('push', null, plank), 'finish');
    assert.equal(firstOther('plank', null, tested('push', 20)), null, 'the goal was reached');
    assert.equal(firstOther('plank', plank, null), null);
});

test('a mark and a test can be undone', () => {
    const first = tested('push', 30), two = addDone(addDone(first, 50, '2026-12-31'), 40, '2027-01-02');
    assert.deepEqual(backTo(two, 1), addDone(first, 50, '2026-12-31'));
    assert.deepEqual(backTo(two, 0), first);
    assert.deepEqual(backTo(two, 5), two, 'not ahead');
    assert.deepEqual(withoutTest(first), begin('push'));
    assert.deepEqual(withoutTest(two), two, 'there are workouts after it');
    assert.equal(withoutTest(addTest({ ...two, at: 6 }, 35, '2027-01-14')).at, 6, 'the test comes next again');
});
