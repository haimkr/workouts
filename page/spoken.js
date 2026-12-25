// Brings the recorded sounds and makes the one long sound of a workout from them.
import data from './data.js';
import list, { folder } from './sounds.js';
import { mixer, plan, RATE, wavHeader, withTimeToExplain } from './track.js';
import { language, say } from './ui.js';

/** The music there is, with its beats a minute. Each file is cut to whole bars, and four beats of its end melt into what comes next. */
const BEATS = { song: 150, 'song-2': 140, 'song-3': 128, 'song-4': 160, drive: 140 };
const SONGS = Object.keys(BEATS).filter(name => name !== 'drive');
/** What a person can choose. The first is all the songs in turn. */
export const MUSIC = ['mix', ...Object.keys(BEATS), 'none'];
const MAX_SECONDS = 60 * 60; // an hour is about 230 MB, and more is too much for a phone
const file = name => new URL(`../${folder}/${name}.mp3`, import.meta.url);

/** Whether the voice knows all the exercises of this workout, in the language of the page. */
export function canSpeak(workout, parts) {
    return workout.steps.every(s => list.includes(`${language}/${s.exercise}`)) && parts.reduce((sum, p) => sum + p.ms, 0) <= MAX_SECONDS * 1000;
}

async function bring(name) {
    const load = async () => {
        const response = await fetch(file(name), { signal: AbortSignal.timeout(45_000) }); // a connection that stopped would never answer
        if (!response.ok) {
            throw new Error(`${name}: ${response.status}`);
        }
        return await response.arrayBuffer();
    };
    const bytes = await load().catch(load); // a phone loses the connection for a moment
    const decoded = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes);
    return decoded.getChannelData(0);
}

/** Which recording opens this workout: with its own name if it is a ready one, or else only with its kind. */
function openingOf({ name, kind }) {
    const ready = data.ready.find(r => say(r.name) === name);
    const own = ready && `open-${ready.name.en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    return list.includes(`${language}/${own}`) ? own : `open-${kind}`;
}

/** The songs of this choice, as many as so long a workout needs. A mix begins with another song each time. */
async function songsFor(choice, seconds, first = Math.floor(Math.random() * SONGS.length)) {
    if (choice === 'none') {
        return [{ samples: new Float32Array(RATE), melt: 0 }];
    }
    const names = choice === 'mix' ? SONGS.map((_, i) => SONGS[(first + i) % SONGS.length]) : [choice];
    const songs = [];
    for (let name = names.shift(); name && seconds > 0; name = names.shift()) {
        const samples = await bring(name);
        const melt = Math.round(4 * 60 / BEATS[name] * RATE);
        songs.push({ samples, melt });
        seconds -= (samples.length - melt) / RATE;
    }
    return songs;
}

/** The sound, and the parts of the workout as they are in it: a rest with an explanation is longer.
 * @param musicName one of MUSIC.
 * @returns {Promise<{sound: Blob, parts: object[]}>} */
export async function makeTrack(workout, parts, musicName) {
    const opening = openingOf(workout);
    const wanted = new Set([opening, 'in-30', 'in-40', 'in-50', 'side', 'end', 'ten', 'half', 'starting', 'go', 'again', 'done', ...workout.steps.flatMap(s => [`${s.exercise}`, `${s.exercise}-how`, `${s.exercise}-tip`, `for-${s.amount}`, `each-${Math.floor(s.amount / 2)}`])]);
    const names = [...wanted].filter(name => list.includes(`${language}/${name}`));
    const voices = await Promise.all(names.map(name => bring(`${language}/${name}`)));
    const sounds = Object.fromEntries(names.map((name, i) => [name === opening ? 'opening' : name, voices[i]]));
    const lengths = Object.fromEntries(Object.entries(sounds).map(([name, samples]) => [name, samples.length / RATE]));
    const longer = withTimeToExplain(parts, lengths);
    const heard = plan(longer, lengths);
    const { total, mix } = mixer(heard, sounds, await songsFor(musicName, heard.seconds));
    const pieces = [wavHeader(total)];
    for (let from = 0; from < total; from += 10 * RATE) {
        pieces.push(new Blob([mix(from, 10 * RATE)])); // the browser may keep a Blob outside the memory
        await new Promise(done => setTimeout(done)); // so the page doesn't freeze
    }
    return { sound: new Blob(pieces, { type: 'audio/wav' }), parts: longer };
}
