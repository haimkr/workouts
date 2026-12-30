// Keeps the page in the phone, for use without a connection. The builder fills in the version and its files.
const VERSION = '{version}';
const PREFIX = 'workouts-'; // other pages at this address may keep things too
const CACHE = PREFIX + VERSION;
const SOUNDS = PREFIX + 'sounds'; // each has an address made of its content, so they stay when the page changes
const PICTURES = '{pictures}'; // a folder whose name changes with what is in it; each picture is kept from its first use
const FILES = ['./', ...{files}.map(name => `${VERSION}/${name}`)];

self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })));
    await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    await tidySounds().catch(error => console.warn(error)); // the page works without it too
    const old = (await caches.keys()).filter(name => name.startsWith(PREFIX) && name !== CACHE && name !== SOUNDS && name !== PREFIX + PICTURES);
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
    if (request.mode === 'navigate') {
        // The newest page when there is a connection.
        event.respondWith(fetch(request.url, { cache: 'no-cache' }).catch(async () => await caches.match('./') ?? Response.error()));
    } else if (request.url.includes(`/${VERSION}/`)) {
        event.respondWith(kept(event, CACHE));
    } else if (request.url.includes(`/${PICTURES}/`)) {
        event.respondWith(kept(event, PREFIX + PICTURES));
    } else if (request.url.startsWith(self.registration.scope + 'sounds/')) {
        event.respondWith(kept(event, SOUNDS));
    }
});

/** Takes over the sounds that an older version kept by folder, when they are still the same, and lets go of those that nobody asks for any more. */
async function tidySounds() {
    const text = await (await caches.match(new URL(`${VERSION}/sounds.js`, self.registration.scope))).text();
    const addresses = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    const current = new Set(Object.entries(addresses).map(([name, address]) => new URL(`sounds/${name}.${address}.mp3`, self.registration.scope).href));
    const sounds = await caches.open(SOUNDS);
    for (const folder of (await caches.keys()).filter(name => /^workouts-[sm]-[0-9a-f]{10}$/.test(name))) {
        const older = await caches.open(folder);
        for (const request of await older.keys()) {
            const name = request.url.split(`/${folder.slice(PREFIX.length)}/`)[1]?.replace('.mp3', '');
            const response = await older.match(request);
            const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer()));
            const address = new URL(`sounds/${name}.${[...hash.slice(0, 4)].map(b => b.toString(16).padStart(2, '0')).join('')}.mp3`, self.registration.scope).href;
            if (current.has(address)) {
                await sounds.put(address, response);
            }
        }
    }
    await Promise.all((await sounds.keys()).filter(request => !current.has(request.url)).map(request => sounds.delete(request)));
}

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
