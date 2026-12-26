import assert from 'node:assert/strict';
import { test } from 'node:test';
import { add, dayOf, parse, week } from '../../page/log.js';

const A = '1.c.s30p15.1.31-24.z';

test('the day is by the clock of the person', () => assert.equal(dayOf(new Date(2027, 0, 5, 23, 59)), '2027-01-05'));

test('the newest is first, and the list has an end', () => {
    let all = [];
    for (let i = 0; i < 310; i++) {
        all = add(all, A, i, new Date(2027, 0, 1));
    }
    assert.equal(all.length, 300);
    assert.equal(all[0].minutes, 309);
    assert.deepEqual(parse(JSON.stringify(all)), all);
});

test('a week is today and the six days before it, over the end of a month too', () => {
    const all = ['2027-03-03', '2027-03-02', '2027-02-24', '2027-02-23'].map((day, i) => ({ day, code: A, minutes: 10 + i }));
    assert.deepEqual(week(all, new Date(2027, 2, 2, 8)), { count: 2, minutes: 23 });
});

test('broken storage is an empty list and never an error', () => {
    for (const saved of [null, '', '{', '{}', '[1,null,"x"]', '[{"day":"<b>","code":"' + A + '","minutes":5}]', '[{"day":"2027-99-99","code":"' + A + '","minutes":5}]',
        '[{"day":"2027-01-01","code":"x","minutes":5}]', '[{"day":"2027-01-01","code":"' + A + '","minutes":"5"}]']) {
        assert.deepEqual(parse(saved), []);
    }
});
