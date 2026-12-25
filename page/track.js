// A workout as one long sound: voice, beeps and music together. A locked phone goes on playing it like a song, where a clock would stop.
// All of it is arithmetic on samples, so it is tested in Node; app.js brings the sounds and plays the result.
export const RATE = 32_000;

const BEEPS = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
const TAIL = 5;           // for the last words, after the workout is over
const MUSIC = 0.5;        // the music under everything
const UNDER_VOICE = 0.28; // of that, while somebody speaks
const RAMP = 0.35;

/**
 * What is heard and when, in seconds. Little on purpose: the next exercise, the change of sides, and now and then
 * a word on how to do it or ten seconds before the end. What would fall on something more important is left out.
 * @param {object[]} parts from timeline()
 * @param {Record<string, number>} lengths of the recorded sounds, in seconds, by name: side, end, ten, starting, 14, 14-tip
 */
export function plan(parts, lengths) {
    const beeps = [];
    const wishes = [];
    const say = (name, at, importance) => {
        if (lengths[name] !== undefined) {
            wishes.push({ name, at, importance, end: at + lengths[name] });
        }
    };
    const tipped = new Set();
    let start = 0;
    let works = 0;
    let rests = 0;
    parts.forEach((part, i) => {
        const seconds = part.ms / 1000;
        const end = start + seconds;
        if (part.part === 'work') {
            works++;
            beeps.push({ name: 'work', at: start });
            if (parts[i - 1]?.part === 'work') {
                say(String(part.exercise), start + 0.5, 1); // no rest came before it
            }
            if (part.sideAt !== null) {
                beeps.push({ name: 'side', at: start + part.sideAt / 1000 });
                say('side', start + part.sideAt / 1000 + 0.3, 1);
            }
            if (works % 2 === 0 && seconds >= 30) {
                say('ten', end - 10, 2);
            }
            if (!tipped.has(part.exercise) && seconds >= 25) {
                tipped.add(part.exercise);
                say(`${part.exercise}-tip`, start + seconds * (part.sideAt === null ? 0.4 : 0.2), 3);
            }
        } else {
            if (part.part === 'rest') {
                rests++;
                beeps.push({ name: 'rest', at: start });
                if (rests % 2 === 1 && seconds >= 18) {
                    say('starting', end - 10, 2);
                }
            }
            say(String(part.exercise), start + 0.7, 1);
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

/** The music again and again: its last two seconds melt into its beginning. */
export function loop(music) {
    const fade = Math.min(2 * RATE, Math.floor(music.length / 4));
    const length = music.length - fade;
    return i => {
        const at = i % length;
        return i >= length && at < fade ? music[length + at] * (1 - at / fade) + music[at] * (at / fade) : music[at];
    };
}

/** Gives the samples of any stretch of the track, so a long one is made in small pieces. */
export function mixer({ beeps, voice, seconds }, sounds, music) {
    const musicAt = music ? loop(music) : () => 0;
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
