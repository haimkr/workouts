// Brings the recorded sounds and makes the one long sound of a workout from them.
import list, { folder } from './sounds.js';
import { mixer, plan, RATE, wavHeader, withTimeToExplain } from './track.js';
import { language } from './ui.js';

/** The music there is, with its beats a minute. Each file is cut to whole bars, and four beats of its end melt into its beginning. */
export const MUSIC = { song: 150, 'song-2': 150, drive: 140 };
const MAX_SECONDS = 60 * 60; // an hour is about 230 MB, and more is too much for a phone
const file = name => new URL(`../${folder}/${name}.mp3`, import.meta.url);

/** Whether the voice knows all the exercises of this workout, in the language of the page. */
export function canSpeak(workout, parts) {
    return workout.steps.every(s => list.includes(`${language}/${s.exercise}`)) && parts.reduce((sum, p) => sum + p.ms, 0) <= MAX_SECONDS * 1000;
}

async function bring(name) {
    const response = await fetch(file(name)).catch(() => fetch(file(name))); // a phone loses the connection for a moment
    if (!response.ok) {
        throw new Error(`${name}: ${response.status}`);
    }
    const decoded = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await response.arrayBuffer());
    return decoded.getChannelData(0);
}

/** The sound, and the parts of the workout as they are in it: a rest with an explanation is longer.
 * @param musicName one of MUSIC, or anything else for none.
 * @returns {Promise<{sound: Blob, parts: object[]}>} */
export async function makeTrack(workout, parts, musicName) {
    const wanted = new Set(['side', 'end', 'ten', 'half', 'starting', 'go', 'again', 'done', ...workout.steps.flatMap(s => [`${s.exercise}`, `${s.exercise}-how`, `${s.exercise}-tip`, `for-${s.amount}`, `each-${Math.floor(s.amount / 2)}`])]);
    const beats = MUSIC[musicName];
    const names = [...wanted].filter(name => list.includes(`${language}/${name}`));
    const [music, ...voices] = await Promise.all([beats ? bring(musicName) : new Float32Array(RATE), ...names.map(name => bring(`${language}/${name}`))]);
    const sounds = Object.fromEntries(names.map((name, i) => [name, voices[i]]));
    const lengths = Object.fromEntries(names.map(name => [name, sounds[name].length / RATE]));
    const longer = withTimeToExplain(parts, lengths);
    const { total, mix } = mixer(plan(longer, lengths), sounds, music, beats ? Math.round(4 * 60 / beats * RATE) : 0);
    const pieces = [wavHeader(total)];
    for (let from = 0; from < total; from += 10 * RATE) {
        pieces.push(new Blob([mix(from, 10 * RATE)])); // the browser may keep a Blob outside the memory
        await new Promise(done => setTimeout(done)); // so the page doesn't freeze
    }
    return { sound: new Blob(pieces, { type: 'audio/wav' }), parts: longer };
}
