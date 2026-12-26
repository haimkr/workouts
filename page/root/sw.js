// Keeps the page in the phone, for use without a connection. The builder fills in the version and its files.
const VERSION = '{version}';
const PREFIX = 'workouts-'; // other pages at this address may keep things too
const CACHE = PREFIX + VERSION;
const SOUNDS = ['{sounds}', '{songs}']; // they stay when only the page changes
const FILES = ['./', ...{files}.map(name => `${VERSION}/${name}`)];

self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE && !SOUNDS.includes(name.slice(PREFIX.length)));
    await Promise.all(old.map(name => caches.delete(name)));
    await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.destination === 'iframe') {
        return; // only for counting: without a connection it must not become the page itself
    }
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) {
        return;
    }
    const sounds = SOUNDS.find(folder => request.url.includes(`/${folder}/`));
    if (request.mode === 'navigate') {
        // The newest page when there is a connection.
        event.respondWith(fetch(request.url, { cache: 'no-cache' }).catch(async () => await caches.match('./') ?? Response.error()));
    } else if (request.url.includes(`/${VERSION}/`)) {
        event.respondWith(kept(event, CACHE));
    } else if (sounds) {
        event.respondWith(kept(event, PREFIX + sounds));
    }
});

/** Files in these folders never change. A sound is kept from its first use. */
async function kept(event, name) {
    const { request } = event;
    const cache = await caches.open(name);
    const found = await cache.match(request);
    if (found) {
        return found;
    }
    const response = await fetch(request);
    if (response.status === 200) {
        event.waitUntil(cache.put(request, response.clone()).catch(() => { })); // the page doesn't wait for it, and with no room it still plays
    }
    return response;
}
