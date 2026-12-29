import assert from 'node:assert/strict';
import { test } from 'node:test';
import { complete, fits, fitsTags, suggest } from '../../page/search.js';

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

const run = { he: 'רגליים חזקות', en: 'Strong legs' };
const tags = [['level2', { he: 'קל', en: 'Easy' }], ['sport-run', { he: 'לרצים', en: 'For runners' }], ['needs-dumbbells', { he: 'משקולות יד', en: 'Dumbbells' }], ['', { he: '12 דקות', en: '12 minutes' }]];

test('a workout is found by its name, its tags and both together, in any order', () => {
    for (const written of ['', 'חזק', 'רצים', 'לרצים', 'ריצה', 'runners', 'קל', 'קלה רצים', 'רצים רגליים', 'משקולת', 'משקולות', '12 דק', 'easy legs']) {
        assert.ok(fitsTags(run, tags, written), written);
    }
});

test('a tag is not found by the end of another word, and a number only as a whole', () => {
    const heavy = [['level4', { he: 'קשה', en: 'Hard' }], ['needs-disc', { he: 'פיתה (כרית שיווי משקל)', en: 'Balance disc' }], ['', { he: '12 דקות', en: '12 minutes' }]];
    for (const written of ['קל', 'רצים', '1', '2', 'קשה רצים', 'easy']) {
        assert.ok(!fitsTags(run, heavy, written), written);
    }
});

test('tags are offered from the first letter, and a tap writes the whole tag', () => {
    const none = ['needs-None', { he: 'בלי ציוד', en: 'No equipment' }];
    const some = [...tags.slice(0, 3), none, ['needs-chair', { he: 'כיסא', en: 'Chair' }]];
    assert.deepEqual(suggest(some, 'ר', 'he'), ['לרצים']);
    assert.deepEqual(suggest(some, 'קל רי', 'he'), ['לרצים']);
    assert.deepEqual(suggest(some, 'e', 'en'), ['Easy', 'No equipment']);
    for (const written of ['', 'קל ', 'לרצים', '"']) {
        assert.deepEqual(suggest(some, written, 'he'), [], written);
    }
    assert.equal(complete('קל ר', 'לרצים'), 'קל לרצים ');
    assert.equal(complete('קל בלי צי', 'בלי ציוד'), 'קל בלי ציוד ');
    assert.ok(fitsTags(run, tags, complete('קל ר', 'לרצים')));
});
