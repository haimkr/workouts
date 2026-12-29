// Counts how many times the page was opened and a workout was started, and once in each browser that it is new and that it was liked, with Cloudflare Web Analytics, and nothing else.
// The workout is written in the address of the page, and Cloudflare's script reads the address of the page it is in. So it runs
// in a small page of its own, in a frame, and the address that it reads and sends is that of the small page. (A frame without an
// origin would close it in for good, but Cloudflare refuses what comes from one.)
import { load, save } from './ui.js';

const SITE = 'haimkr.github.io';
const frames = new Map();

/** Whether this browser was left out of the counting. */
export const isUncounted = () => !!load('uncounted');
export const leaveOut = isOut => save('uncounted', isOut ? '1' : '');

/** @param {'opened' | 'started' | 'new' | 'liked'} what */
export function count(what) {
    if (location.hostname !== SITE || window.top !== window || !navigator.onLine || isUncounted()) {
        return;
    }
    const frame = document.createElement('iframe');
    frame.referrerPolicy = 'no-referrer';
    frame.hidden = true;
    frame.src = `count-${what}.html`;
    frames.get(what)?.remove();
    frames.set(what, frame);
    document.body.append(frame);
    return frame;
}

/** Counts it one time in this browser. When nothing can be kept here it isn't counted at all, or it would be counted every time. */
export function countOnce(what) {
    const key = 'counted-' + what;
    if (load(key) !== '1' && save(key, '0')) {
        count(what)?.addEventListener('load', () => save(key, '1'));
    }
}

/**
 * The address with #uncounted leaves this browser out. #counted changes nothing, because anyone can send a link: it opens the help page,
 * where the person takes the mark off. The text to show, if there is one.
 */
export function choice() {
    const address = location.pathname + location.search;
    if (location.hash === '#uncounted') {
        leaveOut(true);
        history.replaceState(null, '', address);
        return 'uncounted';
    }
    if (location.hash === '#counted') {
        history.replaceState(null, '', address + '#help');
        return isUncounted() ? 'countAgain' : null;
    }
    return null;
}
