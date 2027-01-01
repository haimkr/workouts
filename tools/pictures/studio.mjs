// Opens the served page in Edge without a window, and gives it a function that draws a figure in three dimensions: strip(figure, number). For make.mjs and backdrop.mjs.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { framesOf } from './made.mjs';

const wait = ms => new Promise(done => setTimeout(done, ms));

export async function studio(port) {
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
        const HALF = 365 * Math.tan(13 * Math.PI / 180), rad = d => d * Math.PI / 180, scenes = {};
        globalThis.strip = (name, number, { size: SIZE = 176, hasFloor = true, isStill = false } = {}) => { // still: only the last frame, as a canvas
            const who = name === 'woman' ? WOMAN : MAN, move = MOVES[number], canvas = scenes[name]?.canvas ?? document.createElement('canvas'), scene = (scenes[name] ??= { canvas, scene: view(canvas, move.pose, null, who) }).scene;
            const frames = (${framesOf})(move), [round, high] = move.best, r = rad(round), h = rad(high), right = [Math.cos(r), 0, -Math.sin(r)], up = [-Math.sin(h) * Math.sin(r), Math.cos(h), -Math.sin(h) * Math.cos(r)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
            const ends = [0, 0.25, 0.5, 0.75, 1].flatMap(t => { const b = move.pose(t, who.shoulders), on = (f, p) => [0, 1, 2].map(i => f.o[i] + f.x[i] * p[0] + f.y[i] * p[1] + f.z[i] * p[2]);
                return [on(b.head, [0, 6, 0]), b.torso.o, ...['L', 'R'].flatMap(n => [b['shin' + n].o, b['fore' + n].o, on(b['hand' + n], [0, -8, 0]), ...SOLE.map(p => on(b['foot' + n], p))])]; });
            const eye = [Math.cos(h) * Math.sin(r), Math.sin(h), Math.cos(h) * Math.cos(r)], span = way => { const all = ends.map(p => dot(p, way) * 365 / (365 - dot(p, eye) + dot([0, 40, 0], eye))); return [Math.min(...all) - 11, Math.max(...all) + 11]; }, [x0, x1] = span(right), [y0, y1] = span(up), half = Math.max(x1 - x0, y1 - y0) / 2;
            scene.hasFloor = hasFloor; scene.take(move.pose); scene.mark(data.exercises[number].main); scene.size(SIZE, SIZE, 2);
            [scene.round, scene.high, scene.zoom, scene.target] = [round, high, HALF / half, right.map((v, i) => v * (x0 + x1) / 2 + up[i] * (y0 + y1) / 2)];
            if (isStill) { scene.pose(1); scene.draw(); return canvas; }
            const all = document.createElement('canvas'), g = all.getContext('2d'); [all.width, all.height] = [SIZE * frames, SIZE]; g.imageSmoothingQuality = 'high';
            for (let i = 0; i < frames; i++) { scene.pose(i / (frames - 1)); scene.draw(); g.drawImage(canvas, SIZE * i, 0, SIZE, SIZE); }
            return [frames, Math.min(100, Math.ceil(50 * (y1 - y0) / half)), all.toDataURL('image/webp', 0.72)];
        };`);
    // The served page may be older than the files here, and then the picture would be of another movement than its mark says.
    const served = await run(`const at = [...document.scripts].map(s => s.src).find(s => /\\/v-/.test(s)).replace(/[^/]*$/, ''); return Promise.all(['moves3d', 'space3d', 'body3d', 'woman3d'].map(n => fetch(at + n + '.js').then(r => r.text())));`);
    if (['moves3d', 'space3d', 'body3d', 'woman3d'].some((n, i) => served[i].replaceAll('\r\n', '\n').trim() !== readFileSync(new URL(`../../page/${n}.js`, import.meta.url), 'utf8').replaceAll('\r\n', '\n').trim())) { browser.kill(); throw new Error('The served page is not of these files: build it again (tools/docker.sh page).'); }
    return { run, close: () => browser.kill() };
}
