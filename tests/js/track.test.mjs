import assert from 'node:assert/strict';
import test from 'node:test';
import { beginning, place, timeline } from '../../page/clock.js';
import { changeAt, keptFirst, mixed, mixer, plan, playlist, RATE, wavHeader, withTimeToExplain } from '../../page/track.js';

const step = (exercise, amount = 40, rest = 20) => ({ exercise, unit: 's', amount, rest });
const parts = timeline({ rounds: 2, steps: [step(14), step(15), step(24)] }, number => number === 15);
const lengths = { side: 1, end: 2, ten: 1.2, half: 1.5, starting: 1.7, go: 0.8, 14: 2, '14-how': 16, '14-tip': 2.5, 15: 2, '15-how': 17, '15-tip': 1.2, 24: 2, '24-how': 16, '24-tip': 2.3 };
const said = list => list.map(v => `${v.name}@${Math.round(v.at * 10) / 10}`);

test('an exercise is explained the first time, then ten seconds, a start and half a minute more', () => {
    const minute = withTimeToExplain(timeline({ rounds: 2, steps: [step(14, 60, 30), step(15, 60, 30)] }, n => n === 15), lengths);
    assert.deepEqual(minute.map(p => `${p.part} ${p.ms / 1000}`), ['ready 23', 'work 60', 'rest 31', 'work 65', 'rest 30', 'work 60', 'rest 30', 'work 65']);
    assert.deepEqual(said(plan(minute, lengths).voice), [
        '14@0.7', '14-how@3.3', 'go@23.3', '14-tip@32', 'half@53', 'ten@73',
        '15@83.7', '15-how@86.3', 'starting@104', 'go@114.3', '15-tip@123', 'ten@134', 'side@144.3', 'go@149.3', 'ten@169',
        '14@179.7', 'starting@199', 'go@209.3', '14-tip@212', 'half@239', 'ten@259',
        '15@269.7', 'starting@289', 'go@299.3', '15-tip@302', 'ten@319', 'side@329.3', 'go@334.3', 'ten@354',
        'end@364.9']);
});

test('how long an exercise is, ten seconds more in each one, and done when it is over', () => {
    const more = { ...lengths, done: 0.8, 'for-40': 1.5, 'each-22': 1.9 };
    const long = withTimeToExplain(timeline({ rounds: 1, steps: [step(14, 40, 15), step(15, 45, 0), step(14, 40, 0)] }, n => n === 15), more);
    assert.deepEqual(long.map(p => `${p.part} ${p.ms / 1000}`), ['ready 25', 'work 40', 'rest 35', 'work 50', 'work 40']);
    assert.deepEqual(said(plan(long, more).voice), [
        '14@0.7', '14-how@3.3', 'for-40@19.9', 'go@25.3', 'ten@55',
        'done@65.4', '15@66.8', '15-how@69.4', 'each-22@87', 'starting@90', 'go@100.3', 'ten@112.5', 'side@122.8', 'go@127.8', 'ten@140',
        'done@150.4', '14@151.8', 'for-40@154.4', 'ten@180', 'end@190.9']);
});

test('it opens with the workout and how the first exercise is done, and starts right after the words', () => {
    const open = (how, long) => {
        const more = { ...lengths, '14-how': how, opening: 3, 'for-40': long };
        const first = withTimeToExplain(timeline({ rounds: 1, steps: [step(14)] }, () => false), more);
        return [first[0].ms / 1000, ...said(plan(first, more).voice).filter(v => Number(v.split('@')[1]) < first[0].ms / 1000)];
    };
    assert.deepEqual(open(12, 1.5), [24, 'opening@0.7', '14@4.3', '14-how@6.9', 'for-40@19.5']);
    assert.deepEqual(open(18, 1.5), [30, 'opening@0.7', '14@4.3', '14-how@6.9', 'for-40@25.5']);
    assert.deepEqual(open(19, 1.5), [29, 'opening@0.7', '14@4.3', '14-how@6.9']); // no more than half a minute
});

test('one sentence at the beginning of a rest says how long it is, and that the same exercise comes again', () => {
    const more = { ...lengths, again: 1.5, 'again-45': 4, 'for-60': 1.5, 'done-set': 2, 'done-exercise': 2, 'done-exercise-45': 3, 'done-exercise-35': 3, 'done-set-15': 3 };
    const voice = steps => { const all = withTimeToExplain(timeline({ rounds: steps.rounds ?? 1, steps }, () => false), more); return [all.map(p => p.ms / 1000), said(plan(all, more).voice).filter(v => /^(done|again|for|24@|15@)/.test(v))]; };
    assert.deepEqual(voice([step(14, 60, 45), step(14, 60, 45), step(24, 60, 0)]),
        [[25, 60, 45, 60, 45, 60], ['for-60@19.9', 'again-45@85.4', 'done-exercise-45@190.4', '24@194', 'for-60@213.2']]);
    assert.deepEqual(voice([step(14, 60, 15), step(24, 40, 0)])[0], [25, 60, 35, 40]); // as long as the explanation needs, and round
});

test('a long exercise has a reminder and a word, and a short one only when it comes back', () => {
    const more = { ...lengths, 'keep-1': 2, 'keep-2': 2, 'keep-3': 2 };
    const heard = (amount, side) => said(plan(withTimeToExplain(timeline({ rounds: 2, steps: [step(14, amount, 30)] }, () => side), more), more).voice).filter(v => /tip|keep/.test(v));
    assert.deepEqual(heard(60, false), ['14-tip@32', 'keep-1@43', '14-tip@116', 'keep-2@133']);
    assert.deepEqual(heard(60, true), ['14-tip@32', 'keep-1@65', '14-tip@121', 'keep-2@160']);
    assert.deepEqual(heard(40, false), ['14-tip@96']);
});

test('the same exercise again is not called the next one', () => {
    const twice = plan(withTimeToExplain(timeline({ rounds: 1, steps: [step(14, 30, 15), step(14, 30, 15), step(24, 30, 15)] }, () => false), lengths), { ...lengths, again: 1.5 });
    assert.deepEqual(said(twice.voice).filter(v => /^(14|24|again)/.test(v)), ['14@0.7', '14-how@3.3', 'again@53.7', '14-tip@71', '24@98.7', '24-how@101.3']);
});

test('after a set and after an exercise it says so, and that now is a rest, if there is time for it', () => {
    const more = { ...lengths, again: 1.5, done: 0.8, 'done-set': 2.4, 'done-exercise': 2.6 };
    const voice = rest => said(plan(withTimeToExplain(timeline({ rounds: 1, steps: [step(14, 30, rest), step(14, 30, 0), step(24, 30, 0)] }, () => false), more), more).voice)
        .filter(v => /^(done|again|24@)/.test(v));
    assert.deepEqual(voice(15), ['done-set@53.4', 'again@56.4', 'done-exercise@98.4', '24@101.6']);
    assert.deepEqual(voice(5), ['done@53.4', 'again@54.8', 'done-exercise@88.4', '24@91.6']);
    const rounds = plan(withTimeToExplain(timeline({ rounds: 2, steps: [step(14), step(15)] }, () => false), more), more).voice;
    assert.deepEqual(rounds.filter(v => v.name.startsWith('done')).map(v => v.name), ['done-set', 'done-set', 'done-exercise']); // in a round it comes back
});

test('without recorded explanations nothing gets longer, and without a rest one is made for the explanation', () => {
    assert.deepEqual(withTimeToExplain(parts, { 14: 2 }), parts);
    const noRest = withTimeToExplain(timeline({ rounds: 2, steps: [step(14, 40, 0), step(15, 40, 0)] }, n => n === 15), lengths);
    assert.deepEqual(noRest.map(p => `${p.part} ${p.exercise} ${p.ms / 1000}`), ['ready 14 23', 'work 14 40', 'rest 15 31', 'work 15 45', 'work 14 40', 'work 15 45']);
});

test('nobody speaks over somebody, also in short parts and without rests', () => {
    const all = { ...lengths, done: 0.8, again: 1.5, 'done-set': 2.4, 'done-exercise': 2.6, 'keep-1': 2, ...Object.fromEntries([10, 15, 18, 25, 30, 35, 40, 45].flatMap(n => [[`again-${n}`, 5.5], [`done-set-${n}`, 3.4], [`done-exercise-${n}`, 3.6]])), ...Object.fromEntries([5, 10, 25, 30, 45, 60].flatMap(s => [[`for-${s}`, 1.6], [`each-${Math.floor(s / 2)}`, 2.4]])) };
    for (const [amount, rest] of [[5, 0], [10, 5], [25, 0], [30, 18], [45, 10], [60, 30]]) {
        const { voice } = plan(withTimeToExplain(timeline({ rounds: 3, steps: [step(14, amount, rest), step(15, amount, rest)] }, n => n === 15), all), all);
        assert.equal(voice.filter(v => v.name.endsWith('-how')).length, 2, `${amount}/${rest}`);
        voice.slice(1).forEach((v, i) => assert.ok(v.at >= voice[i].end + 0.29, `${amount}/${rest}: ${said(voice)}`));
    }
});

test('a sound that was not recorded is left out', () => {
    assert.deepEqual(said(plan(parts, { side: 1 }).voice), ['side@90.3', 'side@275.3']);
});

test('the track is the same in any pieces, never too loud, and as long as the workout', () => {
    const short = timeline({ rounds: 1, steps: [step(15, 10, 0)] }, () => true);
    const tone = (seconds, volume) => Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => volume * Math.sin(i / 9));
    const p = plan(short, { side: 0.5, end: 0.5, 15: 0.5 });
    const { total, mix } = mixer(p, { side: tone(0.5, 1), end: tone(0.5, 1), 15: tone(0.5, 1) }, playlist([{ samples: tone(5, 1), melt: 2 * RATE }]));
    assert.equal(total, 30 * RATE);
    const whole = mix(0, total);
    const pieces = [];
    for (let from = 0; from < total; from += 77_777) {
        pieces.push(...mix(from, 77_777));
    }
    assert.equal(pieces.length, total);
    assert.ok(whole.every((x, i) => x === pieces[i]));
    const loud = (from, to) => Math.max(...Array.from(whole.slice(from * RATE, to * RATE), Math.abs)) / 32_767;
    assert.ok(loud(4, 6) > 0.45 && loud(4, 6) < 0.55);  // music alone
    assert.ok(loud(0.75, 1.1) > 0.9);                  // the voice
    assert.equal(whole.at(-1), 0);                     // it fades away
});

test('the music repeats without a jump', () => {
    const at = playlist([{ samples: new Float32Array(10 * RATE).fill(0.5), melt: 2 * RATE }]);
    for (let i = 0; i < 30 * RATE; i += 97) {
        assert.ok(Math.abs(at(i) - 0.5) < 1e-6);
    }
});

test('the songs come one after the other, each melts into the next, and then from the first again', () => {
    const song = (level, seconds) => ({ samples: new Float32Array(seconds * RATE).fill(level), melt: 2 * RATE });
    const at = playlist([song(0.1, 10), song(0.5, 12), song(0.9, 14)]); // 8, 10 and 12 seconds without their ends
    const heard = [0, 7.9, 9, 10.1, 17.9, 19, 20.1, 29.9, 31, 32.1, 39, 0].map(s => Math.round(at(Math.round(s * RATE)) * 100) / 100);
    assert.deepEqual(heard, [0.1, 0.1, 0.3, 0.5, 0.5, 0.7, 0.9, 0.9, 0.5, 0.1, 0.3, 0.1]);
});

test('it knows which song is heard, and the next song begins from its beginning', () => {
    const song = (level, seconds) => ({ samples: new Float32Array(seconds * RATE).fill(level), melt: 0 });
    const before = playlist([song(0.1, 10), song(0.5, 12)]);
    assert.deepEqual([0, 9, 11, 21, 23, 5].map(s => before.which(s * RATE)), [0, 0, 1, 1, 0, 0]);
    const rising = { samples: Float32Array.from({ length: 10 * RATE }, (_, i) => i / RATE / 10), melt: 0 };
    const play = changeAt(5 * RATE, before, playlist([rising]));
    assert.deepEqual([4, 4.99, 6, 9, 2].map(s => Math.round(play(Math.round(s * RATE)) * 100) / 100), [0.1, 0.1, 0.1, 0.4, 0.1]);
});

test('many samples at once are the same as one by one', () => {
    const song = (step, seconds) => ({ samples: Float32Array.from({ length: seconds * RATE }, (_, i) => (i * step % 997) / 997), melt: RATE });
    const play = changeAt(9 * RATE + 5, playlist([song(3, 4), song(7, 5)]), playlist([song(11, 3), song(13, 4)]));
    const all = new Float64Array(20 * RATE);
    for (let from = 0; from < all.length; from += 77_777) {
        play.fill(all.subarray(from, from + 77_777), from);
    }
    assert.ok(all.every((x, i) => x === play(i)));
});

test('a WAV header says how long it is', () => {
    const view = new DataView(wavHeader(1000));
    assert.deepEqual([view.byteLength, view.getUint32(4, true), view.getUint32(24, true), view.getUint32(40, true)], [44, 2036, RATE, 2000]);
});

test('a clock that follows the sound knows its place', () => {
    const now = { status: 'running', skipped: 0 };
    assert.deepEqual([0, 9_999, 10_000, 55_000].map(ms => { const s = place(parts, ms, now); return [s.index, s.elapsed]; }), [[0, 0], [0, 9_999], [1, 0], [2, 5_000]]);
    assert.equal(place(parts, beginning(parts, 3), now).index, 3);
    assert.deepEqual([place(parts, 360_000, now).status, place(parts, 360_000, now).isWhole], ['over', true]);
    assert.equal(place(parts, 400_000, { status: 'running', skipped: 1 }).isWhole, false);
    assert.equal(beginning(parts, parts.length), 360_000);
});

test('songs are mixed each time, no song is lost, and the start has no genre twice in a row and no singer twice in three', () => {
    // The name says all: the genre, and * for the singer who comes seldom.
    const names = ['a1', 'a2*', 'a3', 'b1', 'b2*', 'b3*', 'c1', 'c2', 'c3*', 'd1', 'd2', 'd3*'];
    const [genre, seldom] = [name => name[0], name => name.endsWith('*')];
    const orders = Array.from({ length: 300 }, () => mixed(names, genre, seldom));
    for (const order of orders) {
        assert.deepEqual([...order].sort(), [...names].sort());
        const start = order.slice(0, 6);
        assert.ok(start.every((name, i) => i === 0 || genre(name) !== genre(start[i - 1])), order.join(' '));
        assert.ok(start.every((name, i) => !seldom(name) || !start.slice(Math.max(0, i - 2), i).some(seldom)), order.join(' '));
    }
    assert.ok(new Set(orders.map(order => order.join())).size > 250);
    assert.equal(new Set(orders.map(order => order[0])).size, names.length);
    assert.deepEqual(mixed(['a1', 'a3'], genre, seldom, () => 0), ['a1', 'a3']);
    assert.deepEqual(mixed([], genre, seldom), []);
});

test('the songs that the phone has come first, then the one on its way', () => {
    const order = (here, coming = '') => keptFirst(['a', 'b', 'c', 'd'], name => here.includes(name), name => coming.includes(name)).join('');
    assert.deepEqual([order(''), order('bd'), order('b', 'd'), order('abcd')], ['abcd', 'bdac', 'bdac', 'abcd']);
});

test('with bells, one is heard at each start and three strokes at each end, and the first word waits for them', () => {
    const more = { ...lengths, done: 0.8, 'bell-start': 1.6, 'bell-end': 2 };
    const both = timeline({ rounds: 1, steps: [step(14), step(15)] }, n => n === 15);
    const { beeps, voice } = plan(both, more);
    assert.deepEqual(said(beeps.filter(b => b.name !== 'tick')), ['work@10', 'rest@50', 'work@70', 'side@90', 'work@95', 'rest@115']);
    assert.deepEqual(said(voice.filter(v => /done|go|end/.test(v.name))), ['go@10.1', 'done@50.9', 'go@70.1', 'go@95.1', 'end@116.4']);
    const sounds = { 'bell-start': new Float32Array(RATE).fill(1), 'bell-end': new Float32Array(RATE).fill(-1) };
    const { mix } = mixer({ beeps, voice: [], seconds: 120 }, sounds, playlist([{ samples: new Float32Array(3 * RATE), melt: RATE }]));
    assert.ok(mix(10.5 * RATE, 1)[0] > 10_000 && mix(50.5 * RATE, 1)[0] < -10_000);
});
