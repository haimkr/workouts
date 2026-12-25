// Keeps the page in the phone, for use without a connection. The builder fills in the version and its files.
const VERSION = '{version}';
const PREFIX = 'workouts-'; // other pages at this address may keep things too
const CACHE = PREFIX + VERSION;
const SOUNDS = '{sounds}'; // they stay when only the page changes
const SOUND_CACHE = PREFIX + SOUNDS;
const FILES = ['./', ...{files}.map(name => `${VERSION}/${name}`)];

self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE && name !== SOUND_CACHE);
    await Promise.all(old.map(name => caches.delete(name)));
    await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) {
        return;
    }
    if (request.mode === 'navigate') {
        // The newest page when there is a connection.
        event.respondWith(fetch(request.url, { cache: 'no-cache' }).catch(async () => await caches.match('./') ?? Response.error()));
    } else if (request.url.includes(`/${VERSION}/`)) {
        event.respondWith(kept(request, CACHE));
    } else if (request.url.includes(`/${SOUNDS}/`)) {
        event.respondWith(kept(request, SOUND_CACHE));
    }
});

/** Files in these folders never change. A sound is kept from its first use. */
async function kept(request, name) {
    const cache = await caches.open(name);
    const found = await cache.match(request);
    if (found) {
        return found;
    }
    const response = await fetch(request);
    if (response.status === 200) {
        await cache.put(request, response.clone()).catch(() => { }); // no room: it still plays
    }
    return response;
}
