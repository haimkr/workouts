import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FLAGS, isGiftName, newYear, readGift, wordsFor, writeGift } from '../../page/gift.js';

test('a greeting is read as it was written', () => {
    for (const name of ['פלונית', 'אבי־נועם', 'Friend', 'Mary Ann']) {
        assert.deepEqual(readGift(writeGift(name, '2.abcz')), { name, code: '2.abcz', isWoman: false });
        assert.deepEqual(readGift(writeGift(name, '2.abcz', true)), { name, code: '2.abcz', isWoman: true });
    }
    assert.deepEqual(wordsFor('פלונית'), ['מזל טוב', 'לפלונית']);
    assert.deepEqual(wordsFor('Friend'), ['Mazal tov', 'Friend']);
});

test('only a short name of letters goes on the shirt', () => {
    for (const name of ['', 'א', 'a'.repeat(15), 'one two three', '<b>x</b>', 'www.x.y', 'א1', 'a\u202eb', 'אb', ' ab', 'ab ']) {
        assert.equal(isGiftName(name), false, name);
        assert.equal(writeGift(name, '2.abcz'), null);
        const encoded = Buffer.from(name).toString('base64url');
        assert.equal(readGift('gift.' + encoded + '.2.abcz'), null, name);
    }
    for (const link of ['2.abcz', 'gift.', 'gift.!!.2.abcz', 'gift._w.2.abcz', 'gift-x.15A.2.abcz']) {
        assert.equal(readGift(link), null, link);
    }
});

test('the greeting of the new year comes and goes by itself', () => {
    for (const day of [[2026, 11, 31], [2027, 0, 1], [2027, 0, 2, 23, 59]]) assert.deepEqual(newYear(new Date(...day)), ['Happy', 'New Year'], String(day));
    for (const day of [[2026, 11, 30, 23, 59], [2027, 0, 3], [2027, 1, 1], [2027, 10, 31]]) assert.equal(newYear(new Date(...day)), null, String(day));
});

test('the words on the shirt with the flags are in both languages, or there is no such shirt', () => {
    if (FLAGS === null) return;
    assert.deepEqual(Object.keys(FLAGS).sort(), ['en', 'he']);
    for (const lines of Object.values(FLAGS)) assert.equal(lines.length, 2);
    assert.match(FLAGS.he.join(' '), /^[\u05D0-\u05EA ]+$/);
    assert.match(FLAGS.en.join(' '), /^[A-Za-z ]+$/);
});
