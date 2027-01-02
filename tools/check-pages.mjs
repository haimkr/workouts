// Opens every page of the built site (dist/) in a real browser without a window, in both languages, and fails when one has an error or doesn't open.
// The other tests check parts of the code by themselves, and nothing there puts a page together. It needs no package: only Node and Chrome or Edge.
//   node tools/check-pages.mjs        BROWSER=<path> for another browser
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url)), DIST = resolve(ROOT, 'dist'), wait = ms => new Promise(done => setTimeout(done, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
// The names come from the page itself, so a new page is checked without a change here.
const listed = /const pages = \{ '': daily,(.*?)\};/.exec(readFileSync(join(ROOT, 'page/app.js'), 'utf8'))?.[1];
const names = [...(listed ?? '').matchAll(/(?:^|,)\s*(\w+)(?=\s*[:,]|\s*$)/g)].map(m => m[1]);
if (!names.includes('new') || names.length < 8) throw new Error(`The list of pages in app.js was not understood: ${names}`);

const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname), file = resolve(DIST, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    try {
        if (!file.startsWith(DIST + sep)) throw new Error('outside');
        const content = await readFile(file);
        response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(content);
    } catch { response.writeHead(404).end(); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const site = `http://127.0.0.1:${server.address().port}/`;

const program = process.env.BROWSER ?? ['/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
if (!program) throw new Error('No browser was found. Give its path in BROWSER.');
const browser = spawn(program, ['--headless=new', '--mute-audio', '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--remote-debugging-port=0', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'check-pages-'))}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const finish = code => { browser.kill(); process.exit(code); };
setTimeout(() => { console.error('It took too long.'); finish(1); }, 150_000);
const port = await new Promise((done, fail) => { let all = ''; browser.stderr.on('data', d => { all += d; const m = /ws:\/\/127\.0\.0\.1:(\d+)\//.exec(all); if (m) done(m[1]); }); browser.on('exit', () => fail(new Error('The browser closed: ' + all.slice(0, 500)))); });
let target; for (let i = 0; i < 40 && !target; i++) { target = (await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json())).find(p => p.type === 'page'); if (!target) await wait(250); }
const socket = new WebSocket(target.webSocketDebuggerUrl), answers = new Map(); let id = 0, errors = [];
await new Promise(done => { socket.onopen = done; });
socket.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) answers.get(m.id)(m.result);
    else if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text).split('\n').slice(0, 3).join(' '));
};
const send = (method, params) => new Promise(done => { answers.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
const run = async text => { const r = await send('Runtime.evaluate', { expression: `(async () => { ${text} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
/** What is written on the page, once it no longer changes. */
const settled = `let last = '', same = 0; for (let i = 0; i < 40 && same < 3; i++) { await new Promise(r => setTimeout(r, 60)); const now = document.querySelector('main')?.innerText ?? ''; same = now && now === last ? same + 1 : 0; last = now; }`;

await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
let bad = 0, checked = 0;
const report = (what, problems) => { checked++; if (problems.length > 0) { bad++; console.error(`FAILED ${what}: ${problems.join(' | ')}`); } };
for (const language of ['en', 'he']) {
    errors = [];
    await send('Page.navigate', { url: `${site}?${language}#uncounted` }); // a browser that is left out of the count of visits
    for (let i = 0; i < 60 && !await run(`return !!document.querySelector('main')`).catch(() => false); i++) await wait(250);
    await run(`if (document.documentElement.lang !== '${language}') [...document.querySelectorAll('button')].find(b => /^(English|עברית)$/.test(b.textContent.trim())).click(); ${settled}`);
    // The live guides are in the help for everybody and at #guide, and their buttons open the site in demo mode. It comes first: without a graphics card, the figures of the other pages slow this browser down.
    for (const [page, number] of [['help', 0], ['guide', 1]]) {
        errors = [];
        const guide = await run(`location.hash = '${page}'; ${settled} const until = async test => { for (let i = 0; i < 250 && !test(); i++) await new Promise(r => setTimeout(r, 100)); return !!test(); };
            if (!await until(() => document.querySelector('#guide button'))) return 'it is not in the help';
            if (document.querySelector('#guide video')) return 'there is a video';
            if (document.querySelectorAll('#guide button').length !== 2) return 'there are not two guides';
            [...document.querySelectorAll('#guide button')][${number}].click();
            const box = [...document.querySelectorAll('body > div')].map(d => d.shadowRoot?.querySelector('dialog')).find(d => d?.open), frame = box?.querySelector('iframe');
            const isOpen = frame && await until(() => !box.open || frame.style.visibility === '') && box.open && !!frame.contentWindow.demoMode;
            const top = box?.querySelector('.top').textContent ?? '';
            if (isOpen && !top.includes(document.querySelectorAll('#guide button')[${number}].textContent.slice(3))) return 'its name is not at the top: ' + top;
            box?.close(); await until(() => !box?.isConnected); return isOpen ? '' : 'it did not open';`);
        report(`the live guide in #${page} (${language})`, [...errors, ...(guide ? [guide] : [])]);
    }
    const codes = await run(`const at = [...document.scripts].map(s => s.src).find(s => /\\/v-/.test(s)).replace(/[^/]*$/, ''), data = (await import(at + 'data.js')).default; return [data.ready[0].code, data.ready.find(w => w.goal === 'beat').code];`);
    // The level at the start buttons is worked out here, and that of a ready workout in C#: the same sum.
    const levels = await run(`const at = [...document.scripts].map(s => s.src).find(s => /\\/v-/.test(s)).replace(/[^/]*$/, ''), data = (await import(at + 'data.js')).default, { difficulty } = await import(at + 'difficulty.js'), { readCode } = await import(at + 'code.js');
        return data.ready.filter(r => difficulty(readCode(r.code, () => true).workout, n => data.exercises[n].level) !== r.level).map(r => r.name.en);`);
    report(`the level of every ready workout (${language})`, levels);
    await run(`location.hash = ''; ${settled}`);
    if (language === 'en') { // the first visit: nothing was chosen yet
        const first = await run(`const box = [...document.querySelectorAll('main .segments')][0]; return box.querySelector('[aria-pressed="true"], [aria-checked="true"], input:checked')?.closest('button, label')?.textContent ?? box.outerHTML;`);
        report('the goal at the first visit', first === 'Whole body' ? [] : [first]);
    }
    const home = await run(`return document.querySelector('main').innerText`);
    report(`home (${language})`, errors);
    // The start buttons are in sight when the workout isn't, so they say which one they start, also after another choice.
    errors = [];
    const starts = await run(`const now = () => [document.querySelector('.actions .starts bdi')?.textContent, document.querySelector('.hero h2').textContent], first = now(); [...document.querySelectorAll('main .segments')][0].querySelectorAll('button, input')[1].click(); { ${settled} } const second = now(); [...document.querySelectorAll('main .segments')][0].querySelectorAll('button, input')[0].click(); { ${settled} } return [first, second];`);
    report(`the name at the start buttons (${language})`, [...errors, ...(starts.some(([bar, title]) => !bar || bar !== title) || starts[0][0] === starts[1][0] ? [JSON.stringify(starts)] : [])]);
    // The voice is the main way to start, and bells only the second: in a workout and while one is made.
    for (const [page, place] of [[codes[0], '.actions button'], [codes[1], '.actions button'], ['edit.' + codes[0], '.card > .buttons:has(a[href="#mine"]) button']]) {
        errors = [];
        const shown = await run(`location.hash = ${JSON.stringify(page)}; ${settled} return [...document.querySelectorAll('main ${place}')].slice(0, 2).map(b => b.textContent.trim() + (b.classList.contains('main') ? '*' : ''));`);
        report(`the start buttons of #${page} (${language})`, [...errors, ...(shown.join() === (language === 'en' ? 'Start with voice*,Bells only' : 'להתחיל עם קול*,רק עם צלצולים') ? [] : [shown.join()])]);
    }
    // The notice before the first workout: every way to start opens it, closing it starts nothing, its button goes on, and then it doesn't come back.
    errors = [];
    const notice = await run(`localStorage.removeItem('workouts.notice'); const until = async test => { for (let i = 0; i < 50 && !test(); i++) await new Promise(r => setTimeout(r, 100)); return !!test(); };
        const open = async page => { location.hash = page; ${settled} }, box = () => document.querySelector('.notice[open]'), player = () => document.querySelector('.player');
        for (const [page, button] of [['challenge', '.actions .main'], [${JSON.stringify(codes[0])}, '.actions .main'], [${JSON.stringify(codes[0])}, '.actions button:not(.main)']]) {
            await open(page); document.querySelector(button).click();
            if (!box()) return 'it did not open at ' + page + ' ' + button;
            box().querySelector('.sheet-top button').click(); await until(() => !box());
            if (player() || document.querySelector('.is-preparing') || localStorage.getItem('workouts.notice')) return 'closing it went on at ' + page + ' ' + button;
        }
        document.querySelector('.actions button:not(.main)').click(); box().querySelector('.main').click();
        if (!await until(player)) return 'its button started nothing';
        [...document.querySelectorAll('.player .stop button')].at(-1)?.click(); await until(() => !player());
        await open('challenge'); await open(${JSON.stringify(codes[0])}); document.querySelector('.actions button:not(.main)').click();
        const again = !!box(), runs = await until(player); [...document.querySelectorAll('.player .stop button')].at(-1)?.click(); await until(() => !player());
        return again ? 'it came back' : runs ? '' : 'the second time nothing started';`);
    report(`the notice before the first workout (${language})`, [...errors, ...(notice ? [notice] : [])]);
    for (const page of [...names, 'build', ...codes]) {
        errors = [];
        const [text, lang] = await run(`location.hash = ${JSON.stringify(page)}; ${settled} return [last, document.documentElement.lang];`);
        report(`#${page} (${language})`, [...errors, ...(text === home ? ['it stayed on the home page'] : []), ...(lang !== language ? [`the language is ${lang}`] : []), ...(/\bundefined\b|\[object /.test(text) ? ['a text is missing'] : [])]);
    }
}
console.log(bad ? `${bad} of ${checked} pages failed` : `${checked} pages opened, in both languages`);
finish(bad ? 1 : 0);
