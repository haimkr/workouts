// What the clock needs from the phone: sounds, and a screen that stays on.
const TONES = { tick: [660, 0.09], work: [990, 0.35], rest: [520, 0.35], side: [780, 0.25] };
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

export function play(cue) {
    if (cue === 'end') {
        beep('side', 0);
        beep('work', 0.3);
    } else {
        beep(cue, 0);
    }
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
