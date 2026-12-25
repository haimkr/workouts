// A new version of the page loads by itself. A tab that stays open, or that comes back from the history, would keep the old one for days.
import { versionIn } from './version.js';

const mine = versionIn(import.meta.url);
let newer = null;
let askedAt = -Infinity;

/** Asks the server which version it has now, at most once in half a minute unless it must. Without a connection nothing happens. */
export async function lookForUpdate(isForced) {
    if (!isForced && performance.now() - askedAt < 30_000) {
        return;
    }
    askedAt = performance.now();
    try {
        const response = await fetch('./', { cache: 'no-store' });
        const there = response.ok ? versionIn(await response.text()) : null;
        newer = there && there !== mine ? there : null;
    } catch {
        // no connection
    }
}

/** Loads the new version if there is one. Once for each version, so a server that still gives the old page can't make a loop. */
export function loadUpdate() {
    if (!newer || sessionStorage.getItem('loaded') === newer) {
        return false;
    }
    sessionStorage.setItem('loaded', newer);
    location.reload();
    return true;
}
