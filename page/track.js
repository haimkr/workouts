// A workout as one long sound: voice, beeps and music together. A locked phone goes on playing it like a song, where a clock would stop.
// All of it is arithmetic on samples, so it is tested in Node; app.js brings the sounds and plays the result.
export const RATE = 32_000;

const BEEPS = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
/** What is heard in place of a tone, when it was brought: a bell at the start, and three strokes when an exercise is over. */
export const BELLS = { work: 'bell-start', rest: 'bell-end' };
const BELL = 0.5;         // how loud
const TAIL = 5;           // for the last words, after the workout is over
const MUSIC = 0.5;        // the music under everything
const UNDER_VOICE = 0.28; // of that, while somebody speaks
const RAMP = 0.35;

const NAME_AT = 0.7; // after the beep
/** When the first word after an exercise is said: after the tone, or after the three strokes of the bell. */
export const doneAt = lengths => lengths[BELLS.rest] === undefined ? 0.4 : 0.85;
const goAt = lengths => lengths[BELLS.work] === undefined ? 0.3 : 0.12;
const GAP = 0.6;
const COUNTDOWN = 10;
const OPENING = 30; // the very beginning takes no longer, unless the explanation alone does
const ROUND_RESTS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 60]; // seconds, as they were recorded
const LONG_WORK = 50;       // seconds: with room for a word in the middle
const CHEERS = ['keep-1', 'keep-2', 'keep-3'];
const TICKS = 3;    // the last seconds of it, after the words

/** Which recording says how long this exercise is: "for 40 seconds", or "30 seconds on each side". */
const lengthOf = part => part.sideAt === null ? `for-${part.ms / 1000}` : `each-${Math.floor(part.sideAt / 1000)}`;

/**
 * What is said when the exercise before this part is over: in a rest "that's the set", or "that's this exercise" if it doesn't come back, and "rest for 20 seconds".
 * Only "done" where no rest comes, or where a short one has no time for more.
 * @param {string} next the recording that names what comes after it
 */
function doneOf(parts, i, part, next, lengths) {
    const over = parts.slice(0, i).findLast(p => p.part === 'work')?.exercise;
    const long = parts.slice(i).some(p => p.part === 'work' && p.exercise === over) ? 'done-set' : 'done-exercise';
    const fits = name => lengths[name] !== undefined && (part.ms === undefined || doneAt(lengths) + lengths[name] + GAP + (lengths[next] ?? 0) + TICKS <= part.ms / 1000);
    return part.part !== 'rest' ? 'done' : [`${long}-${part.ms / 1000}`, long].find(fits) ?? 'done';
}

/** When the name of what comes next is said. After an exercise, what doneOf() gives comes before it. */
function nameAt(parts, i, part, next, lengths) {
    const done = lengths[doneOf(parts, i, part, next, lengths)];
    return part.part !== 'ready' && done !== undefined ? doneAt(lengths) + done + GAP : NAME_AT;
}

/** What is said at the very beginning, one after the other: which workout it is, the first exercise, and how it is done. */
function openingOf(part, lengths) {
    let at = NAME_AT;
    return ['opening', String(part.exercise), `${part.exercise}-how`].filter(name => lengths[name] !== undefined).map(name => {
        const said = { name, at, end: at + lengths[name] };
        at = said.end + GAP;
        return said;
    });
}

/**
 * The same workout with time for the voice: before an exercise that comes for the first time, the rest is as long
 * as its explanation and ten more seconds to get ready. Every other rest stays as it was. The very beginning also has time to say
 * which workout it is, but it starts right after the words: nobody has to rest there.
 * @param {object[]} parts from timeline()
 * @param {Record<string, number>} lengths of the recorded sounds, in seconds, by name: side, end, ten, half, starting, go, done, opening, for-40, each-30, 14, 14-how, 14-tip
 */
export function withTimeToExplain(parts, lengths) {
    const known = new Set();
    return parts.flatMap((part, i) => {
        const isNew = !known.has(part.exercise) && lengths[`${part.exercise}-how`] !== undefined;
        known.add(part.exercise);
        if (!isNew) {
            return [part];
        }
        const work = part.part === 'work' ? part : parts[i + 1];
        if (i === 0 && part.part === 'ready') {
            const words = openingOf(part, lengths).at(-1).end;
            const long = lengths[lengthOf(work)];
            const all = long !== undefined && words + GAP + long + TICKS <= OPENING ? words + GAP + long : words;
            return [{ ...part, ms: Math.max(part.ms, 1000 * Math.ceil(all + TICKS - 1e-6)) }];
        }
        const before = i > 0 ? { part: 'rest' } : part; // as long as is needed, so without its length of now
        const said = (lengths[part.exercise] ?? 0) + GAP + lengths[`${part.exercise}-how`] + GAP
            + (lengths[lengthOf(work)] === undefined ? 0 : lengths[lengthOf(work)] + GAP) + COUNTDOWN;
        // A round number of seconds, so that it can be said how long the rest is.
        const least = part.part === 'rest' ? part.ms / 1000 : 0;
        const round = i === 0 ? undefined : [least, ...ROUND_RESTS.filter(n => n > least)].find(n => {
            const rest = { part: 'rest', ms: n * 1000 };
            const line = doneOf(parts, i, rest, String(part.exercise), lengths);
            return line.endsWith(`-${n}`) && nameAt(parts, i, rest, String(part.exercise), lengths) + said <= n;
        });
        if (round !== undefined) {
            return part.part === 'work' ? [{ ...part, part: 'rest', ms: round * 1000, sideAt: null }, part] : [{ ...part, ms: round * 1000 }];
        }
        const needed = 1000 * Math.ceil(nameAt(parts, i, before, String(part.exercise), lengths) + said - 1e-6);
        return part.part === 'work'
            ? [{ ...part, part: i === 0 ? 'ready' : 'rest', ms: needed, sideAt: null }, part] // there was no rest here
            : [{ ...part, ms: Math.max(part.ms, needed) }];
    });
}

/**
 * What is heard and when, in seconds. First which workout it is. Before an exercise: its name, the first time also how it is done, how long it is, and "starting in
 * ten seconds". In it: "half a minute more", "ten seconds more", the change of sides, and a short reminder whenever the exercise comes back; in a long one always, and later one more word.
 * After it: that the set or the exercise is over, and that now is a rest. What would fall on something more important is left out.
 * @param {object[]} parts from withTimeToExplain()
 */
export function plan(parts, lengths) {
    const beeps = [];
    const wishes = [];
    const say = (name, at, importance) => {
        if (lengths[name] !== undefined) {
            wishes.push({ name, at, importance, end: at + lengths[name] });
        }
    };
    const explained = new Set();
    /** The same exercise again, one right after the other. */
    const isAgain = i => parts.slice(0, i).findLast(p => p.part === 'work')?.exercise === parts[i].exercise;
    const nameOf = i => isAgain(i) && lengths.again !== undefined ? 'again' : String(parts[i].exercise);
    let start = 0;
    let longOnes = 0;
    parts.forEach((part, i) => {
        const seconds = part.ms / 1000;
        const end = start + seconds;
        const { exercise } = part;
        if (part.part === 'work') {
            const second = part.sideAt === null ? start : start + (part.sideAt + part.turn) / 1000; // where the second side begins
            const stretch = part.sideAt === null ? seconds : part.sideAt / 1000; // without a stop
            const isLong = (part.sideAt === null ? stretch : 2 * stretch) >= LONG_WORK;
            beeps.push({ name: 'work', at: start });
            if (parts[i - 1]?.part === 'work') {
                const at = start + nameAt(parts, i, part, nameOf(i), lengths); // no rest came before it
                say('done', start + doneAt(lengths), 1);
                say(nameOf(i), at, 1);
                if (nameOf(i) !== 'again') {
                    say(lengthOf(part), at + (lengths[nameOf(i)] ?? 0) + GAP, 2);
                }
            } else {
                say('go', start + goAt(lengths), 2);
            }
            if (part.sideAt !== null) {
                beeps.push({ name: 'side', at: start + part.sideAt / 1000 });
                say('side', start + part.sideAt / 1000 + 0.3, 1);
                for (const before of [3, 2, 1]) {
                    beeps.push({ name: 'tick', at: second - before });
                }
                beeps.push({ name: 'work', at: second });
                say('go', second + goAt(lengths), 2);
            }
            for (const [until, importance] of part.sideAt === null ? [[end, 1.5]] : [[start + part.sideAt / 1000, 3], [end, 1.5]]) {
                if (stretch >= LONG_WORK) {
                    say('half', until - 30, 2);
                }
                if (stretch >= 20) {
                    say('ten', until - 10, importance);
                }
            }
            if (parts.slice(0, i).some(p => p.part === 'work' && p.exercise === exercise)) {
                say(`${exercise}-tip`, start + 3, 2); // each time it comes back, instead of explaining again
            } else if (isLong) {
                say(`${exercise}-tip`, start + 9, 3);
            }
            if (isLong) {
                say(CHEERS[longOnes++ % CHEERS.length], part.sideAt === null ? start + 20 : second + 7, 4);
            }
        } else {
            const isRepeat = part.part === 'rest' && nameOf(i) === 'again';
            // One sentence says all of it at once: "that's the set, rest for 45 seconds, and then the same exercise again".
            const whole = isRepeat && doneAt(lengths) + lengths[`again-${seconds}`] + TICKS <= seconds ? `again-${seconds}` : null;
            if (part.part === 'rest') {
                beeps.push({ name: 'rest', at: start });
                say(whole ?? doneOf(parts, i, part, nameOf(i), lengths), start + doneAt(lengths), 1);
            }
            let named = start + nameAt(parts, i, part, nameOf(i), lengths);
            const isOpening = i === 0 && part.part === 'ready';
            if (isOpening && lengths.opening !== undefined && openingOf(part, lengths).at(-1).end + TICKS <= end + 1e-6) {
                say('opening', named, 1);
                named += lengths.opening + GAP;
            }
            if (!whole) {
                say(nameOf(i), named, 1);
            }
            let lengthAt = named + (lengths[nameOf(i)] ?? 0) + GAP;
            if (!explained.has(exercise)) {
                explained.add(exercise);
                if (lengthAt + lengths[`${exercise}-how`] <= end - (isOpening ? TICKS : COUNTDOWN) + 1e-6) {
                    say(`${exercise}-how`, lengthAt, 1);
                    lengthAt += lengths[`${exercise}-how`] + GAP;
                }
            }
            // How long it is was said before the first time, and right after "the same exercise" it sounds as if it begins now.
            if (!isRepeat && (!isOpening || lengthAt + lengths[lengthOf(parts[i + 1])] <= end - TICKS + 1e-6)) {
                say(lengthOf(parts[i + 1]), lengthAt, 1);
            }
            if (seconds >= COUNTDOWN + 4) {
                say('starting', end - COUNTDOWN, 1.5);
            }
            for (const before of [3, 2, 1]) {
                beeps.push({ name: 'tick', at: end - before });
            }
        }
        start = end;
    });
    beeps.push(...lengths[BELLS.rest] === undefined ? [{ name: 'side', at: start }, { name: 'work', at: start + 0.3 }] : [{ name: 'rest', at: start }]);
    say('end', start + 0.5 + doneAt(lengths), 1);

    const voice = [];
    for (const wish of wishes.sort((a, b) => a.importance - b.importance || a.at - b.at)) {
        if (voice.every(v => wish.at >= v.end + 0.3 || wish.end + 0.3 <= v.at)) {
            voice.push(wish);
        }
    }
    return { beeps, voice: voice.sort((a, b) => a.at - b.at), seconds: start + TAIL };
}

/**
 * The songs one after the other, and then from the first again: the end of each melts into the beginning of the next.
 * One song alone repeats itself, and a melt of whole beats keeps its rhythm.
 * @param {{samples: Float32Array, melt: number}[]} songs
 */
export function playlist(songs) {
    const all = songs.map(({ samples, melt }) => {
        const fade = Math.min(melt, Math.floor(samples.length / 4));
        return { samples, fade, length: samples.length - fade };
    });
    let start = 0;
    let n = 0;
    const find = i => {
        if (i < start) {
            start = n = 0;
        }
        while (i >= start + all[n % all.length].length) {
            start += all[n++ % all.length].length;
        }
    };
    /** Which song begins when, in samples, until this one. */
    const beginnings = until => {
        const found = [];
        for (let i = 0, k = 0; i < until; i += all[k++ % all.length].length) {
            found.push({ which: k % all.length, at: i });
        }
        return found;
    };
    const play = i => {
        find(i);
        const at = i - start;
        const now = all[n % all.length].samples[at];
        const before = all[(n + all.length - 1) % all.length];
        return n > 0 && at < before.fade ? before.samples[before.length + at] * (1 - at / before.fade) + now * (at / before.fade) : now;
    };
    /** The same for many samples in a row, which is much quicker than one by one. */
    play.beginnings = beginnings;
    play.fill = (out, from) => {
        for (let i = 0; i < out.length;) {
            find(from + i);
            const { samples, length } = all[n % all.length];
            const before = all[(n + all.length - 1) % all.length];
            const melt = n > 0 ? before.fade : 0;
            const shift = from - start;
            const end = Math.min(out.length, length - shift);
            for (; i < end && i + shift < melt; i++) {
                const at = i + shift;
                out[i] = before.samples[before.length + at] * (1 - at / melt) + samples[at] * (at / melt);
            }
            for (; i < end; i++) {
                out[i] = samples[i + shift];
            }
        }
    };
    /** Which of the songs is heard at this sample. */
    play.which = i => {
        find(i);
        return n % all.length;
    };
    return play;
}

/** One music until this sample, and from there another one from its beginning: when the person asks for the next song. */
export function changeAt(sample, before, after) {
    const play = i => {
        const into = (i - sample) / (RATE / 2);
        return into < 0 ? before(i) : into < 1 ? before(i) * (1 - into) + after(i - sample) * into : after(i - sample);
    };
    play.fill = (out, from) => {
        const within = i => Math.max(0, Math.min(out.length, i - from));
        const [change, done] = [within(sample), within(sample + RATE / 2)];
        change > 0 && before.fill(out.subarray(0, change), from);
        for (let i = change; i < done; i++) {
            out[i] = play(from + i);
        }
        done < out.length && after.fill(out.subarray(done), from + done - sample);
    };
    return play;
}

/** Gives the samples of any stretch of the track, so a long one is made in small pieces. The music is a playlist, or a change from one to another. */
export function mixer({ beeps, voice, seconds, music: loud = MUSIC }, sounds, musicAt) {
    const total = Math.round(seconds * RATE);
    return {
        total,
        mix(from, count) {
            const n = Math.min(count, total - from);
            const out = new Float32Array(n);
            const near = voice.filter(v => v.end + RAMP > from / RATE && v.at - RAMP < (from + n) / RATE);
            const music = new Float64Array(n);
            musicAt.fill(music, from);
            const under = new Float64Array(n).fill(1); // how loud the music stays beside the nearest voice
            for (const v of near) {
                const { ramp = RAMP, under: least = UNDER_VOICE } = v;
                const last = Math.min(n, Math.ceil((v.end + ramp) * RATE) - from + 1);
                for (let i = Math.max(0, Math.floor((v.at - ramp) * RATE) - from); i < last; i++) {
                    const t = (from + i) / RATE;
                    under[i] = Math.min(under[i], least + (1 - least) * Math.max(0, v.at - t, t - v.end) / ramp);
                }
            }
            for (let i = 0; i < n; i++) {
                const t = (from + i) / RATE;
                out[i] = music[i] * loud * under[i] * Math.min(1, t, (seconds - t) / 3);
            }
            const add = (at, length, sample) => {
                const first = Math.round(at * RATE) - from;
                for (let i = Math.max(0, first); i < Math.min(n, first + length); i++) {
                    out[i] += sample(i - first);
                }
            };
            for (const { name, at } of near) {
                add(at, sounds[name].length, i => sounds[name][i]);
            }
            for (const { name, at } of beeps) {
                const bell = sounds[BELLS[name]];
                if (bell) {
                    add(at, bell.length, i => BELL * bell[i]);
                    continue;
                }
                const [hz, long] = BEEPS[name];
                add(at, Math.round(long * RATE), i => 0.35 * Math.sin(2 * Math.PI * hz * i / RATE) * Math.min(1, i / 400) * Math.exp(-3 * i / (long * RATE)));
            }
            const whole = new Int16Array(n);
            for (let i = 0; i < n; i++) {
                const size = Math.abs(out[i]);
                whole[i] = Math.round((size <= 0.9 ? out[i] : Math.sign(out[i]) * (0.9 + 0.1 * Math.tanh((size - 0.9) / 0.1))) * 32_767); // round at the top, instead of cut
            }
            return whole;
        },
    };
}

/** The beginning of a WAV file with so many samples: one channel, 16 bits. */
export function wavHeader(samples) {
    const view = new DataView(new ArrayBuffer(44));
    const text = (at, s) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    text(0, 'RIFF');
    view.setUint32(4, 36 + samples * 2, true);
    text(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true);
    view.setUint32(28, RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    text(36, 'data');
    view.setUint32(40, samples * 2, true);
    return view.buffer;
}

/** The songs in another order each time, each once. As long as there is a choice, a genre doesn't come twice in a row, and a seldom one has at least two others before it. */
export function mixed(names, genreOf, isSeldom, random = Math.random) {
    const left = [...names];
    const all = [];
    const cost = name => (isSeldom(name) && all.slice(-2).some(isSeldom) ? 1 : 0) + (all.length > 0 && genreOf(all.at(-1)) === genreOf(name) ? 2 : 0);
    while (left.length > 0) {
        const least = Math.min(...left.map(cost));
        const fit = left.filter(name => cost(name) === least);
        all.push(...left.splice(left.indexOf(fit[Math.floor(random() * fit.length)]), 1));
    }
    return all;
}

/** The songs that the phone has come first, then the one that is on its way, so that nobody waits for a new one; new ones come in the background. */
export function keptFirst(names, isHere, isComing) {
    const rank = name => isHere(name) ? 0 : isComing(name) ? 1 : 2;
    return [...names].sort((a, b) => rank(a) - rank(b));
}
