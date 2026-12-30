// Makes the music for the workouts from nothing but arithmetic: no samples and no melodies of others, so there is no license to check. (The melody of birthday is "Happy Birthday", which belongs to nobody; what is around it is ours.)
// Every tune is a loop: what still sounds at its end is added to its beginning, so it can repeat without a gap.
//   node make.mjs <folder> [tune] [words]     writes one WAV for each tune; words is a folder with the spoken words that birthday sings
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RATE = 44100;
const hz = note => 440 * 2 ** ((note - 69) / 12);

/** The same "random" numbers each time, so the same tune comes out. */
function randomFrom(seed) {
    return () => {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
    };
}

class Tune {
    constructor(bpm, bars, seed) {
        this.beat = 60 / bpm;
        this.length = Math.round(bars * 4 * this.beat * RATE);
        this.left = new Float64Array(this.length);
        this.right = new Float64Array(this.length);
        this.echo = new Float64Array(this.length);
        this.duck = new Float64Array(this.length).fill(1);
        this.random = randomFrom(seed);
    }

    /** Adds a sound: wave(seconds since it began) for the given seconds. */
    add(atBeat, seconds, volume, wave, { pan = 0, echo = 0, ducked = false } = {}) {
        const from = Math.round(atBeat * this.beat * RATE);
        const count = Math.round(seconds * RATE);
        for (let i = 0; i < count; i++) {
            const at = (from + i) % this.length;
            const s = volume * wave(i / RATE) * (ducked ? this.duck[at] : 1);
            this.left[at] += s * (1 - Math.max(0, pan));
            this.right[at] += s * (1 + Math.min(0, pan));
            this.echo[at] += s * echo;
        }
    }

    kick(at, volume = 0.9, isDucking = true) {
        this.add(at, 0.35, volume, t => Math.sin(2 * Math.PI * (48 * t + 9 * (1 - Math.exp(-t * 28)) / 2.2)) * Math.exp(-t * 9) + (t < 0.004 ? 0.3 * (1 - t / 0.004) : 0));
        if (isDucking) {
            const from = Math.round(at * this.beat * RATE);
            for (let i = 0; i < 0.3 * RATE; i++) {
                const place = (from + i) % this.length;
                this.duck[place] = Math.min(this.duck[place], 0.35 + 0.65 * (i / (0.3 * RATE)));
            }
        }
    }

    noise(at, seconds, volume, decay, tone, options) {
        let low = 0;
        this.add(at, seconds, volume, t => {
            const white = this.random() * 2 - 1;
            low += tone * (white - low);
            return (white - low) * Math.exp(-t * decay) * Math.min(1, t * 2000);
        }, options);
    }

    hat(at, volume = 0.12, isOpen = false) {
        this.noise(at, isOpen ? 0.22 : 0.06, volume, isOpen ? 16 : 70, 0.75, { pan: 0.25 });
    }

    clap(at, volume = 0.3) {
        for (const late of [0, 0.011, 0.023]) {
            this.noise(at + late / this.beat, 0.2, volume * 0.6, 24, 0.18, { echo: 0.12, pan: -0.1 });
        }
    }

    shaker(at, volume = 0.06) {
        this.noise(at, 0.09, volume, 38, 0.6, { pan: -0.35 });
    }

    /** A saw wave that isn't harsh: its high harmonics fade first. */
    saw(at, beats, note, volume, { bright = 8, fade = 5, detune = 0, ...options } = {}) {
        const f = hz(note + detune);
        const seconds = beats * this.beat;
        const parts = Math.min(bright, Math.floor(9000 / f));
        this.add(at, seconds + 0.06, volume, t => {
            let s = 0;
            for (let n = 1; n <= parts; n++) {
                s += Math.sin(2 * Math.PI * f * n * t) / n * Math.exp(-t * fade * (n - 1) * 0.35);
            }
            const end = t > seconds ? 1 - (t - seconds) / 0.06 : 1;
            return s * Math.min(1, t / 0.005) * end * Math.exp(-t * fade * 0.4);
        }, options);
    }

    bass(at, beats, note, volume = 0.34) {
        this.saw(at, beats, note, volume, { bright: 6, fade: 5, ducked: true });
        const f = hz(note);
        const seconds = beats * this.beat;
        this.add(at, seconds, volume * 0.6, t => Math.sin(2 * Math.PI * f * t) * Math.min(1, t / 0.01, (seconds - t) / 0.02), { ducked: true });
    }

    /** Long soft chords. */
    pad(at, beats, notes, volume = 0.05) {
        const seconds = beats * this.beat;
        const swell = Math.min(0.7, seconds / 4);
        notes.forEach((note, i) => {
            for (const detune of [-0.06, 0.05]) {
                const f = hz(note + detune);
                const turn = this.random() * 6.28;
                this.add(at, seconds + swell, volume, t => {
                    const a = 2 * Math.PI * f * t + turn;
                    return (Math.sin(a) + 0.35 * Math.sin(2 * a) + 0.12 * Math.sin(3 * a)) * Math.min(1, t / swell, (seconds + swell - t) / swell);
                }, { pan: (i - 1.5) * 0.25 * Math.sign(detune), echo: 0.25, ducked: true });
            }
        });
    }

    /** A bell, like an electric piano. */
    bell(at, note, volume = 0.13, options = {}) {
        const f = hz(note);
        this.add(at, 1.4, volume, t => Math.sin(2 * Math.PI * f * t + 1.4 * Math.exp(-t * 5) * Math.sin(4 * Math.PI * f * t)) * Math.exp(-t * 3.2) * Math.min(1, t / 0.003), { echo: 0.35, ducked: true, ...options });
    }

    /** Sings a spoken word on these notes, as a robot does: what the mouth does comes from the word, and the pitch from the notes. Each note is [beat, note, beats]. */
    sing(at, notes, word, volume) {
        const seconds = (notes.at(-1)[0] + notes.at(-1)[2] - notes[0][0]) * this.beat * 0.96, count = Math.round(seconds * RATE), begin = notes[0][0];
        const tones = new Float64Array(count), air = new Float64Array(count);
        for (const [b, note, beats] of notes) {
            const from = Math.round((b - begin) * this.beat * RATE), size = Math.min(count - from, Math.round(beats * this.beat * RATE));
            for (const [detune, loud] of [[-0.07, 1], [0.07, 1], [-12, 0.7]]) {
                const f = hz(note + detune);
                for (let h = 1; h * f < 8500; h++) {
                    const turn = this.random() * 6.28;
                    for (let i = 0; i < size; i++) {
                        tones[from + i] += loud * Math.sin(2 * Math.PI * f * h * i / RATE + turn) * Math.min(1, i / 300, (size - i) / 300);
                    }
                }
            }
        }
        for (let i = 0; i < count; i++) air[i] = (this.random() * 2 - 1) * 9;
        const out = new Float64Array(count);
        for (const { f, q, heights } of word) {
            const [a, b] = [band(band(tones, f, q, RATE), f, q, RATE), f > 3000 ? band(band(air, f, q, RATE), f, q, RATE) : null];
            for (let i = 0; i < count; i++) {
                const place = i / count * (heights.length - 1), j = Math.floor(place), height = heights[j] + (place - j) * ((heights[j + 1] ?? 0) - heights[j]);
                out[i] += (a[i] + (b ? b[i] : 0)) * height;
            }
        }
        const top = out.reduce((most, s) => Math.max(most, Math.abs(s)), 0);
        this.add(at + begin, seconds, volume / top, x => (out[Math.round(x * RATE)] ?? 0) * Math.min(1, (seconds - x) / 0.03), { echo: 0.18 });
    }

    finish() {
        // An echo on three eighths, left and right in turn. Twice round the loop, so the end reaches the beginning.
        const gap = Math.round(0.75 * this.beat * RATE);
        for (let turn = 1, volume = 0.5; turn <= 5; turn++, volume *= 0.5) {
            const side = turn % 2 ? this.left : this.right;
            const other = turn % 2 ? this.right : this.left;
            for (let i = 0; i < this.length; i++) {
                const s = this.echo[(i - gap * turn % this.length + this.length) % this.length] * volume;
                side[i] += s;
                other[i] += s * 0.3;
            }
        }
        const press = x => Math.tanh(x * 1.15);
        let top = 0;
        for (const side of [this.left, this.right]) {
            for (let i = 0; i < side.length; i++) {
                side[i] = press(side[i]);
                top = Math.max(top, Math.abs(side[i]));
            }
        }
        const wav = Buffer.alloc(44 + this.length * 4);
        wav.write('RIFF', 0); wav.writeUInt32LE(36 + this.length * 4, 4); wav.write('WAVEfmt ', 8);
        wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22); wav.writeUInt32LE(RATE, 24);
        wav.writeUInt32LE(RATE * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(this.length * 4, 40);
        for (let i = 0; i < this.length; i++) {
            wav.writeInt16LE(Math.round(this.left[i] / top * 0.89 * 32767), 44 + i * 4);
            wav.writeInt16LE(Math.round(this.right[i] / top * 0.89 * 32767), 46 + i * 4);
        }
        return wav;
    }
}

/** One band of a sound, of so many samples a second. */
function band(sound, f, q, rate) {
    const w = 2 * Math.PI * f / rate, a = Math.sin(w) / (2 * q), out = new Float64Array(sound.length);
    let [x1, x2, y1, y2] = [0, 0, 0, 0];
    for (let i = 0; i < sound.length; i++) {
        const y = (a * (sound[i] - x2) + 2 * Math.cos(w) * y1 - (1 - a) * y2) / (1 + a);
        [x2, x1, y2, y1, out[i]] = [x1, sound[i], y1, y, y];
    }
    return out;
}

/** How loud each band of a spoken word is, every five milliseconds: a WAV of one channel, 24,000 samples a second. */
function wordOf(path) {
    const file = readFileSync(path), from = file.indexOf('data') + 8, all = Float64Array.from({ length: (file.length - from) >> 1 }, (_, i) => file.readInt16LE(from + 2 * i) / 32768);
    const isLoud = s => Math.abs(s) > 0.02, sound = all.slice(all.findIndex(isLoud), all.findLastIndex(isLoud) + 1), COUNT = 30, STEP = 120;
    return Array.from({ length: COUNT }, (_, i) => {
        const f = 130 * (7800 / 130) ** (i / (COUNT - 1)), q = 5.5, one = band(band(sound, f, q, 24000), f, q, 24000);
        return { f, q, heights: Array.from({ length: Math.ceil(one.length / STEP) }, (_, j) => Math.sqrt(one.slice(Math.max(0, j * STEP - 90), j * STEP + 210).reduce((sum, s) => sum + s * s, 0) / 300)) };
    });
}

const each = (count, step, action) => {
    for (let i = 0; i * step < count; i++) {
        action(i * step, i);
    }
};

/** For most workouts: an even beat, light and friendly. */
function steady() {
    const t = new Tune(120, 48, 7);
    const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 64, 67], [55, 59, 62, 69]];
    const tune = [[0, 76], [0.75, 72], [1.5, 74], [2.5, 71], [3, 72], [4, 69], [5.5, 72], [6, 74], [7, 67]];
    for (let bar = 0; bar < 48; bar++) {
        const at = bar * 4;
        const part = Math.floor(bar / 8); // 0 to 5
        const chord = chords[bar % 4];
        const isBreak = part === 3 && bar % 8 < 4;
        if (!isBreak) {
            each(4, 1, b => t.kick(at + b));
            each(4, 1, b => t.hat(at + b + 0.5, 0.13, part % 2 === 1));
        }
        if (part > 0 && !isBreak) {
            t.clap(at + 1); t.clap(at + 3);
            each(4, 0.25, (b, i) => t.shaker(at + b, i % 2 ? 0.05 : 0.03));
        }
        t.pad(at, 4, chord, 0.035);
        for (const b of [0.5, 1.5, 2.5, 3.25, 3.75]) {
            if (!isBreak) t.bass(at + b, 0.4, chord[0] - 24);
        }
        for (const b of part % 2 ? [0, 0.75, 1.5, 2.5, 3.25] : [0, 1.5, 3]) {
            chord.forEach((n, i) => t.saw(at + b, 0.3, n + 12, 0.045, { bright: 5, fade: 9, pan: (i - 1.5) * 0.3, echo: 0.3, ducked: true }));
        }
        if ((part === 2 || part === 3 || part === 5) && bar % 2 === 0) {
            for (const [b, n] of tune) t.bell(at + b, n, 0.1);
        }
        if (bar % 8 === 7) each(1, 0.25, b => t.clap(at + 3 + b, 0.12 + b * 0.2));
    }
    return t;
}

/** For holds, mobility and a warm-up: slow and soft, without a hard beat. */
function calm() {
    const t = new Tune(84, 32, 21);
    const chords = [[50, 57, 64, 66], [47, 57, 62, 66], [43, 59, 62, 66], [45, 57, 61, 64]];
    const scale = [66, 69, 71, 74, 76, 78];
    for (let bar = 0; bar < 32; bar++) {
        const at = bar * 4;
        const part = Math.floor(bar / 8);
        const chord = chords[Math.floor(bar / 2) % 4];
        if (bar % 2 === 0) t.pad(at, 8, chord, 0.075);
        t.kick(at, 0.5, false); t.kick(at + 2.5, 0.36, false);
        if (part > 0) {
            each(4, 0.5, (b, i) => t.shaker(at + b, i % 2 ? 0.075 : 0.035));
            t.noise(at + 1, 0.12, 0.09, 40, 0.3, { echo: 0.3 }); t.noise(at + 3, 0.12, 0.09, 40, 0.3, { echo: 0.3 });
        }
        t.bass(at, 1.8, chord[0] - 12, 0.17); t.bass(at + 2.5, 1.2, chord[0] - 12, 0.13);
        each(4, 0.5, (b, i) => t.bell(at + b, chord[[1, 2, 3, 2, 1, 3, 2, 3][i]] + 12, 0.045, { pan: i % 2 ? 0.4 : -0.4 }));
        if (part % 2 === 1 || part === 2) {
            for (const b of [0, 1.5, 3]) {
                if (t.random() < 0.72) t.bell(at + b, scale[Math.floor(t.random() * scale.length)], 0.1);
            }
        }
    }
    return t;
}

/** For strong work and jumping: fast, with a running bass. */
function drive() {
    const t = new Tune(140, 56, 99);
    const chords = [[52, 59, 64, 67], [48, 55, 64, 67], [50, 57, 62, 66], [47, 54, 62, 66]];
    for (let bar = 0; bar < 56; bar++) {
        const at = bar * 4;
        const part = Math.floor(bar / 8); // 0 to 6
        const chord = chords[Math.floor(bar / 2) % 4];
        const isBreak = part === 4 && bar % 8 < 4;
        each(4, 1, b => { if (!isBreak || b === 0) t.kick(at + b, 0.95); });
        if (!isBreak) {
            t.clap(at + 1, 0.36); t.clap(at + 3, 0.36);
            each(4, 0.5, (b, i) => t.hat(at + b, i % 2 ? 0.15 : 0.07, i % 2 === 1 && part > 1));
        }
        each(4, 0.5, (b, i) => t.bass(at + b, 0.42, chord[0] - 24 + (i % 4 === 3 ? 12 : 0), 0.3));
        t.pad(at, 4, chord, 0.03);
        if (part > 0) {
            const up = [0, 1, 2, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2];
            each(4, 0.25, (b, i) => t.saw(at + b, 0.2, chord[up[i]] + (part > 2 && i % 4 === 2 ? 24 : 12), 0.075, { bright: isBreak ? 3 : 7, fade: 10, pan: i % 2 ? 0.45 : -0.45, echo: 0.3, ducked: true }));
        }
        if (part === 2 || part === 3 || part === 5) {
            const lead = [[0, 3], [1.5, 2], [2, 3], [3, 1]];
            for (const [b, i] of lead) {
                for (const detune of [-0.07, 0.07]) t.saw(at + b, 0.9, chord[i] + 12, 0.07, { bright: 9, fade: 2, detune, pan: detune * 5, echo: 0.4, ducked: true });
            }
        }
        if (bar % 8 === 7) each(2, 0.25, b => t.clap(at + 2 + b, 0.1 + b * 0.12));
    }
    return t;
}

/** For the gym and for belly work: faster and harder than drive, and each part builds up to the next. */
function gym() {
    const t = new Tune(152, 64, 41);
    const chords = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]];
    const riff = [[0, 69], [0.75, 69], [1.5, 72], [2.25, 69], [3, 67], [3.5, 64], [4, 69], [4.75, 69], [5.5, 74], [6.25, 72], [7, 67], [7.5, 69]];
    for (let bar = 0; bar < 64; bar++) {
        const at = bar * 4;
        const part = Math.floor(bar / 8); // 0 to 7
        const inPart = bar % 8;
        const chord = chords[Math.floor(bar / 2) % 4];
        const isBuild = part === 1 || part === 4;             // the drums grow, then the full part comes
        const isFull = part === 2 || part === 3 || part >= 5;
        const isGap = isBuild && inPart === 7;                 // a breath before it
        if (!isGap) {
            each(4, 1, b => t.kick(at + b, 1));
            each(4, 0.5, b => t.bass(at + b, 0.4, chord[0] - 12 + (b % 2 === 1.5 ? 12 : 0), 0.3));
        }
        if (isFull || part === 0) {
            t.clap(at + 1, 0.42); t.clap(at + 3, 0.42);
            each(4, 1, b => t.hat(at + b + 0.5, 0.2, true));
            each(4, 0.25, (b, i) => t.shaker(at + b, i % 4 === 2 ? 0.02 : 0.055));
        }
        if (isBuild && !isGap) {
            const step = inPart < 4 ? 1 : inPart < 6 ? 0.5 : 0.25;
            each(4, step, b => t.clap(at + b, 0.1 + 0.035 * (inPart + b / 4)));
        }
        if (isGap) { t.clap(at + 3, 0.4); t.clap(at + 3.5, 0.45); }
        t.pad(at, 4, chord.slice(1), isBuild ? 0.05 : 0.03);
        if (isFull || isBuild) {
            const bright = isBuild ? 2 + Math.floor(inPart / 1.5) : 7;
            const up = [1, 2, 3, 2, 1, 3, 2, 3];
            each(4, 0.25, (b, i) => t.saw(at + b, 0.18, chord[up[i % 8]] + 12, 0.055, { bright, fade: 11, pan: i % 2 ? 0.5 : -0.5, echo: 0.25, ducked: true }));
        }
        if (isFull && bar % 2 === 0) {
            for (const [b, n] of riff) {
                for (const detune of [-0.09, 0, 0.09]) t.saw(at + b, 0.42, n + (part === 7 ? 12 : 0), 0.075, { bright: 9, fade: 4, detune, pan: detune * 6, echo: 0.22, ducked: true });
            }
        }
        if (isFull && inPart === 7) each(2, 0.25, b => t.clap(at + 2 + b, 0.12 + b * 0.14));
    }
    return t;
}

/** "Happy Birthday" to dance to, for a workout that was sent with a greeting: two bars that build up, and the melody five times. Its three beats became four. */
function birthday() {
    const t = new Tune(140, 42, 63);
    const C = [48, 55, 60, 64], F = [53, 57, 60, 65], G = [43, 55, 59, 62];
    const chords = [C, G, G, C, C, F, C, C]; // one for each bar, and in the seventh the second half is of the dominant
    const melody = [[-1, 67, 0.5], [-0.5, 67, 0.5], [0, 69, 1], [1, 67, 1], [2, 72, 2], [4, 71, 2.5], [7, 67, 0.5], [7.5, 67, 0.5], [8, 69, 1], [9, 67, 1], [10, 74, 2], [12, 72, 2.5],
        [15, 67, 0.5], [15.5, 67, 0.5], [16, 79, 1], [17, 76, 1], [18, 72, 2], [20, 71, 1], [21, 69, 1.8], [23, 77, 0.5], [23.5, 77, 0.5], [24, 76, 1], [25, 72, 1], [26, 74, 2], [28, 72, 2.5]];
    const words = process.argv[4] && Object.fromEntries(['happy', 'birth', 'day', 'to', 'you', 'dear', 'friend'].map(w => [w, wordOf(join(process.argv[4], w + '.wav'))]));
    /** Which notes of the melody each word has. */
    const line = (from, last) => [['happy', from, 2], ['birth', from + 2, 1], ['day', from + 3, 1], ...last.map(([w, i, count = 1]) => [w, from + i, count])];
    const lyrics = [...line(0, [['to', 4], ['you', 5]]), ...line(6, [['to', 4], ['you', 5]]), ...line(12, [['dear', 4], ['friend', 5, 2]]), ...line(19, [['to', 4], ['you', 5]])];
    each(8, 0.5, b => t.clap(b, 0.12 + b * 0.03));
    each(8, 1, b => t.kick(b, 0.9));
    for (const [b, note] of [[0, 72], [1, 76], [2, 79], [3, 84], [4, 79], [5, 83], [6, 86]]) t.bell(b, note, 0.12);
    for (let part = 0; part < 5; part++) {
        const start = 8 + part * 32, isBreak = part === 2, isFull = part === 1 || part >= 3;
        for (let bar = 0; bar < 8; bar++) {
            const at = start + bar * 4, isLast = bar === 7;
            for (const [from, chord] of bar === 6 ? [[0, C], [2, G]] : [[0, chords[bar]], [2, chords[bar]]]) {
                t.pad(at + from, 2, chord, 0.03);
                if (!isBreak) each(2, 0.5, b => t.bass(at + from + b, 0.4, chord[0] - (chord[0] > 50 ? 24 : 12) + (b % 1 ? 12 : 0), 0.3));
                const up = [1, 2, 3, 2, 3, 2, 1, 2];
                if (part > 0) each(2, 0.25, (b, i) => t.saw(at + from + b, 0.2, chord[up[i]] + 12, 0.045, { bright: 6, fade: 10, pan: i % 2 ? 0.45 : -0.45, echo: 0.25, ducked: true }));
            }
            if (!isBreak) {
                each(4, 1, b => t.kick(at + b, 0.95));
                each(4, 1, b => t.hat(at + b + 0.5, 0.15, isFull));
            }
            t.clap(at + 1, 0.34); t.clap(at + 3, 0.34);
            if (isFull) each(4, 0.25, (b, i) => t.shaker(at + b, i % 4 === 2 ? 0.02 : 0.05));
            if (isLast) each(2, 0.25, b => t.clap(at + 2 + b, 0.12 + b * 0.13));
        }
        words && lyrics.forEach(([w, i, count]) => t.sing(start, melody.slice(i, i + count).map(([b, note, long]) => [b, note, long]), words[w], isFull ? 0.62 : 0.55));
        const quiet = words ? 0.4 : 1; // the voice leads
        for (const [b, note, long] of melody) {
            if (isFull) {
                for (const detune of [-0.08, 0, 0.08]) t.saw(start + b, long * 0.92, note, 0.1 * quiet, { bright: 9, fade: 1.6, detune, pan: detune * 6, echo: 0.25 });
                t.bell(start + b, note + 12, 0.08 * quiet);
            } else {
                t.bell(start + b, note + 12, 0.26 * quiet, { ducked: false });
                t.bell(start + b, note, 0.2 * quiet, { ducked: false });
            }
        }
    }
    return t;
}

const folder = process.argv[2];
const only = process.argv[3];
mkdirSync(folder, { recursive: true });
for (const [name, make] of Object.entries({ steady, calm, drive, gym, birthday })) {
    if (only && only !== name) continue;
    writeFileSync(join(folder, `${name}.wav`), make().finish());
    console.log(name);
}
