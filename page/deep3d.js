// The figure in three dimensions, in the place of a flat drawing. It is loaded only when an exercise that has it is shown.
// The flat drawing stays under it, unseen, and is its clock: whoever stops the drawing or moves it with a count does the same to the figure.
import { view } from './view3d.js';
import { MOVES, SOLE, breathAt, when } from './moves3d.js';
import { MAN } from './body3d.js';

const VIEWS = { front: [0, 6], side: [-90, 5], back: [180, 8], above: [-35, 62] };
const BREATH = 0.8, CALM = 4.2; // how far the chest comes out, and how many seconds a breath takes where the movement doesn't lead it
const SWAY = 16000, REST = 4000; // milliseconds: once to and fro, and how long a figure that was turned by hand stays so

const stages = [];
let chosen = 'smart', isMarked = true, who = MAN;

/** From where the figures are seen from now on: smart, or one of the views. */
export const look = name => { chosen = name; stages.forEach(s => { s.turnedAt = -Infinity; [s.closer, s.moved] = [1, [0, 0, 0]]; }); };

/** Marks the working muscles, or not, in all the figures. */
export const mark = isOn => { isMarked = isOn; };

/** Another figure from now on: man or woman. The shapes are loaded when they are first needed. */
export async function choose(name) {
    const next = name === 'woman' ? (await import('./woman3d.js')).WOMAN : MAN;
    if (next === who) return;
    who = next;
    leave();
}

let gift = null; // {words, wreath, cloth}
/** The figures have these lines on the shirt, and flowers on the head if wanted, or nothing. With flags the whole shirt is printed (flags3d.js). */
export async function greet(words, hasFlowers = true, hasFlags = false) {
    const isSame = () => String(words ?? '') === String(gift?.words ?? '');
    if (isSame()) return;
    const made = words && { words, wreath: hasFlowers ? (await import('./wreath3d.js')).wreath : () => [], cloth: hasFlags ? await import('./flags3d.js') : null };
    if (isSame()) return;
    gift = made;
    leave();
}

/** Every figure goes, and another one is made in its place. */
function leave() {
    for (const { canvas, close } of stages.splice(0)) {
        canvas.parentElement?.classList.add('is-changing'); // its place is empty until the other one is there, and not the flat drawing
        canvas.parentElement?.classList.remove('is-deep');
        canvas.remove();
        close();
    }
}

const HALF = 365 * Math.tan(13 * Math.PI / 180), EDGE = 8; // half of the height that is seen at the size 1, and the flesh round the ends of the bones
/** The ends of the body all through a movement: what has to stay in the picture. */
const ends = pose => [0, 0.25, 0.5, 0.75, 1].flatMap(t => {
    const b = pose(t, who.shoulders), at = (f, p) => [0, 1, 2].map(i => f.o[i] + f.x[i] * p[0] + f.y[i] * p[1] + f.z[i] * p[2]);
    return [at(b.head, [0, 6, 0]), b.torso.o, ...['L', 'R'].flatMap(n => [b['shin' + n].o, b['fore' + n].o, at(b['hand' + n], [0, -8, 0]), at(b['foot' + n], SOLE[0]), at(b['foot' + n], SOLE[1])])];
});

function stage(number) {
    const canvas = document.createElement('canvas'), scene = view(canvas, MOVES[number].pose, null, who, gift), calm = matchMedia('(prefers-reduced-motion: reduce)');
    const self = { canvas, svg: null, isHeld: false, turnedAt: -Infinity, closer: 1, moved: [0, 0, 0], isFull: false };
    const fingers = new Map(), apart = () => { const [a, b] = [...fingers.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
    let lit = isMarked ? 1 : 0, swing = 0, from = null, isDragged = false, last = 0, move = null, was = 0, left = 0, body = [], share = 0.9, word = null, tall = 0, air = 0, blinkAt = 0, gaze = [0, 0], gazeAt = 0;
    /** To the right and up in the picture, and toward the eye. */
    const axes = () => { const r = scene.round * Math.PI / 180, h = scene.high * Math.PI / 180; return [[Math.cos(r), 0, -Math.sin(r)], [-Math.sin(h) * Math.sin(r), Math.cos(h), -Math.sin(h) * Math.cos(r)], [Math.cos(h) * Math.sin(r), Math.sin(h), Math.cos(h) * Math.cos(r)]]; };
    /** The size and the middle at which the whole movement is in the picture from here, and no nearer than the movement wants. */
    const whole = (shape, most) => {
        const [across, up, eye] = axes(), middle = move.middle ?? 66, low = [1e3, 1e3], high = [-1e3, -1e3];
        for (const [x, y, z] of body) {
            const p = [x, y - middle, z], on = a => a[0] * p[0] + a[1] * p[1] + a[2] * p[2], k = 365 / (365 - on(eye));
            [on(across) * k, on(up) * k].forEach((v, i) => { low[i] = Math.min(low[i], v - EDGE); high[i] = Math.max(high[i], v + EDGE); });
        }
        const zoom = Math.min(most, 2 * HALF / (high[1] - low[1]), 2 * HALF * shape / (high[0] - low[0])), half = [HALF * shape / zoom, HALF / zoom];
        const [x, y] = half.map((h, i) => Math.max(high[i] - h, Math.min(low[i] + h, 0)));
        return { zoom, middle: across.map((a, i) => a * x + up[i] * y + (i === 1 ? middle : 0)) };
    };
    const drop = e => { fingers.delete(e.pointerId); from = null; };
    const nearer = by => { self.closer = Math.max(0.8, Math.min(3.5, self.closer * by)); };
    canvas.setAttribute('aria-hidden', 'true');
    canvas.onpointerdown = e => { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); from = { x: e.clientX, y: e.clientY }; isDragged = false; };
    canvas.onpointermove = e => {
        if (self.isFull && fingers.size === 2 && fingers.has(e.pointerId)) { // two fingers bring it nearer and move it to every side, and don't turn it
            const before = apart(), { x, y } = fingers.get(e.pointerId);
            fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            nearer(apart() / before);
            const by = 2 * HALF / scene.zoom / canvas.clientHeight / 2, [across, up] = axes(); // each finger moves it half of the way
            self.moved = self.moved.map((m, i) => { // up to the ends of the body, so that the figure stays in sight
                const now = m + (up[i] * (e.clientY - y) - across[i] * (e.clientX - x)) * by, all = body.map(p => p[i] - (i === 1 ? move.middle ?? 66 : 0));
                return Math.max(Math.min(...all), Math.min(Math.max(...all), now));
            });
            [from, isDragged, self.turnedAt] = [null, true, performance.now()];
            return;
        }
        if (!from) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [x, y] = [e.clientX - from.x, e.clientY - from.y];
        if (!isDragged && Math.hypot(x, y) < 7) return;
        if (!isDragged) canvas.setPointerCapture(e.pointerId);
        isDragged = true;
        from = { x: e.clientX, y: e.clientY };
        scene.round -= x * 0.6;
        scene.high = Math.max(-2, Math.min(85, scene.high + y * 0.4));
        self.turnedAt = performance.now();
    };
    canvas.onpointerup = canvas.onpointercancel = drop;
    canvas.addEventListener('wheel', e => { if (self.isFull) { e.preventDefault(); nearer(Math.exp(-e.deltaY / 600)); } }, { passive: false });
    canvas.onclick = e => { if (isDragged) { e.stopPropagation(); e.preventDefault(); } }; // a tap on the drawing has a meaning of its own, and a turn isn't one
    canvas.addEventListener('webglcontextlost', () => { if (!stages.includes(self)) return; stages.splice(stages.indexOf(self), 1); canvas.parentElement?.classList.remove('is-deep'); canvas.remove(); });
    self.take = (number, muscles) => {
        if (move === MOVES[number]) return;
        move = MOVES[number];
        body = ends(move.pose);
        scene.take(move.pose);
        scene.mark(muscles);
        [scene.round, scene.high] = move.best;
        was = null;
    };
    /** Breath, a blink every few seconds and a glance: what a person does also when standing still. Not for whoever asked for less motion. */
    const live = (now, step) => {
        if (calm.matches) { scene.life = [0, 0, 0, 0]; return; }
        const led = self.isHeld ? null : breathAt(move, self.svg.getCurrentTime()), wanted = led ?? 0.5 - 0.5 * Math.cos(now / 1000 * 2 * Math.PI / CALM);
        air += (wanted - air) * (1 - Math.exp(-7 * step));
        if (now > blinkAt + 200) blinkAt = now + 2500 + 3500 * Math.random();
        if (now > gazeAt) { gazeAt = now + 1800 + 3000 * Math.random(); gaze = Math.random() < 0.5 ? [0, 0] : [0.2 * Math.random() - 0.1, 0.1 * Math.random() - 0.05]; }
        const shut = Math.max(0, 1 - Math.abs(now - blinkAt - 90) / 90), way = 1 - Math.exp(-25 * step), [, , x, y] = scene.life;
        scene.life = [BREATH * air, Math.min(1, 1.4 * shut), x + (gaze[0] - x) * way, y + (gaze[1] - y) * way];
    };
    const frame = now => {
        if (!canvas.isConnected) {
            self.isRunning = false;
            return;
        }
        requestAnimationFrame(frame);
        const step = Math.min(0.1, (now - last) / 1000), [width, height] = [canvas.clientWidth, canvas.clientHeight], ratio = Math.min(2, devicePixelRatio);
        last = now;
        if (!width || !height || (document.querySelector('.large, .full3d') && !canvas.closest('.large, .full3d'))) return; // these cover the page
        if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) scene.size(width, height, ratio);
        const box = canvas.parentElement;
        if (box.clientHeight !== tall || word?.ownerSVGElement !== self.svg) { // the picture ends where the word under it begins
            [tall, word] = [box.clientHeight, self.svg.querySelector('.ex-word')];
            const from = box.getBoundingClientRect(), to = word?.getBoundingClientRect();
            share = to?.height ? Math.max(0.5, Math.min(1, (to.top - from.top) / from.height)) : 0.9;
            canvas.style.height = `${100 * share}%`;
        }
        const seen = whole(width / height, Math.min(1, width / height / 0.72 / (move.near ? 2 : 1)) * (move.near ?? 1));
        scene.zoom = seen.zoom * self.closer;
        scene.target = seen.middle.map((m, i) => m + self.moved[i]);
        lit = calm.matches ? Number(isMarked) : lit + (isMarked - lit) * (1 - Math.exp(-8 * step));
        scene.lit = lit;
        scene.prepare();
        if (!self.svg.animationsPaused()) swing += step * 1000; // whoever stops the movement wants to look at one place
        if (!from && now - self.turnedAt > (self.isFull ? Infinity : REST)) {
            const { best, sway, front = 0 } = move, side = chosen === 'above' && move.near ? [-90 - front, 62] : VIEWS[chosen]; // a long body is seen across
            const [round, high] = side ? [side[0] + front, side[1]] : [best[0] * (gift && !gift.cloth && !move.near ? 0.45 : 1) + (calm.matches ? 0 : sway * Math.sin(swing / SWAY * 2 * Math.PI)), best[1]];
            const part = calm.matches ? 1 : 1 - Math.exp(-4 * step), way = ((round - scene.round) % 360 + 540) % 360 - 180;
            scene.round += way * part;
            scene.high += (high - scene.high) * part;
        }
        // A new part of the workout begins its drawing from the beginning. The figure goes there from where it is, and doesn't jump.
        live(now, step);
        const now3d = self.isHeld ? 1 : when(move, self.svg.getCurrentTime());
        if (move.isHeld) canvas.parentElement.dataset.hold = now3d < 1 ? 'Up' : 'Hold'; // the words of the drawing go round, and here there is one way up
        if (was === null) left = 0;
        else {
            const way = was - now3d, far = move.isRound ? way - Math.round(way) : way; // going round, the end is the beginning
            if (Math.abs(far) > 0.15) left += far;
        }
        was = now3d;
        left *= Math.exp(-6 * step);
        scene.pose(move.isRound ? (now3d + left + 2) % 1 : now3d + left);
        scene.draw();
    };
    self.close = scene.close;
    self.start = () => { if (!self.isRunning) { self.isRunning = true; requestAnimationFrame(frame); } };
    stages.push(self);
    return self;
}

/** Puts the figure over a flat drawing, with these muscles marked. A stage whose drawing has left the page is used again. */
export function deepen(box, number, muscles) {
    const used = stages.find(s => !s.canvas.isConnected), free = used ?? stage(number);
    free.canvas.classList.toggle('is-first', !used); // it appears softly once, and not at every part of a workout
    free.take(number, muscles);
    free.svg = box.querySelector('svg');
    [free.closer, free.moved, free.isFull, free.turnedAt] = [1, [0, 0, 0], !!box.closest('.full3d'), -Infinity];
    free.isHeld = box.classList.contains('is-still');
    box.append(free.canvas);
    box.classList.add('is-deep');
    free.start();
}
