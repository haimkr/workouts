// A workout as one long sound: voice, beeps and music together. A locked phone goes on playing it like a song, where a clock would stop.
// All of it is arithmetic on samples, so it is tested in Node; app.js brings the sounds and plays the result.
export const RATE = 32_000;

const BEEPS = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
const TAIL = 5;           // for the last words, after the workout is over
const MUSIC = 0.5;        // the music under everything
const UNDER_VOICE = 0.28; // of that, while somebody speaks
const RAMP = 0.35;

const NAME_AT = 0.7; // after the beep
const GAP = 0.6;
const COUNTDOWN = 10;

/**
 * The same workout with time for the voice: before an exercise that comes for the first time, the rest is as long
 * as its explanation and ten more seconds to get ready. Every other rest stays as it was.
 * @param {object[]} parts from timeline()
 * @param {Record<string, number>} lengths of the recorded sounds, in seconds, by name: side, end, ten, half, starting, go, 14, 14-how, 14-tip
 */
export function withTimeToExplain(parts, lengths) {
    const known = new Set();
    return parts.flatMap((part, i) => {
        const isNew = !known.has(part.exercise) && lengths[`${part.exercise}-how`] !== undefined;
        known.add(part.exercise);
        if (!isNew) {
            return [part];
        }
        const needed = 1000 * Math.ceil(NAME_AT + (lengths[part.exercise] ?? 0) + GAP + lengths[`${part.exercise}-how`] + GAP + COUNTDOWN);
        return part.part === 'work'
            ? [{ ...part, part: i === 0 ? 'ready' : 'rest', ms: needed, sideAt: null }, part] // there was no rest here
            : [{ ...part, ms: Math.max(part.ms, needed) }];
    });
}

/**
 * What is heard and when, in seconds. Before an exercise: its name, the first time also how it is done, and "starting in
 * ten seconds". In it: "half a minute more", the change of sides, and a short reminder whenever the exercise comes back. What would fall on
 * something more important is left out.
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
    let works = 0;
    parts.forEach((part, i) => {
        const seconds = part.ms / 1000;
        const end = start + seconds;
        const { exercise } = part;
        if (part.part === 'work') {
            works++;
            beeps.push({ name: 'work', at: start });
            if (parts[i - 1]?.part === 'work') {
                say(nameOf(i), start + 0.5, 1); // no rest came before it
            } else {
                say('go', start + 0.3, 2);
            }
            if (part.sideAt !== null) {
                beeps.push({ name: 'side', at: start + part.sideAt / 1000 });
                say('side', start + part.sideAt / 1000 + 0.3, 1);
            }
            if (seconds >= 50) {
                say('half', end - 30, 2);
            }
            if (works % 2 === 0 && seconds >= 30) {
                say('ten', end - 10, 3);
            }
            if (parts.slice(0, i).some(p => p.part === 'work' && p.exercise === exercise)) {
                say(`${exercise}-tip`, start + 3, 2); // each time it comes back, instead of explaining again
            }
        } else {
            if (part.part === 'rest') {
                beeps.push({ name: 'rest', at: start });
            }
            say(nameOf(i), start + NAME_AT, 1);
            if (!explained.has(exercise)) {
                explained.add(exercise);
                const at = start + NAME_AT + (lengths[exercise] ?? 0) + GAP;
                if (at + lengths[`${exercise}-how`] <= end - COUNTDOWN) {
                    say(`${exercise}-how`, at, 1);
                }
            }
            if (seconds >= COUNTDOWN + 4) {
                say('starting', end - COUNTDOWN, 1);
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

/** The music again and again: its end melts into its beginning, for so many samples. A whole number of beats keeps the rhythm. */
export function loop(music, melt = 2 * RATE) {
    const fade = Math.min(melt, Math.floor(music.length / 4));
    const length = music.length - fade;
    return i => {
        const at = i % length;
        return i >= length && at < fade ? music[length + at] * (1 - at / fade) + music[at] * (at / fade) : music[at];
    };
}

/** Gives the samples of any stretch of the track, so a long one is made in small pieces. */
export function mixer({ beeps, voice, seconds }, sounds, music, melt) {
    const musicAt = loop(music, melt);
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
