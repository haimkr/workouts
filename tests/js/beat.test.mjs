import assert from 'node:assert/strict';
import test from 'node:test';
import { BEATS, beatPlan, beatsOf, countAt, cutWords, momentAt, withTimeToOpen } from '../../page/beat.js';
import { timeline } from '../../page/clock.js';
import { RATE } from '../../page/track.js';

const step = (exercise, amount = 20, rest = 10) => ({ exercise, unit: 's', amount, rest, revision: 0 });
const LENGTHS = { opening: 3, side: 1, 31: 1.5, 32: 1.5, 1: 1.5, rest: 0.9, 'rest-10': 2.7, 'round-1': 1.2, 'round-2': 1.1, 'round-last': 1.1, go: 0.8, ten: 1 };
const heard = (steps, rounds, songs = [{ name: 'song-24', at: 0 }], more = {}, bells = {}) => {
    const lengths = { ...LENGTHS, ...bells };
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
    assert.equal(words(voice).replaceAll(' 4b', ''), ['opening 31 round-1 go', `${work} rest-10 32 go`, `${work} rest-10 31 round-2 go`, `${work} rest-10 32 go`, `${work} rest-10 31 round-last go`, `${work} rest-10 32 go`, `${work} over`].join(' '));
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

test('a hold and a warm-up have no count, only when ten seconds are left and the last numbers', () => {
    assert.equal(words(heard([step(1)], 1).voice), `opening 1 round-1 go ten ${DOWN} over`);
    assert.match(words(heard([step(121), step(31), step(32)], 1, undefined, { before: 1, size: 2 }).voice), new RegExp(`^opening go ${DOWN} rest-10 31 round-1 go 1 `));
});

test('the beats go on with the next song, from where it begins', () => {
    const beats = beatsOf([{ name: 'song-6', at: 0 }, { name: 'song-18', at: 10 }], 20);
    assert.ok(Math.abs(beats.find(b => b >= 10) - (10 + BEATS['song-18'][1] * 60 / 132)) < 1e-9);
    assert.ok(beats.every((b, i) => i === 0 || b > beats[i - 1]) && beats.at(-1) < 20);
    assert.equal(beatsOf([{ name: null, at: 0 }], 60).length, 130);
});

test('a hold of twenty seconds goes by the time: ten more seconds, and then the last five', () => {
    const { voice, parts } = heard([step(1), step(31)], 1);
    assert.match(words(voice), new RegExp(`go ten ${DOWN} `));
    assert.equal(voice.find(v => v.name === 'ten').at, (parts[0].ms + parts[1].ms) / 1000 - 10);
});

test('the figure begins a movement on each number, or on every second one, with every song', () => {
    for (const song of Object.keys(BEATS)) {
        const { voice, parts, beats } = heard([step(31, 30)], 1, [{ name: song, at: 0 }]);
        const from = parts[0].ms / 1000;
        const numbers = voice.filter(v => /^beat-(\d|\db)$/.test(v.name)).slice(0, 9);
        numbers.forEach((v, i) => assert.ok(Math.abs(countAt(beats, from, v.at) - i) < 1e-9, song));
        assert.equal(countAt(beats, from, from), 0);
    }
    const crunch = [0, 1.3, 3]; // slow: up on one and two, down on three and four
    assert.deepEqual([0, 1, 2, 3, 4, 6].map(n => Math.round(100 * momentAt(crunch, n)) / 100), [0, 0.65, 1.3, 2.15, 3, 4.3]);
    assert.deepEqual([0, 0.5, 1, 1.5].map(n => Math.round(100 * momentAt([0, 0.35, 0.7], n)) / 100), [0, 0.35, 0.7, 1.05]); // running: both feet in each number
});

test('all the words are inside the recording', () => {
    const cut = cutWords(new Float32Array(Math.round(21.9 * RATE)));
    assert.ok(Object.values(cut).every(w => w.length > 0.25 * RATE));
});

test('in a rest that is too short for all of it, how long it is isn\'t said, and the next exercise and the start always are', () => {
    const { voice, parts } = heard([step(31, 20, 5), step(32, 20, 5)], 2);
    assert.match(words(voice), / rest 32 go /);
    assert.ok(!words(voice).includes('rest-5'));
    const works = [];
    parts.reduce((at, p) => { p.part === 'work' && works.push(at); return at + p.ms / 1000; }, 0);
    const starts = voice.filter(v => v.name === 'go');
    assert.equal(starts.length, works.length);
    assert.ok(starts.every((v, i) => v.end <= works[i] && works[i] - v.end < 0.2)); // the exercise begins right after it
});

test('with bells, the bell and the shout come right before the first number, and three strokes at the end', () => {
    const { parts, beeps, voice } = heard([step(31), step(1)], 2, undefined, {}, { 'bell-start': 1.6, 'bell-end': 2 });
    const starts = parts.flatMap((p, i) => p.part === 'work' ? [parts.slice(0, i).reduce((sum, q) => sum + q.ms, 0) / 1000] : []);
    const bells = beeps.filter(b => b.name === 'work');
    assert.equal(bells.length, starts.length);
    starts.forEach((at, i) => {
        const go = voice.filter(v => v.name === 'go')[i];
        assert.ok(bells[i].at < go.at && go.end < at && at - bells[i].at < 1.5);
    });
    assert.equal(beeps.filter(b => b.name === 'rest').length, starts.length); // the last one ends the routine
});
