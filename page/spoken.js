// Brings the recorded sounds and makes the one long sound of a workout from them.
import data from './data.js';
import addresses from './sounds.js';
import { beatPlan, beatsOf, countAt, cutWords, isBeat, withTimeToOpen } from './beat.js';
import { BELLS, changeAt, keptFirst, mixed, mixer, plan, playlist, RATE, wavHeader, withTimeToExplain } from './track.js';
import { language, say } from './ui.js';
import { apart } from './warm.js';

const list = Object.keys(addresses);

/** The music there is, in the order in which it is heard: its name, its beats a minute and its genre. Each file is cut to whole bars, and four beats of its end melt into what comes next. */
const MUSIC = {
    'song-30': ['Talking Dogs', 150, 'trance'], 'song-29': ['Off the Leash', 155, 'trance'], 'song-28': ['Dog Race', 142, 'trance'],
    'song-24': ['Jackals at Dusk', 133, 'party'], 'song-25': ['I Don’t Feed Jackals', 150, 'power'], 'song-26': ['Wild Neighbors', 140, 'trance'], 'song-27': ['Push More', 150, 'trance'],
    'song-22': ['Wild Dog Park', 142, 'trance'], 'song-23': ['Not Even a Fire Ant', 140, 'trance'],
    'song-20': ['Lion Behind Me', 142, 'trance'], 'song-21': ['Run the Red Light', 140, 'trance'],
    'song-14': ['Paper Lanterns', 126, 'club'], 'song-16': ['Lions and Dogs', 150, 'party'], 'song-15': ['Second Wind', 145, 'power'],
    'song-17': ['Northern Line', 138, 'trance'], 'song-19': ['Mirror Ball', 150, 'club'], 'song-18': ['Safari Lap', 132, 'party'],
    song: ['Electric Light', 150, 'club'], 'song-7': ['Night Current', 140, 'trance'], 'song-5': ['Glass Hearts', 150, 'club'], 'song-10': ['Power Push', 150, 'power'],
    'song-8': ['Open Road', 155, 'trance'], 'song-9': ['Steady Centre', 124, 'steady'], 'song-13': ['Rise Again Louder', 134, 'power'], 'song-6': ['Underground', 128, 'club'],
    'song-2': ['Weekend In', 140, 'party'], 'song-11': ['Run and Climb', 150, 'power'], 'song-3': ['Summer Stay', 128, 'party'], 'song-12': ['Iron Hours', 128, 'power'],
    'song-4': ['Lost Here', 160, 'party'], drive: ['Drive', 140, 'steady'], calm: ['Long Exhale', 60, 'calm'], birthday: ['Happy Birthday', 140, 'party'],
};
/** One woman alone leads these, and she sounds alike in all of them, so they come less often. */
const ONE_SINGER = ['song', 'song-3', 'song-5', 'song-7', 'song-8', 'song-9', 'song-10', 'song-13'];
/** The genres, as they are shown. */
export const GENRES = ['calm', 'trance', 'club', 'power', 'steady', 'party'];
export const genreOf = name => MUSIC[name][2];
/** They don't push enough for a hard workout, so there they aren't offered. */
export const NOT_FOR_HARD = ['song-25'];
/** The slow one, only for a workout of stretching and rolling. */
export const CALM = 'calm';
/** The first song of a workout that was sent with a greeting, and only there. */
const BIRTHDAY = 'birthday';
/** What a person can choose from. */
export const SONGS = Object.keys(MUSIC).filter(name => name !== CALM && name !== BIRTHDAY);
/** These in another order each time, those that the phone has first. */
export const shuffled = async names => {
    const here = new Set();
    try {
        await Promise.all(names.map(async name => await caches.match(file(name)) && here.add(name)));
    } catch { /* no caches here */ }
    return keptFirst(mixed(names, genreOf, name => ONE_SINGER.includes(name)), name => here.has(name), () => false);
};
/** Whether there is a recording with this name. */
export const isRecorded = name => list.includes(name);
export const titleOf = name => MUSIC[name][0];
const MAX_SECONDS = 60 * 60; // an hour is about 230 MB, and more is too much for a phone
const PIECE = 10 * RATE;
const LONGEST_SONG = 180; // seconds: so many songs are surely needed, and they are brought together
const SONG_SIZE = 50; // in words, for the progress
const BRINGING = .7; // of the progress, and the rest is for joining the voice and the music
const file = name => new URL(`../sounds/${name}.${addresses[name]}.mp3`, import.meta.url);

/** Whether the voice knows all the exercises of this workout, in the language of the page. */
export function canSpeak(workout, parts) {
    return workout.steps.every(s => list.includes(`${language}/${s.exercise}`)) && parts.reduce((sum, p) => sum + p.ms, 0) <= MAX_SECONDS * 1000;
}

/**
 * The file of a sound, as it is. A connection that stopped would never answer, so it is left when nothing came for a while;
 * a slow one, from which something still comes, goes on.
 * @param {boolean} isQuick when there is another one to use instead: it waits less and doesn't try again.
 * @param {function(number): void} came is told which part of the file is here, from 0 to 1.
 */
export async function bringFile(name, isQuick = false, came = () => { }) {
    const load = async () => {
        const stop = new AbortController();
        let timer;
        const wait = () => {
            clearTimeout(timer);
            timer = setTimeout(() => stop.abort(new Error(`${name}: nothing came`)), isQuick ? 8_000 : 15_000);
        };
        try {
            wait();
            const response = await fetch(file(name), { signal: stop.signal });
            if (!response.ok) {
                throw new Error(`${name}: ${response.status}`);
            }
            const length = Number(response.headers.get('Content-Length'));
            const chunks = [];
            let size = 0;
            for (const reader = response.body.getReader(); ;) {
                wait();
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }
                chunks.push(value);
                size += value.length;
                came(length > 0 ? Math.min(1, size / length) : 0);
            }
            came(1);
            return await new Blob(chunks).arrayBuffer();
        } finally {
            clearTimeout(timer);
        }
    };
    return isQuick ? await load() : await load().catch(load); // a phone loses the connection for a moment
}

/** Those of the songs that the phone keeps already (root/sw.js). */
async function keptSongs(names) {
    try {
        const found = await Promise.all(names.map(name => caches.match(file(name), { ignoreVary: true })));
        return new Set(names.filter((_, i) => found[i]));
    } catch {
        return new Set(); // a browser without it, or one that keeps nothing
    }
}

const stocking = new Map(); // the song that comes in the background: its promise, and who else follows it

/**
 * Brings songs in the background, one at a time, until the phone keeps so many of these. Not on a connection that is paid by its size,
 * as far as the browser tells, and not when nothing would keep them.
 * @param {number} more how many to have, or with isMore, how many more than now.
 */
export async function stockSongs(chosen, more, isMore = false) {
    const { saveData, type } = navigator.connection ?? {};
    if (stocking.size > 0 || saveData || type === 'cellular' || !navigator.serviceWorker?.controller) {
        return;
    }
    stocking.set('', null); // from here on only one does it
    try {
        const here = await keptSongs(chosen);
        const fresh = mixed(chosen.filter(name => !here.has(name)), genreOf, name => ONE_SINGER.includes(name));
        for (const name of fresh.slice(0, Math.max(0, isMore ? more : more - here.size))) {
            const followers = new Set();
            const promise = bringFile(name, false, part => followers.forEach(came => came(part)));
            stocking.set(name, { promise, followers });
            await promise;
            stocking.delete(name);
        }
    } catch (error) {
        console.warn(error); // the next workout tries again
    } finally {
        stocking.clear();
    }
}

async function bring(name, isQuick, came) {
    const already = stocking.get(name);
    if (already) {
        came && already.followers.add(came);
        await already.promise.catch(() => { }); // and now it is in the phone
    }
    const bytes = await bringFile(name, isQuick, came);
    const decoded = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes);
    return decoded.getChannelData(0);
}

/** Which recording opens this workout: with its own name if it is a ready one, or else only with its kind. */
function openingOf({ name, kind }) {
    const ready = data.ready.find(r => say(r.name) === name);
    const own = ready && `open-${ready.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return list.includes(`${language}/${own}`) ? own : `open-${kind}`;
}

/**
 * These songs one after the other, as many as so long a workout needs, and which of them is heard at each sample.
 * A song that doesn't come is left out, and after it those that are already here are preferred.
 * @param {Map} kept the songs that were already brought.
 * @param {string?} current the song that is heard now, which must not be the first one.
 * @param {Map} coming songs that are already on their way.
 * @param {function} follow gives what is told how much of a song came.
 */
async function musicOf(names, seconds, kept, current = null, coming = new Map(), follow = () => undefined) {
    if (names.length === 0) {
        return { play: playlist([{ samples: new Float32Array(RATE), melt: 0 }]), nameAt: () => null, begins: () => [{ name: null, at: 0 }] };
    }
    const songs = [];
    const heard = [];
    const waiting = new Set(names);
    let failures = 0;
    while (waiting.size > 0 && (songs.length === 0 || seconds > 0)) {
        const possible = [...waiting].filter(name => songs.length > 0 || name !== current);
        const name = (failures > 0 && possible.find(name => kept.has(name))) || possible[0];
        if (!name) {
            break;
        }
        waiting.delete(name);
        try {
            kept.has(name) || kept.set(name, await (coming.get(name) ?? bring(name, current !== null || failures > 0, follow(name))));
        } catch (error) {
            console.warn(error);
            if (++failures === 3) {
                waiting.forEach(other => kept.has(other) || waiting.delete(other)); // the connection is gone
            }
            continue;
        }
        heard.push(name);
        const samples = kept.get(name);
        const melt = Math.round(4 * 60 / MUSIC[name][1] * RATE);
        songs.push({ samples, melt });
        seconds -= (samples.length - melt) / RATE;
    }
    if (songs.length === 0) {
        throw new Error('No song came.');
    }
    const play = playlist(songs);
    return { play, nameAt: sample => heard[play.which(sample)], begins: until => play.beginnings(Math.ceil(until * RATE)).map(({ which, at }) => ({ name: heard[which], at: at / RATE })) };
}

const beginWith = (names, first) => names.map((_, i) => names[(first + i) % names.length]);

/** "Let's go!" as an announcer shouts it: how long the words are, and after them there is only an echo. */
const SHOUT = ['lets-go', 0.62];

/** The sound, and the parts of the workout as they are in it: a rest with an explanation is longer.
 * @param {string[]} chosen some of SONGS; each time in another order.
 * @param {boolean} hasBells whether bells are heard at the start and at the end of each exercise, instead of soft tones.
 * @param {function('bring'|'mix', number): void} progress what is done now, and how much of all of it is done, from 0 to 1.
 * @param {boolean} isGift it was sent with a greeting: it opens with other words, and with the song of birthdays.
 * @returns {Promise<{sound: Blob, parts: object[], songAt: function(number): string?, nextSong: function(number): Promise<{sound: Blob, use: function(): void}>}>} */
export async function makeTrack(workout, parts, chosen, hasBells, progress = () => { }, isGift = false) {
    const here = await keptSongs(chosen);
    const turns = keptFirst(mixed(chosen, genreOf, name => ONE_SINGER.includes(name)), name => here.has(name), name => stocking.has(name));
    isGift && turns.unshift(BIRTHDAY);
    const opening = isGift ? 'open-birthday' : openingOf(workout);
    const wanted = new Set([opening, 'side', 'end', 'ten', 'half', 'starting', 'go', 'again', 'done', 'done-set', 'done-exercise', 'keep-1', 'keep-2', 'keep-3',
        ...[...new Set([...workout.steps.map(s => s.rest), 25, 30, 35, 40, 45, 50])].flatMap(rest => [`done-set-${rest}`, `done-exercise-${rest}`]), ...workout.steps.flatMap(s => [`again-${s.rest}`, `${s.exercise}`, `${s.exercise}-how`, `${s.exercise}-tip`, `for-${s.amount}`, `each-${Math.floor(s.amount / 2)}`])]);
    isBeat(workout) && ['rest', ...workout.steps.map(s => `rest-${s.rest}`), 'round-1', 'round-2', 'round-last'].forEach(name => wanted.add(name));
    const names = [...wanted].filter(name => list.includes(`${language}/${name}`));
    const seconds = parts.reduce((sum, p) => sum + p.ms, 0) / 1000;
    const surely = Math.ceil(seconds / LONGEST_SONG);
    const came = new Map(); // how much of each file came; a song is as large as some fifty words
    const first = turns.slice(0, surely);
    const all = names.length + Math.min(turns.length, Math.max(surely, Math.ceil(seconds * 1.2 / 150))) * SONG_SIZE; // about as many as are needed in the end
    const follow = (name, size) => part => {
        came.set(name, size * part);
        progress('bring', BRINGING * Math.min(1, [...came.values()].reduce((sum, x) => sum + x, 0) / all));
    };
    const coming = new Map(first.map(name => [name, bring(name, false, follow(name, SONG_SIZE))]));
    coming.forEach(song => song.catch(() => { })); // musicOf() sees to it
    const voices = await Promise.all(names.map(name => bring(`${language}/${name}`, false, follow(`${language}/${name}`, 1))));
    const sounds = Object.fromEntries(names.map((name, i) => [name === opening ? 'opening' : name, voices[i]]));
    const lengths = Object.fromEntries(Object.entries(sounds).map(([name, samples]) => [name, samples.length / RATE]));
    const hasCount = isBeat(workout);
    if (hasBells) {
        for (const bell of Object.values(BELLS)) {
            sounds[bell] = await bring(bell);
            lengths[bell] = sounds[bell].length / RATE;
        }
        if (hasCount || language === 'en') {
            sounds.go = await bring(SHOUT[0]);
            lengths.go = SHOUT[1];
        }
    }
    const longer = hasCount ? withTimeToOpen(parts, lengths) : withTimeToExplain(parts, lengths);
    if (hasCount) {
        Object.assign(sounds, cutWords(await bring('beat', false)));
    }
    const length = longer.reduce((sum, p) => sum + p.ms, 0) / 1000 + 5;
    const { warm, workout: own } = apart(workout);
    /** What is said. In a routine the numbers are on the beat, so another song moves them. */
    const planned = begins => hasCount
        ? beatPlan(longer, lengths, beatsOf(begins, length), { before: warm.length, size: own.steps.length, rounds: own.rounds }, n => data.exercises[n].isHeld)
        : plan(longer, lengths);
    let beats = [];
    const kept = new Map();
    let music = await musicOf(turns, length, kept, null, coming, name => follow(name, SONG_SIZE));
    coming.clear();
    let pieces = [];
    /** Makes the pieces from this one to the end. Nothing changes until use(), when the new sound is really heard. */
    const make = async (play, first, begins) => {
        const { total, mix } = mixer(planned(begins), sounds, play);
        const made = [];
        for (let from = first * PIECE; from < total; from += PIECE) {
            made.push(new Blob([mix(from, PIECE)])); // the browser may keep a Blob outside the memory
            progress('mix', BRINGING + (1 - BRINGING) * Math.min(1, (from + PIECE) / total));
            if (!document.hidden) { // a locked phone makes every wait a long one
                await new Promise(done => setTimeout(done)); // so the page doesn't freeze
            }
        }
        const all = [...pieces.slice(0, first), ...made];
        return { sound: new Blob([wavHeader(total), ...all], { type: 'audio/wav' }), use: () => { pieces = all; } };
    };
    const { sound, use } = await make(music.play, 0, music.begins(length));
    use();
    beats = hasCount ? beatsOf(music.begins(length), length) : [];
    return {
        sound,
        /** In a routine: how many numbers were said until this second in the work that began at that one. */
        countAt: hasCount ? (from, seconds) => countAt(beats, from, seconds) : null,
        parts: longer,
        songAt: seconds => music.nameAt(Math.round(seconds * RATE)),
        /** The same sound with the next song from this moment on. What was heard before it stays as it was. */
        async nextSong(seconds) {
            const at = Math.round(seconds * RATE);
            const before = music;
            const current = before.nameAt(at);
            const names = beginWith(turns, turns.indexOf(current) + 1);
            const after = await musicOf(names, length - seconds, kept, current);
            const play = changeAt(at, before.play, after.play);
            const begins = [...before.begins(length).filter(song => song.at < seconds), ...after.begins(length - seconds).map(song => ({ ...song, at: song.at + at / RATE }))];
            const made = await make(play, Math.floor(at / PIECE), begins);
            return {
                sound: made.sound,
                use: () => {
                    made.use();
                    beats = hasCount ? beatsOf(begins, length) : [];
                    music = { play, nameAt: sample => sample < at ? before.nameAt(sample) : after.nameAt(sample - at), begins: () => begins };
                },
            };
        },
    };
}
