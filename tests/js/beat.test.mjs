import assert from 'node:assert/strict';
import test from 'node:test';
import { BEATS, beatPlan, beatsOf, cutWords, withTimeToOpen } from '../../page/beat.js';
import { timeline } from '../../page/clock.js';
import { RATE } from '../../page/track.js';

const step = (exercise, amount = 20, rest = 10) => ({ exercise, unit: 's', amount, rest, revision: 0 });
const lengths = { opening: 3, side: 1, 31: 1.5, 32: 1.5, 1: 1.5 };
const heard = (steps, rounds, songs = [{ name: 'song-24', at: 0 }], more = {}) => {
    const parts = withTimeToOpen(timeline({ steps, rounds }, n => n === 16), lengths);
    const beats = beatsOf(songs, 2000);
    return { parts, beats, ...beatPlan(parts, lengths, beats, { before: 0, size: steps.length, rounds, ...more }, n => n === 1) };
};
const words = voice => voice.map(v => v.name.replace('beat-', '')).join(' ');
const EIGHT = '1 2 3 4 5 6 7 8';
const AGAIN = '1b 2b 3b 4b 5b 6b 7b 8b';
const DOWN = 'd5 d4 d3 d2 d1';

test('it counts to eight and again, and the end goes down to one', () => {
    const { voice } = heard([step(31), step(32)], 3);
    assert.equal(words(voice), ['opening 31 first', `${EIGHT} ${AGAIN} ${DOWN} rest 32`, `${EIGHT} ${AGAIN} ${DOWN} rest 31 second`, `${EIGHT} ${AGAIN} ${DOWN} rest 32`,
        `${EIGHT} ${AGAIN} ${DOWN} rest 31 last-round`, `${EIGHT} ${AGAIN} ${DOWN} rest 32`, `${EIGHT} ${AGAIN} ${DOWN} over`].join(' '));
});

test('every number is on a beat, inside the work, and nothing is said over something else', () => {
    for (const song of Object.keys(BEATS)) {
        for (const amount of [5, 15, 20, 30, 45, 60]) {
            const { voice, parts, beats } = heard([step(31, amount), step(32, amount), step(16, amount + 1)], 2, [{ name: song, at: 0 }, { name: 'song-3', at: 100 }]);
            assert.ok(voice.every((v, i) => i === 0 || v.at > voice[i - 1].end));
            const numbers = voice.filter(v => /^beat-(d?\d|\db)$/.test(v.name));
            assert.ok(numbers.length >= 5 && numbers.every(v => beats.includes(v.at)));
            let start = 0;
            const works = parts.map(p => [p.part, start, start += p.ms / 1000]).filter(([part]) => part === 'work');
            assert.ok(numbers.every(v => works.some(([, from, until]) => v.at > from && v.end <= until)));
        }
    }
});

test('a hold and a warm-up have only the last numbers', () => {
    assert.equal(words(heard([step(1)], 1).voice), `opening 1 first ${DOWN} over`);
    assert.match(words(heard([step(121), step(31), step(32)], 1, undefined, { before: 1, size: 2 }).voice), new RegExp(`^opening ${DOWN} rest 31 first 1 `));
});

test('the beats go on with the next song, from where it begins', () => {
    const beats = beatsOf([{ name: 'song-6', at: 0 }, { name: 'song-18', at: 10 }], 20);
    assert.ok(Math.abs(beats.find(b => b >= 10) - (10 + BEATS['song-18'][1] * 60 / 132)) < 1e-9);
    assert.ok(beats.every((b, i) => i === 0 || b > beats[i - 1]) && beats.at(-1) < 20);
    assert.equal(beatsOf([{ name: null, at: 0 }], 60).length, 130);
});

test('all the words are inside the recording', () => {
    const cut = cutWords(new Float32Array(Math.round(20.4 * RATE)));
    assert.ok(Object.values(cut).every(w => w.length > 0.25 * RATE));
});
