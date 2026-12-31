// Makes the small pictures of the exercises that have a figure in three dimensions: page/strip/<figure>-<number>-<frames>-<high>.webp, all the frames of one movement side by side; high is how much of the height the figure takes, in percent.
// The page is served first (tools/docker.sh page and serve), and Edge draws them without a window. It draws only what is new or moves in another way since its picture was made; tests/js/strips.test.mjs tells when.
// A change in the looks alone doesn't need new pictures: when it is large enough to be seen in the lists, draw them "all" (hours, and 12 MB more in the history).
//   node tools/pictures/make.mjs [numbers, as 6,14, or all]
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { framesOf, marks, saved, written } from './made.mjs';

const folder = new URL('../../page/strip/', import.meta.url), asked = process.argv[2], wait = ms => new Promise(done => setTimeout(done, ms));

const now = marks(), kept = saved(), files = () => readdirSync(folder).filter(f => f.endsWith('.webp')), nameOf = file => file.split('-').slice(0, 2).join('-');
const there = new Set(files().map(nameOf)), only = asked && asked !== 'all' ? asked.split(',') : null;
const old = [...now.keys()].filter(key => only ? only.includes(key.split('-')[1]) : asked === 'all' || !there.has(key) || kept.get(key) !== now.get(key));

/** The pictures of one figure that are to be drawn, in a browser of its own: how many bytes. */
async function draw(name, port) {
    const numbers = old.filter(key => key.startsWith(name + '-')).map(key => Number(key.split('-')[1]));
    if (numbers.length === 0) return 0;
    const browser = spawn(process.env.EDGE ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'strips-'))}`, 'about:blank']);
    let pages;
    for (let i = 0; i < 60 && !pages; i++) pages = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json(), () => wait(250));
    const socket = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl), answers = new Map(); let id = 0;
    await new Promise(done => { socket.onopen = done; });
    socket.onmessage = e => { const m = JSON.parse(e.data); const done = answers.get(m.id); if (typeof done === 'function') done(m.result); };
    const send = (method, params) => new Promise(done => { answers.set(++id, done); socket.send(JSON.stringify({ id, method, params })); });
    const run = async text => { const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(async () => { ${text} })()`, awaitPromise: true, returnByValue: true }); if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text); return result.value; };

    await send('Page.navigate', { url: 'http://localhost:5090/#uncounted' });
    await wait(2500);
    await run(`
        const at = [...document.scripts].map(s => s.src).find(s => /\\/v-/.test(s)).replace(/[^/]*$/, ''), bring = name => import(at + name);
        const [{ view }, { MOVES, SOLE }, { MAN }, { WOMAN }, { default: data }] = await Promise.all(['view3d.js', 'moves3d.js', 'body3d.js', 'woman3d.js', 'data.js'].map(bring));
        const SIZE = 176, HALF = 365 * Math.tan(13 * Math.PI / 180), rad = d => d * Math.PI / 180, scenes = {};
        globalThis.strip = (name, number) => {
            const who = name === 'woman' ? WOMAN : MAN, move = MOVES[number], canvas = scenes[name]?.canvas ?? document.createElement('canvas'), scene = (scenes[name] ??= { canvas, scene: view(canvas, move.pose, null, who) }).scene;
            const frames = (${framesOf})(move), [round, high] = move.best, r = rad(round), h = rad(high), right = [Math.cos(r), 0, -Math.sin(r)], up = [-Math.sin(h) * Math.sin(r), Math.cos(h), -Math.sin(h) * Math.cos(r)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
            const ends = [0, 0.25, 0.5, 0.75, 1].flatMap(t => { const b = move.pose(t, who.shoulders), on = (f, p) => [0, 1, 2].map(i => f.o[i] + f.x[i] * p[0] + f.y[i] * p[1] + f.z[i] * p[2]);
                return [on(b.head, [0, 6, 0]), b.torso.o, ...['L', 'R'].flatMap(n => [b['shin' + n].o, b['fore' + n].o, on(b['hand' + n], [0, -8, 0]), ...SOLE.map(p => on(b['foot' + n], p))])]; });
            const eye = [Math.cos(h) * Math.sin(r), Math.sin(h), Math.cos(h) * Math.cos(r)], span = way => { const all = ends.map(p => dot(p, way) * 365 / (365 - dot(p, eye) + dot([0, 40, 0], eye))); return [Math.min(...all) - 11, Math.max(...all) + 11]; }, [x0, x1] = span(right), [y0, y1] = span(up), half = Math.max(x1 - x0, y1 - y0) / 2;
            scene.take(move.pose); scene.mark(data.exercises[number].main); scene.size(SIZE, SIZE, 2);
            [scene.round, scene.high, scene.zoom, scene.target] = [round, high, HALF / half, right.map((v, i) => v * (x0 + x1) / 2 + up[i] * (y0 + y1) / 2)];
            const all = document.createElement('canvas'), g = all.getContext('2d'); [all.width, all.height] = [SIZE * frames, SIZE]; g.imageSmoothingQuality = 'high';
            for (let i = 0; i < frames; i++) { scene.pose(i / (frames - 1)); scene.draw(); g.drawImage(canvas, SIZE * i, 0, SIZE, SIZE); }
            return [frames, Math.min(100, Math.ceil(50 * (y1 - y0) / half)), all.toDataURL('image/webp', 0.72)];
        };`);
    // The served page may be older than the files here, and then the picture would be of another movement than its mark says.
    const served = await run(`const at = [...document.scripts].map(s => s.src).find(s => /\\/v-/.test(s)).replace(/[^/]*$/, ''); return Promise.all(['moves3d', 'space3d', 'body3d', 'woman3d'].map(n => fetch(at + n + '.js').then(r => r.text())));`);
    if (['moves3d', 'space3d', 'body3d', 'woman3d'].some((n, i) => served[i].replaceAll('\r\n', '\n').trim() !== readFileSync(new URL(`../../page/${n}.js`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').trim())) { browser.kill(); throw new Error('The served page is not of these files: build it again (tools/docker.sh page).'); }
    let size = 0;
    for (const number of numbers) {
        const [frames, high, picture] = await run(`return strip('${name}', ${number})`), bytes = Buffer.from(picture.split(',')[1], 'base64');
        readdirSync(folder).filter(f => f.startsWith(`${name}-${number}-`)).forEach(f => rmSync(new URL(f, folder)));
        writeFileSync(new URL(`${name}-${number}-${frames}-${high}.webp`, folder), bytes);
        kept.set(`${name}-${number}`, now.get(`${name}-${number}`));
        writeFileSync(new URL('made-of.txt', folder), written(kept)); // at once, so that what was stopped goes on from the same place
        size += bytes.length;
    }
    browser.kill();
    return size;
}

const sizes = await Promise.all([draw('man', 9780), draw('woman', 9781)]);
files().filter(f => !now.has(nameOf(f))).forEach(f => rmSync(new URL(f, folder)));
[...kept.keys()].filter(key => !now.has(key)).forEach(key => kept.delete(key));
writeFileSync(new URL('made-of.txt', folder), written(kept));
console.log(`${old.length} of ${now.size} pictures drawn, ${Math.round((sizes[0] + sizes[1]) / 1024)} KB`);
process.exit(0);
