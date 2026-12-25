// Makes the music for the workouts from nothing but arithmetic: no samples and no melodies of others, so there is no license to check.
// Every tune is a loop: what still sounds at its end is added to its beginning, so it can repeat without a gap.
//   node make.mjs <folder>     writes one WAV for each tune
import { mkdirSync, writeFileSync } from 'node:fs';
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

const folder = process.argv[2];
const only = process.argv[3];
mkdirSync(folder, { recursive: true });
for (const [name, make] of Object.entries({ steady, calm, drive, gym })) {
    if (only && only !== name) continue;
    writeFileSync(join(folder, `${name}.wav`), make().finish());
    console.log(name);
}
