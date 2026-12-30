// The figure in three dimensions, in the place of a flat drawing. It is loaded only when an exercise that has it is shown.
// The flat drawing stays under it, unseen, and is its clock: whoever stops the drawing or moves it with a count does the same to the figure.
import { view } from './view3d.js';
import { holdAt, kneePlank, kneeSidePlank, plank, sidePlank, squat, squatAt } from './body3d.js';

/**
 * By the number of the exercise: the movement, where it is after so many seconds, and the smart view: the side that shows most and how far it goes to and fro.
 * marks are the muscles that work most (view3d.js), as in the collection; middle is the height one looks at, near how much nearer it is than a person who stands, and front where the front of the body is, when it isn't ahead.
 */
const MOVES = {
    6: { marks: [1, 1, 0, 0], movement: squat, at: squatAt, best: [-52, 9], sway: 26 },
    14: { marks: [0, 0, 1, 0], movement: plank, at: holdAt, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    15: { marks: [0, 0, 0, 1], movement: sidePlank, at: holdAt, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    21: { marks: [0, 0, 1, 0], movement: kneePlank, at: holdAt, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    22: { marks: [0, 0, 0, 1], movement: kneeSidePlank, at: holdAt, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
};
const VIEWS = { front: [0, 6], side: [-90, 5], back: [180, 8], above: [-35, 62] };
const SWAY = 16000, REST = 4000; // milliseconds: once to and fro, and how long a figure that was turned by hand stays so

const stages = [];
let chosen = 'smart', isMarked = true;

/** From where the figures are seen from now on: smart, or one of the views. */
export const look = name => { chosen = name; stages.forEach(s => { s.turnedAt = -Infinity; [s.closer, s.lift] = [1, 0]; }); };

/** Marks the working muscles, or not, in all the figures. */
export const mark = isOn => { isMarked = isOn; };

function stage(number) {
    const canvas = document.createElement('canvas'), scene = view(canvas, MOVES[number].movement, null), calm = matchMedia('(prefers-reduced-motion: reduce)');
    const self = { canvas, svg: null, isHeld: false, turnedAt: -Infinity, closer: 1, lift: 0, isFull: false };
    const fingers = new Map(), apart = () => { const [a, b] = [...fingers.values()]; return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)); };
    let lit = isMarked ? 1 : 0, swing = 0, from = null, isDragged = false, last = 0, move = null, was = 0, left = 0;
    const drop = e => { fingers.delete(e.pointerId); from = null; };
    const nearer = by => { self.closer = Math.max(0.8, Math.min(3.5, self.closer * by)); };
    canvas.setAttribute('aria-hidden', 'true');
    canvas.onpointerdown = e => { fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); from = { x: e.clientX, y: e.clientY }; isDragged = false; };
    canvas.onpointermove = e => {
        if (self.isFull && fingers.size === 2 && fingers.has(e.pointerId)) { // two fingers bring it nearer and move it up or down, and don't turn it
            const before = apart(), y = fingers.get(e.pointerId).y;
            fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const far = move.near ? 24 : 60; // so that the figure stays in sight
            nearer(apart() / before);
            self.lift = Math.max(-1, Math.min(1, (self.lift + (e.clientY - y) / 2 * 168 / scene.zoom / canvas.clientHeight) / far)) * far;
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
    canvas.addEventListener('webglcontextlost', () => { stages.splice(stages.indexOf(self), 1); canvas.parentElement?.classList.remove('is-deep'); canvas.remove(); });
    self.take = number => {
        if (move === MOVES[number]) return;
        move = MOVES[number];
        scene.take(move.movement);
        [scene.round, scene.high] = move.best;
        was = null;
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
        scene.zoom = Math.min(1, width / height / 0.72 / (move.near ? 2 : 1)) * (move.near ?? 1) * self.closer;
        scene.target = [0, (move.middle ?? 66) + self.lift, 0];
        lit = calm.matches ? Number(isMarked) : lit + (isMarked - lit) * (1 - Math.exp(-8 * step));
        scene.glow = move.marks.map(m => m * lit);
        scene.prepare();
        if (!self.svg.animationsPaused()) swing += step * 1000; // whoever stops the movement wants to look at one place
        if (!from && now - self.turnedAt > (self.isFull ? Infinity : REST)) {
            const { best, sway, front = 0 } = move, side = chosen === 'above' && move.near ? [-90 - front, 62] : VIEWS[chosen]; // a long body is seen across
            const [round, high] = side ? [side[0] + front, side[1]] : [best[0] + (calm.matches ? 0 : sway * Math.sin(swing / SWAY * 2 * Math.PI)), best[1]];
            const part = calm.matches ? 1 : 1 - Math.exp(-4 * step), way = ((round - scene.round) % 360 + 540) % 360 - 180;
            scene.round += way * part;
            scene.high += (high - scene.high) * part;
        }
        // A new part of the workout begins its drawing from the beginning. The figure goes there from where it is, and doesn't jump.
        const now3d = self.isHeld ? 1 : move.at(self.svg.getCurrentTime());
        if (move.at === holdAt) canvas.parentElement.dataset.hold = now3d < 1 ? 'Up' : 'Hold'; // the words of the drawing go round, and here there is one way up
        if (was === null) left = 0;
        else if (Math.abs(now3d - was) > 0.15) left += was - now3d;
        was = now3d;
        left *= Math.exp(-6 * step);
        scene.pose(now3d + left);
        scene.draw();
    };
    self.start = () => { if (!self.isRunning) { self.isRunning = true; requestAnimationFrame(frame); } };
    stages.push(self);
    return self;
}

/** Puts the figure over a flat drawing. A stage whose drawing has left the page is used again. */
export function deepen(box, number) {
    const used = stages.find(s => !s.canvas.isConnected), free = used ?? stage(number);
    free.canvas.classList.toggle('is-first', !used); // it appears softly once, and not at every part of a workout
    free.take(number);
    free.svg = box.querySelector('svg');
    [free.closer, free.lift, free.isFull, free.turnedAt] = [1, 0, !!box.closest('.full3d'), -Infinity];
    free.isHeld = box.classList.contains('is-still');
    box.append(free.canvas);
    box.classList.add('is-deep');
    free.start();
}
