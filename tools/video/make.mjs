// Makes the video of a family workout, for a television: the pictures of page/tv.js and the sound of page/spoken.js, exactly as the page has them.
//   node tools/video/make.mjs <number in the list, from 0> <he|en> <output.mp4> [seconds, for a short trial]
// Build the page first (tools/docker.sh page). Needs a Chromium browser (BROWSER) and ffmpeg (FFMPEG, a command; it is run in the
// folder of its files, with relative names, so one that runs in Docker fits too).
import { spawn } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const [number, language, output, only] = process.argv.slice(2);
const [WIDTH, HEIGHT, FPS, WORKERS] = [Number(process.env.WIDTH ?? 1920), Number(process.env.HEIGHT ?? 1080), 25, Number(process.env.WORKERS ?? 4)];
const SONGS = ['song-2', 'song-3', 'song-16', 'song-18'];
const browser = process.env.BROWSER ?? 'chromium';
const [ffmpeg, ...before] = (process.env.FFMPEG ?? 'ffmpeg').split(' ');
const work = mkdtempSync(join(tmpdir(), 'workout-video-'));
const began = Date.now();
const log = text => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s  ${text}`);

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const root = resolve('dist');
const server = createServer((request, response) => {
    try {
        const path = new URL(request.url, 'http://localhost').pathname;
        const file = join(root, path === '/' ? 'index.html' : path);
        if (!file.startsWith(root + sep)) {
            throw new Error('outside the page');
        }
        const content = readFileSync(file); // before the answer begins, or a missing file would stop the tool
        response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(content);
    } catch {
        response.writeHead(404).end();
    }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const address = `http://127.0.0.1:${server.address().port}/`;
const version = readdirSync('dist').find(name => name.startsWith('v-'));

const run = (args, input) => {
    const child = spawn(ffmpeg, [...before, '-hide_banner', '-loglevel', 'error', '-y', ...args], { cwd: work, stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
    const ended = new Promise((done, failed) => child.on('error', failed).on('exit', code => code === 0 ? done() : failed(new Error(`ffmpeg: ${code}`))));
    return { child, ended };
};

const browsers = new Set();
process.on('exit', () => browsers.forEach(child => child.kill())); // also after an error
process.on('SIGINT', () => process.exit(130));

/** A browser with the page in it, and the screen of the workout ready on it. It is driven through two pipes and not a port, which others on this computer could use. */
async function open(at) {
    const profile = join(work, `browser-${at}`);
    const child = spawn(browser, ['--headless=new', '--mute-audio', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--remote-debugging-pipe', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
    browsers.add(child);
    const [, , , asks, answers] = child.stdio;
    const waiting = new Map();
    let [last, sessionId, isClosed] = [0, undefined, false];
    const fail = error => {
        waiting.forEach(entry => entry.failed(error));
        waiting.clear();
    };
    child.on('error', fail).on('exit', () => {
        isClosed = true;
        fail(new Error('the browser closed'));
    });
    asks.on('error', fail);
    answers.on('error', fail);
    let parts = []; // of a message that didn't end yet: a NUL ends each one
    answers.on('data', chunk => {
        for (let end; (end = chunk.indexOf(0)) >= 0; chunk = chunk.subarray(end + 1)) {
            const { id, result, error } = JSON.parse(Buffer.concat([...parts, chunk.subarray(0, end)]).toString('utf8'));
            parts = [];
            const entry = waiting.get(id);
            waiting.delete(id);
            error ? entry?.failed(new Error(error.message)) : entry?.done(result);
        }
        parts.push(chunk);
    });
    const send = (method, params = {}) => new Promise((done, failed) => {
        if (isClosed) {
            failed(new Error('the browser closed'));
            return;
        }
        waiting.set(++last, { done, failed });
        asks.write(JSON.stringify({ id: last, method, params, sessionId }) + '\0');
    });
    let target;
    for (let i = 0; i < 100 && !target; i++) {
        target = (await send('Target.getTargets')).targetInfos.find(x => x.type === 'page');
        target ?? await new Promise(done => setTimeout(done, 100));
    }
    if (!target) {
        throw new Error('the browser has no page');
    }
    ({ sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true }));
    const ask = async expression => {
        const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, awaitPromise: true, returnByValue: true });
        if (exceptionDetails) {
            throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        }
        return result.value;
    };
    await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: address });
    await new Promise(done => setTimeout(done, 1500));
    await ask(`
        const from = name => import('/${version}/' + name + '.js');
        const [data, ui, code, clock, spoken, tv] = await Promise.all(['data', 'ui', 'code', 'clock', 'spoken', 'tv'].map(from));
        ui.setLanguage('${language}');
        document.documentElement.lang = '${language}';
        document.documentElement.dir = '${language}' === 'he' ? 'rtl' : 'ltr';
        const family = data.default.family[${Number(number)}];
        const known = n => Object.hasOwn(data.default.exercises, n);
        const workout = { ...code.readCode(family.code, known).workout, name: ui.say(family.name) };
        window.maker = { workout, spoken, tv, parts: clock.timeline(workout, n => data.default.exercises[n].side === 'halfway') };`);
    return { send, ask, close: () => { browsers.delete(child); child.kill(); } };
}

const first = await open(0);
log('the page is open');

// The sound first: with the explanations in it some of the rests are longer.
const { bytes, parts } = await first.ask(`
    const made = await maker.spoken.makeTrack(maker.workout, maker.parts, ${JSON.stringify(SONGS)});
    maker.sound = new Uint8Array(await made.sound.arrayBuffer());
    return { bytes: maker.sound.length, parts: made.parts };`);
const STEP = 3 * 1024 * 1024;
const pieces = [];
for (let at = 0; at < bytes; at += STEP) {
    pieces.push(Buffer.from(await first.ask(`let s = ''; const p = maker.sound.subarray(${at}, ${at + STEP}); for (let i = 0; i < p.length; i += 32768) s += String.fromCharCode(...p.subarray(i, i + 32768)); return btoa(s);`), 'base64'));
}
writeFileSync(join(work, 'sound.wav'), Buffer.concat(pieces));
const whole = (bytes - 44) / 2 / 32_000;
const seconds = Math.min(whole, Number(only ?? whole));
first.close(); // it is heavy with the sound, and slow
log(`the sound is ready: ${whole.toFixed(1)} seconds`);

const pages = await Promise.all(Array.from({ length: WORKERS }, (_, i) => open(i + 1)));
await Promise.all(pages.map(page => page.ask(`
    const screen = maker.tv.tvScreen(maker.workout, ${JSON.stringify(parts)});
    document.body.replaceChildren(screen.box);
    maker.show = screen.show;
    await document.fonts.ready;`)));

const frames = Math.round(seconds * FPS);
await Promise.all(pages.map(async (page, at) => {
    const [from, to] = [Math.round(frames * at / WORKERS), Math.round(frames * (at + 1) / WORKERS)];
    const { child, ended } = run(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '24', '-profile:v', 'high', '-level', '4.1', '-g', String(FPS * 5), '-threads', '2', `part-${at}.ts`], true);
    for (let frame = from; frame < to; frame++) {
        await page.ask(`maker.show(${frame * 1000 / FPS});`);
        const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true });
        if (!child.stdin.write(Buffer.from(data, 'base64'))) {
            await new Promise(done => child.stdin.once('drain', done));
        }
        if (at === 0 && frame % 500 === 499) {
            log(`${Math.round(100 * (frame + 1) / (to - from))}%`);
        }
    }
    child.stdin.end();
    await ended;
    page.close();
}));
log(`${frames} pictures are ready`);

await run(['-i', `concat:${pages.map((_, i) => `part-${i}.ts`).join('|')}`, '-i', 'sound.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '112k', '-ar', '48000', '-t', String(seconds), '-movflags', '+faststart', '-map_metadata', '-1', 'video.mp4']).ended;
copyFileSync(join(work, 'video.mp4'), resolve(output));
log(`${(statSync(output).size / 1e6).toFixed(1)} MB, ${seconds.toFixed(0)} seconds of video. The working files are in ${work}`);
server.close();
process.exit(0);
