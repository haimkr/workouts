// Brings the recorded sounds and makes the one long sound of a workout from them.
import list from './sounds.js';
import { mixer, plan, RATE, wavHeader } from './track.js';
import { language } from './ui.js';

const MAX_SECONDS = 60 * 60; // an hour is about 230 MB, and more is too much for a phone
const file = name => new URL(`./sound/${name}.mp3`, import.meta.url);

/** Whether the voice knows all the exercises of this workout, in the language of the page. */
export function canSpeak(workout, parts) {
    return workout.steps.every(s => list.includes(`${language}/${s.exercise}`)) && parts.reduce((sum, p) => sum + p.ms, 0) <= MAX_SECONDS * 1000;
}

async function bring(name) {
    const response = await fetch(file(name));
    if (!response.ok) {
        throw new Error(`${name}: ${response.status}`);
    }
    const decoded = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await response.arrayBuffer());
    return decoded.getChannelData(0);
}

/** @returns {Promise<Blob>} */
export async function makeTrack(workout, parts) {
    const wanted = new Set(['side', 'end', 'ten', 'starting', ...workout.steps.flatMap(s => [`${s.exercise}`, `${s.exercise}-tip`])]);
    const names = [...wanted].filter(name => list.includes(`${language}/${name}`));
    const [music, ...voices] = await Promise.all([bring('core-power'), ...names.map(name => bring(`${language}/${name}`))]);
    const sounds = Object.fromEntries(names.map((name, i) => [name, voices[i]]));
    const { total, mix } = mixer(plan(parts, Object.fromEntries(names.map(name => [name, sounds[name].length / RATE]))), sounds, music);
    const pieces = [wavHeader(total)];
    for (let from = 0; from < total; from += 10 * RATE) {
        pieces.push(new Blob([mix(from, 10 * RATE)])); // the browser may keep a Blob outside the memory
        await new Promise(done => setTimeout(done)); // so the page doesn't freeze
    }
    return new Blob(pieces, { type: 'audio/wav' });
}
