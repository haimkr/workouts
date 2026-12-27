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
const DOWN = 'd5 d4 d3 d2 d1';
const LAST_EIGHT = `eight-more 8b 7b 6b ${DOWN}`;

test('it counts to eight and on, and after "eight more" come exactly eight numbers, down to one', () => {
    const { voice } = heard([step(31), step(32)], 3); // a fourth number fits before some of them, by where the beat falls
    const work = `${EIGHT} 1b 2b 3b ${LAST_EIGHT}`;
    assert.equal(words(voice).replaceAll(' 4b', ''), ['opening 31 first', `${work} rest 32`, `${work} rest 31 second`, `${work} rest 32`, `${work} rest 31 last-round`, `${work} rest 32`, `${work} over`].join(' '));
});

test('"eight more" is said only when eight more come, with every song and every length', () => {
    let times = 0;
    for (const song of Object.keys(BEATS)) {
        for (const amount of [5, 10, 15, 20, 25, 30, 45, 60]) {
            const said = words(heard([step(31, amount), step(16, amount)], 2, [{ name: song, at: 0 }]).voice);
            const all = said.split('eight-more').length - 1;
            assert.equal(said.split(LAST_EIGHT).length - 1, all, `${song} ${amount}: ${said}`);
            assert.ok(amount < 30 || all >= 2, `${song} ${amount}: ${said}`);
            times += all;
        }
    }
    assert.ok(times > 0);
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
    const cut = cutWords(new Float32Array(Math.round(21.9 * RATE)));
    assert.ok(Object.values(cut).every(w => w.length > 0.25 * RATE));
});
