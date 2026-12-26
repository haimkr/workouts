import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fits } from '../../page/search.js';

const squat = { he: 'סקוואט', en: 'Squat' };
const push = { he: 'שכיבות סמיכה', en: 'Push-up' };
const lunge = { he: 'מכרע לאחור', en: 'Reverse lunge' };

test('a part of the name is enough, in both languages', () => {
    for (const written of ['סקו', 'סקווט', 'SQUATS', ' squat ']) {
        assert.ok(fits(6, squat, written), written);
    }
    for (const written of ['סמיכה', 'שכיבות', 'סמיכה שכיבות', 'pushup', 'push-ups', 'פושאפ']) {
        assert.ok(fits(62, push, written), written);
    }
    assert.ok(fits(44, lunge, 'לאנג׳'));
});

test('another exercise is not found, and nothing written finds all', () => {
    assert.ok(!fits(6, squat, 'פלאנק'));
    assert.ok(!fits(62, push, 'push squat'));
    assert.ok(!fits(6, squat, '.*'.repeat(3) + 'x'));
    assert.ok(fits(6, squat, '  '));
});
