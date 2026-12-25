// A workout as one long sound: voice, beeps and music together. A locked phone goes on playing it like a song, where a clock would stop.
// All of it is arithmetic on samples, so it is tested in Node; app.js brings the sounds and plays the result.
export const RATE = 32_000;

const BEEPS = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
const TAIL = 5;           // for the last words, after the workout is over
const MUSIC = 0.5;        // the music under everything
const UNDER_VOICE = 0.28; // of that, while somebody speaks
const RAMP = 0.35;

const NAME_AT = 0.7; // after the beep
const DONE_AT = 0.4;
const GAP = 0.6;
const COUNTDOWN = 10;
const OPENINGS = [30, 40, 50]; // "in 30 seconds": the shortest in which the first explanation fits

/** Which recording says how long this exercise is: "for 40 seconds", or "30 seconds on each side". */
const lengthOf = part => part.sideAt === null ? `for-${part.ms / 1000}` : `each-${Math.floor(part.sideAt / 1000)}`;

/**
 * What is said when the exercise before this part is over: in a rest "that's the set", or "that's this exercise" if it doesn't come back, and "now rest".
 * Only "done" where no rest comes, or where a short one has no time for more.
 * @param {string} next the recording that names what comes after it
 */
function doneOf(parts, i, part, next, lengths) {
    const over = parts.slice(0, i).findLast(p => p.part === 'work')?.exercise;
    const long = parts.slice(i).some(p => p.part === 'work' && p.exercise === over) ? 'done-set' : 'done-exercise';
    const fits = part.ms === undefined || DONE_AT + lengths[long] + GAP + (lengths[next] ?? 0) + 3 <= part.ms / 1000; // three seconds for the ticks
    return part.part === 'rest' && lengths[long] !== undefined && fits ? long : 'done';
}

/** When the name of what comes next is said. After an exercise, what doneOf() gives comes before it. */
function nameAt(parts, i, part, next, lengths) {
    const done = lengths[doneOf(parts, i, part, next, lengths)];
    return part.part !== 'ready' && done !== undefined ? DONE_AT + done + GAP : NAME_AT;
}

/**
 * The same workout with time for the voice: before an exercise that comes for the first time, the rest is as long
 * as its explanation and ten more seconds to get ready. Every other rest stays as it was. The very beginning also has time to say
 * which workout it is and when it starts: `opensBefore` is that number of seconds.
 * @param {object[]} parts from timeline()
 * @param {Record<string, number>} lengths of the recorded sounds, in seconds, by name: side, end, ten, half, starting, go, done, opening, in-30, for-40, each-30, 14, 14-how, 14-tip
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
        const before = i > 0 ? { part: 'rest' } : part; // as long as is needed, so without its length of now
        const said = (lengths[part.exercise] ?? 0) + GAP + lengths[`${part.exercise}-how`] + GAP
            + (lengths[lengthOf(work)] === undefined ? 0 : lengths[lengthOf(work)] + GAP) + COUNTDOWN;
        const opensBefore = i === 0 && lengths.opening !== undefined ? OPENINGS.find(n => lengths[`in-${n}`] + GAP + said <= n) : undefined;
        if (opensBefore) {
            return [{ ...part, ms: 1000 * (Math.ceil(NAME_AT + lengths.opening + GAP) + opensBefore), opensBefore }];
        }
        const needed = 1000 * Math.ceil(nameAt(parts, i, before, String(part.exercise), lengths) + said - 1e-6);
        return part.part === 'work'
            ? [{ ...part, part: i === 0 ? 'ready' : 'rest', ms: needed, sideAt: null }, part] // there was no rest here
            : [{ ...part, ms: Math.max(part.ms, needed) }];
    });
}

/**
 * What is heard and when, in seconds. First which workout it is, and when it starts. Before an exercise: its name, the first time also how it is done, how long it is, and "starting in
 * ten seconds". In it: "half a minute more", "ten seconds more", the change of sides, and a short reminder whenever the exercise comes back.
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
    parts.forEach((part, i) => {
        const seconds = part.ms / 1000;
        const end = start + seconds;
        const { exercise } = part;
        if (part.part === 'work') {
            beeps.push({ name: 'work', at: start });
            if (parts[i - 1]?.part === 'work') {
                const at = start + nameAt(parts, i, part, nameOf(i), lengths); // no rest came before it
                say('done', start + DONE_AT, 1);
                say(nameOf(i), at, 1);
                say(lengthOf(part), at + (lengths[nameOf(i)] ?? 0) + GAP, 2);
            } else {
                say('go', start + 0.3, 2);
            }
            if (part.sideAt !== null) {
                beeps.push({ name: 'side', at: start + part.sideAt / 1000 });
                say('side', start + part.sideAt / 1000 + 0.3, 1);
                if (part.sideAt >= 20_000) {
                    say('ten', start + part.sideAt / 1000 - 10, 3);
                }
            }
            if (seconds >= 50) {
                say('half', end - 30, 2);
            }
            if (seconds >= 20) {
                say('ten', end - 10, 1.5);
            }
            if (parts.slice(0, i).some(p => p.part === 'work' && p.exercise === exercise)) {
                say(`${exercise}-tip`, start + 3, 2); // each time it comes back, instead of explaining again
            }
        } else {
            if (part.part === 'rest') {
                beeps.push({ name: 'rest', at: start });
                say(doneOf(parts, i, part, nameOf(i), lengths), start + DONE_AT, 1);
            }
            let named = start + nameAt(parts, i, part, nameOf(i), lengths);
            if (part.opensBefore) {
                say('opening', named, 1);
                say(`in-${part.opensBefore}`, end - part.opensBefore, 1);
                named = end - part.opensBefore + lengths[`in-${part.opensBefore}`] + GAP;
            }
            say(nameOf(i), named, 1);
            let lengthAt = named + (lengths[nameOf(i)] ?? 0) + GAP;
            if (!explained.has(exercise)) {
                explained.add(exercise);
                if (lengthAt + lengths[`${exercise}-how`] <= end - COUNTDOWN) {
                    say(`${exercise}-how`, lengthAt, 1);
                    lengthAt += lengths[`${exercise}-how`] + GAP;
                }
            }
            say(lengthOf(parts[i + 1]), lengthAt, 1);
            if (seconds >= COUNTDOWN + 4) {
                say('starting', end - COUNTDOWN, 1.5);
            }
            for (const before of [3, 2, 1]) {
                beeps.push({ name: 'tick', at: end - before });
            }
        }
        start = end;
    });
    beeps.push({ name: 'side', at: start }, { name: 'work', at: start + 0.3 });
    say('end', start + 0.9, 1);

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
    const play = i => {
        find(i);
        const at = i - start;
        const now = all[n % all.length].samples[at];
        const before = all[(n + all.length - 1) % all.length];
        return n > 0 && at < before.fade ? before.samples[before.length + at] * (1 - at / before.fade) + now * (at / before.fade) : now;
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
    return play;
}

/** Gives the samples of any stretch of the track, so a long one is made in small pieces. The music is a playlist, or a change from one to another. */
export function mixer({ beeps, voice, seconds }, sounds, musicAt) {
    const total = Math.round(seconds * RATE);
    return {
        total,
        mix(from, count) {
            const n = Math.min(count, total - from);
            const out = new Float32Array(n);
            const near = voice.filter(v => v.end + RAMP > from / RATE && v.at - RAMP < (from + n) / RATE);
            for (let i = 0; i < n; i++) {
                const t = (from + i) / RATE;
                let away = RAMP;
                for (const v of near) {
                    away = Math.min(away, Math.max(0, v.at - t, t - v.end));
                }
                const level = UNDER_VOICE + (1 - UNDER_VOICE) * away / RAMP;
                out[i] = musicAt(from + i) * MUSIC * level * Math.min(1, t, (seconds - t) / 3);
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
                const [hz, long] = BEEPS[name];
                add(at, Math.round(long * RATE), i => 0.35 * Math.sin(2 * Math.PI * hz * i / RATE) * Math.min(1, i / 400) * Math.exp(-3 * i / (long * RATE)));
            }
            return Int16Array.from(out, x => Math.round(Math.max(-1, Math.min(1, x)) * 32_767));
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
