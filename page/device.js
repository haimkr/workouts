// What the clock needs from the phone: sounds, and a screen that stays on.
const TONES = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
const BELLS = { work: 'bell-start', rest: 'bell-end', end: 'bell-end' };
const BELL = 0.6; // how loud
const bells = new Map(); // the sound of each, when it is here
let hasBells = false;
let audio = null;
let lock = null;
let wantsLock = false;

/** Call it inside a tap: a browser starts sound only then. */
export function wakeSound() {
    try {
        audio ??= new AudioContext();
        if (audio.state !== 'running') {
            audio.resume().catch(() => { });
        }
    } catch {
        audio = null; // no sound here: the screen says everything too
    }
}

/** From now on bells are heard at the start and at the end of an exercise, or only tones. Until a bell is here, and where it doesn't come, a tone is heard. */
export function useBells(isOn, bringFile) {
    hasBells = isOn;
    for (const name of isOn && audio ? new Set(Object.values(BELLS)) : []) {
        bells.has(name) || bringFile(name).then(bytes => audio.decodeAudioData(bytes)).then(sound => bells.set(name, sound)).catch(error => console.warn(error));
    }
}

export function play(cue) {
    const bell = hasBells && bells.get(BELLS[cue]);
    if (bell) {
        ring(bell);
    } else if (cue === 'end') {
        beep('side', 0);
        beep('work', 0.3);
    } else {
        beep(cue, 0);
    }
}

function ring(bell) {
    if (audio?.state !== 'running') {
        return;
    }
    const sound = audio.createBufferSource();
    const gain = audio.createGain();
    sound.buffer = bell;
    gain.gain.value = BELL;
    sound.connect(gain).connect(audio.destination);
    sound.start();
}

function beep(kind, delay) {
    if (audio?.state !== 'running') {
        return; // else it waits, and all the sounds come together later
    }
    const [hz, seconds] = TONES[kind];
    const at = audio.currentTime + delay;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    tone.connect(gain).connect(audio.destination);
    tone.start(at);
    tone.stop(at + seconds + 0.02);
}

/** Whether the phone agreed to leave the screen on and bright: it is asked in every workout, so nobody has to change a setting. */
export const isScreenKept = () => lock !== null && !lock.released;

export async function keepScreenOn(isOn) {
    wantsLock = isOn;
    if (!isOn) {
        lock?.release().catch(() => { });
        lock = null;
        return;
    }
    if (lock && !lock.released) {
        return;
    }
    try {
        const given = await navigator.wakeLock.request('screen');
        if (wantsLock && (!lock || lock.released)) {
            lock = given;
        } else {
            given.release().catch(() => { }); // paused or ended while the browser was asked
        }
    } catch {
        // Not offered here: the screen may turn off, as always.
    }
}

const MUSIC = 0.45, UNDER = 0.16; // how loud, alone and under a voice
let songs = null; // {player, gain, stop}
/** Songs one after the other, until stop(). Call it inside a tap. order is a promise of the names, and changed is told which one is heard. */
export function playSongs(order, bringFile, changed) {
    songs?.stop();
    if (!audio) {
        return null;
    }
    const player = new Audio(), gain = audio.createGain();
    let names = [], at = -1, url = null, isOver = false, wanted = true, missed = 0;
    gain.gain.value = MUSIC;
    audio.createMediaElementSource(player).connect(gain).connect(audio.destination);
    const go = async () => {
        const mine = ++at, name = names[mine % names.length];
        try {
            const bytes = await bringFile(name);
            if (isOver || mine !== at) {
                return;
            }
            url && URL.revokeObjectURL(url);
            player.src = url = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
            wanted && await player.play();
            missed = 0;
            changed(name);
        } catch (error) {
            console.warn(error);
            !isOver && mine === at && ++missed < Math.min(4, names.length) && go(); // a song that doesn't come is left out
        }
    };
    player.onended = go;
    player.play().catch(() => { }); // nothing yet, but the tap allows it to play later
    order.then(all => { names = all; !isOver && names.length > 0 && go(); });
    songs = {
        gain, next: () => names.length > 0 && go(),
        pause() { wanted = false; player.pause(); },
        resume() { wanted = true; player.src && player.play().catch(() => { }); },
        stop() { isOver = true; player.pause(); gain.disconnect(); url && URL.revokeObjectURL(url); songs = null; },
    };
    return songs;
}
/** The music goes down for so many seconds, and comes back. */
function under(from, until) {
    const level = songs?.gain.gain;
    if (level) {
        level.cancelScheduledValues(audio.currentTime);
        level.setTargetAtTime(UNDER, from, 0.05);
        level.setTargetAtTime(MUSIC, until, 0.25);
    }
}

let turn = 0; // what is said now; a newer one silences it
let talking = [];
export function hush() {
    turn++;
    talking.forEach(sound => { try { sound.stop(); } catch { /* it is over */ } });
    talking = [];
}
const said = new Map(); // the recordings that were asked for, decoded
const recording = (name, bringFile) => {
    said.has(name) || said.set(name, bringFile(name, true).then(bytes => audio.decodeAudioData(bytes)).catch(error => { said.delete(name); console.warn(error); return null; }));
    return said.get(name);
};
/** Brings recordings before they are needed. */
export const bring = (names, bringFile) => audio && names.forEach(name => recording(name, bringFile));

/** Says these one after the other: a name of a recording, or [name, from, seconds] for a part of one. What doesn't come is left out. */
export async function speak(words, bringFile) {
    if (audio?.state !== 'running') {
        return;
    }
    hush();
    const mine = turn, sounds = await Promise.all(words.map(w => recording(Array.isArray(w) ? w[0] : w, bringFile)));
    if (mine !== turn || audio.state !== 'running') {
        return;
    }
    const start = audio.currentTime + 0.02;
    let at = start;
    sounds.forEach((buffer, i) => {
        if (buffer) {
            const [, from, long] = Array.isArray(words[i]) ? words[i] : [null, 0, buffer.duration], sound = audio.createBufferSource();
            sound.buffer = buffer;
            sound.connect(audio.destination);
            sound.start(at, from, long);
            talking.push(sound);
            at += long + 0.15;
        }
    });
    at > start && under(start, at - 0.15);
}
