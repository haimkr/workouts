// The count of a routine: a coach who counts out loud, on the beat of the song that is playing. Only times come out of here, so it is tested in Node.
// The numbers are in one recording (page/sound/beat.mp3), in English in both languages, and what is said in a rest is in the language of the page. Here is where each begins in it and how long it is, in seconds.
import { BELLS, doneAt, RATE } from './track.js';

const WORDS = {
    1: [0.1, 0.69], 2: [0.94, 0.63], 3: [1.72, 0.58], 4: [2.45, 0.475], 5: [3.075, 0.515], 6: [3.74, 0.57], 7: [4.46, 0.66], 8: [5.27, 0.331],
    '1b': [5.751, 0.48], '2b': [6.381, 0.44], '3b': [6.971, 0.4], '4b': [7.521, 0.4], '5b': [8.071, 0.395], '6b': [8.616, 0.49], '7b': [9.256, 0.47], '8b': [9.876, 0.345],
    d5: [10.371, 0.575], d4: [11.096, 0.505], d3: [11.751, 0.39], d2: [12.291, 0.485], d1: [12.926, 0.401],
    'eight-more': [17.684, 1.452], over: [19.897, 1.91],
};
export const isBeat = workout => workout.kind === 'b';
/**
 * The songs in which the drum is clearly on the beat: beats a minute, and where in a beat it falls. All were measured, and all keep one tempo to the end.
 * In the other songs the drum couldn't be told from what comes between the beats, so they aren't offered here.
 */
export const BEATS = {
    birthday: [140, 0],
    'song-5': [150, 0.4], 'song-24': [133, 0.4], 'song-26': [140, 0.24], 'song-15': [145, 0.2], 'song-16': [150, 0.18], 'song-17': [138, 0.04], 'song-27': [150, 0.36], 'song-28': [142, 0], 'song-29': [155, 0.03], 'song-30': [150, 0.04],
    'song-18': [132, 0.72], 'song-21': [140, 0.06], song: [150, 0.12], 'song-7': [140, 0.2], 'song-4': [160, 0.16], 'song-25': [150, 0], 'song-13': [134, 0.1],
    'song-3': [128, 0.06], 'song-6': [128, 0.03], 'song-14': [126, 0.08], 'song-9': [124, 0.22], drive: [140, 0],
};
const NO_SONG = [130, 0];
const EVERY = 2;      // beats for one number, a little less than a second
const LAST = 5;       // the last numbers go down: five, four, three, two, one
const EIGHT = 8;
const DOWN = ['d1', 'd2', 'd3', 'd4', 'd5', '6b', '7b', '8b'];
const EDGE = 0.12;    // seconds
const GAP = 0.25;
const MUSIC = 0.68;
const UNDER = 0.5;    // of the music, under a number: it goes on pushing
const QUICK = 0.12;
const BELL = 0.12;    // from the bell of the start to the shout
const TURNED = 0.4;   // the bell of the second side comes so much before the first number

const name = word => `beat-${word}`;

/** The words, cut out of the recording. */
export const cutWords = samples => Object.fromEntries(Object.entries(WORDS).map(([word, [at, long]]) => [name(word), samples.subarray(Math.round(at * RATE), Math.round((at + long) * RATE))]));

/**
 * When the beats fall, in seconds from the beginning of the music.
 * @param {{name: string?, at: number}[]} songs what is played, and when each of them begins
 */
export function beatsOf(songs, seconds) {
    return songs.flatMap(({ name: song, at }, i) => {
        const [bpm, phase] = BEATS[song] ?? NO_SONG;
        const beat = 60 / bpm;
        const end = Math.min(seconds, songs[i + 1]?.at ?? Infinity);
        return Array.from({ length: Math.max(0, Math.ceil((end - at) / beat - phase)) }, (_, n) => at + (n + phase) * beat);
    });
}

/** How many numbers were counted until now in the work that began then, with the part of the next one: 2.5 is half way from the third number to the fourth. */
export function countAt(beats, from, now) {
    const first = beats.findIndex(b => b >= from + EDGE);
    const last = beats.findLastIndex(b => b <= now);
    if (first < 0 || last < first) {
        return 0;
    }
    const long = (beats[last + 1] ?? Infinity) - beats[last];
    return (last - first + (now - beats[last]) / long) / EVERY;
}

const NUMBER = 60 / 140 * EVERY; // seconds from one number to the next in most of the songs
/**
 * Where a drawing is after so many numbers, in its own seconds. Each movement begins on a number and takes two of them, or one, or half of one, whichever is
 * nearest to how long it takes by itself: up on one and two, down on three and four.
 * @param {number[]} moves when each movement of the drawing begins, and at the end the length of all of them
 */
export function momentAt(moves, counted) {
    const size = moves.length - 1;
    const total = moves[size];
    const own = total / size / NUMBER;
    const numbers = own > Math.SQRT2 ? 2 : own > Math.SQRT1_2 ? 1 : 0.5;
    const done = Math.floor(counted / numbers);
    const at = done % size;
    return Math.floor(done / size) * total + moves[at] + (moves[at + 1] - moves[at]) * (counted / numbers - done);
}

/** The same parts, and at the very beginning time for all that is said there. No rest becomes longer: the exercises are explained on the screen. */
export function withTimeToOpen(parts, lengths) {
    const words = EDGE + (lengths.opening ?? 0) + GAP + (lengths[parts[0].exercise] ?? 0) + GAP + (lengths['round-1'] ?? 0) + GAP + (lengths.go ?? 0) + GAP;
    return parts.map((part, i) => i === 0 && part.part === 'ready' ? { ...part, ms: Math.max(part.ms, 1000 * Math.ceil(words)) } : part);
}

/**
 * The numbers of one stretch of work: up, in eights, and at the end down to one. After "eight more" exactly eight numbers come, from eight to one;
 * where there is no time for that, only the last five go down. A hold has only the last five.
 */
function count(from, until, beats, isHeld) {
    const first = beats.findIndex(b => b >= from + EDGE);
    if (first < 0) {
        return [];
    }
    const places = beats.slice(first).filter((b, i) => i % EVERY === 0 && b + WORDS.d1[1] + EDGE <= until);
    const last = places.length - EIGHT; // where the last eight begin
    const words = places.findLastIndex((at, i) => i < last && places[last] - at > WORDS['eight-more'][1] + 0.1); // where "eight more" is said
    const hasEight = !isHeld && words >= EIGHT;
    const down = hasEight ? EIGHT : Math.min(LAST, places.length);
    const said = places.slice(places.length - down).map((at, i) => [DOWN[down - i - 1], at]);
    if (isHeld) {
        return said;
    }
    if (hasEight) {
        said.unshift(['eight-more', places[words]]);
    }
    const up = places.slice(0, hasEight ? words : places.length - down);
    return [...up.map((at, i) => [`${i % EIGHT + 1}${Math.floor(i / EIGHT) % 2 === 0 ? '' : 'b'}`, at]), ...said];
}

/**
 * All that is heard in a routine and when, as plan() gives it for an ordinary workout.
 * @param {object[]} parts from withTimeToOpen()
 * @param {Record<string, number>} lengths of the other recordings: opening, side, rest, rest-10 and so on, round-1, round-2, round-last, go, ten, and the names of the exercises
 * @param {number[]} beats from beatsOf()
 * @param {{before: number, size: number, rounds: number}} shape how many exercises come before the first round, how many are in a round, and how many rounds
 * @param {(number: number) => boolean} isHeld
 */
export function beatPlan(parts, lengths, beats, { before, size, rounds }, isHeld) {
    const beeps = [];
    const voice = [];
    const hasBells = lengths[BELLS.work] !== undefined;
    const say = (what, at, long, more = {}) => {
        if (long !== undefined && voice.every(v => at >= v.end + 0.02 || at + long + 0.02 <= v.at)) {
            voice.push({ name: what, at, end: at + long, ...more });
        }
    };
    const shout = (word, at) => say(name(word), at, WORDS[word][1], { under: UNDER, ramp: QUICK });
    let start = 0;
    let nth = 0; // of the exercises
    for (const [i, part] of parts.entries()) {
        const end = start + part.ms / 1000;
        if (part.part === 'work') {
            nth++;
            if (!hasBells || i === 0 || parts[i - 1].part === 'work') { // else the bell and the shout came before the first number
                beeps.push({ name: 'work', at: start });
            }
            const second = part.sideAt === null ? null : start + (part.sideAt + part.turn) / 1000;
            for (const [from, until] of second === null ? [[start, end]] : [[start, start + part.sideAt / 1000], [second, end]]) {
                count(from, until, beats, isHeld(part.exercise) || nth <= before).forEach(([word, at]) => shout(word, at));
            }
            if (isHeld(part.exercise)) { // a hold goes by the time and not by the count
                say('ten', end - 10, part.ms >= 18_000 && second === null ? lengths.ten : undefined);
            }
            if (second !== null) {
                beeps.push({ name: 'side', at: start + part.sideAt / 1000 }, { name: 'work', at: second - (hasBells ? TURNED : 0) });
                say('side', start + part.sideAt / 1000 + 0.3, lengths.side);
            }
        } else {
            const isOpening = part.part === 'ready';
            if (!isOpening) {
                beeps.push({ name: 'rest', at: start });
            }
            const place = nth - before;
            const round = place >= 0 && place % size === 0 ? place / size + 1 : null;
            const word = round === null ? null : round === 1 ? 'round-1' : round === rounds ? 'round-last' : round === 2 ? 'round-2' : null;
            const goes = end - EDGE - (lengths.go ?? 0);
            const bell = hasBells ? goes - BELL : goes;
            hasBells && beeps.push({ name: 'work', at: bell });
            word || [3, 2, 1].forEach(n => beeps.push({ name: 'tick', at: (hasBells ? bell : end) - n }));
            const talks = word ? bell - EDGE - (lengths[word] ?? 0) : bell; // until here there is time for the rest and the next exercise
            say('go', goes, lengths.go);
            word && say(word, talks, lengths[word]);
            let at = start + EDGE;
            if (isOpening) {
                say('opening', at, lengths.opening);
                at += (lengths.opening ?? 0) + GAP;
            } else {
                at += hasBells ? doneAt(lengths) - EDGE : 0.2;
                const timed = `rest-${part.ms / 1000}`; // where the rest is short, only that it is a rest
                const rest = at + lengths[timed] + GAP + (lengths[part.exercise] ?? 0) + EDGE <= talks ? timed : 'rest';
                say(rest, at, lengths[rest]);
                at += (lengths[rest] ?? 0) + GAP;
            }
            say(String(part.exercise), at, lengths[part.exercise]);
        }
        start = end;
    }
    beeps.push({ name: hasBells ? 'rest' : 'side', at: start });
    shout('over', start + (hasBells ? doneAt(lengths) : 0.4));
    return { beeps, voice: voice.sort((a, b) => a.at - b.at), seconds: start + 5, music: MUSIC };
}
