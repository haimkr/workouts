// Counts how many times the page was opened and a workout was started, with Cloudflare Web Analytics, and nothing else.
// The workout is written in the address of the page, and Cloudflare's script reads the address of the page it is in. So it runs
// in a small page of its own, in a frame, and the address that it reads and sends is that of the small page. (A frame without an
// origin would close it in for good, but Cloudflare refuses what comes from one.)
import { load, save } from './ui.js';

const SITE = 'haimkr.github.io';
const frames = new Map();

/** @param {'opened' | 'started'} what */
export function count(what) {
    if (location.hostname !== SITE || window.top !== window || !navigator.onLine || load('uncounted')) {
        return;
    }
    const frame = document.createElement('iframe');
    frame.referrerPolicy = 'no-referrer';
    frame.hidden = true;
    frame.src = `count-${what}.html`;
    frames.get(what)?.remove();
    frames.set(what, frame);
    document.body.append(frame);
}

/** The address with #uncounted leaves this browser out, and with #counted takes it back in. Which of them it was, if it was one. */
export function choice() {
    const chosen = { '#uncounted': 'uncounted', '#counted': 'counted' }[location.hash] ?? null;
    if (chosen) {
        save('uncounted', chosen === 'uncounted' ? '1' : '');
        history.replaceState(null, '', location.pathname + location.search);
    }
    return chosen;
}
