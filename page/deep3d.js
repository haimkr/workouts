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
let chosen = 'smart';

/** From where the figures are seen from now on: smart, or one of the views. */
export const look = name => { chosen = name; stages.forEach(s => { s.turnedAt = -Infinity; }); };

function stage(number) {
    const canvas = document.createElement('canvas'), scene = view(canvas, MOVES[number].movement, null), calm = matchMedia('(prefers-reduced-motion: reduce)');
    const self = { canvas, svg: null, isHeld: false, turnedAt: -Infinity };
    let from = null, isDragged = false, last = 0, move = null, was = 0, left = 0;
    const drop = () => { from = null; };
    canvas.setAttribute('aria-hidden', 'true');
    canvas.onpointerdown = e => { from = { x: e.clientX, y: e.clientY }; isDragged = false; };
    canvas.onpointermove = e => {
        if (!from) return;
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
    canvas.onclick = e => { if (isDragged) { e.stopPropagation(); e.preventDefault(); } }; // a tap on the drawing has a meaning of its own, and a turn isn't one
    canvas.addEventListener('webglcontextlost', () => { stages.splice(stages.indexOf(self), 1); canvas.parentElement?.classList.remove('is-deep'); canvas.remove(); });
    self.take = number => {
        if (move === MOVES[number]) return;
        move = MOVES[number];
        scene.take(move.movement);
        scene.glow = move.marks;
        [scene.round, scene.high] = move.best;
        scene.target = [0, move.middle ?? 66, 0];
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
        if (!width || !height || (document.querySelector('.large') && !canvas.closest('.large'))) return; // the large screen covers the page
        if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) scene.size(width, height, ratio);
        scene.zoom = Math.min(1, width / height / 0.72 / (move.near ? 2 : 1)) * (move.near ?? 1);
        scene.prepare();
        if (!from && now - self.turnedAt > REST) {
            const { best, sway, front = 0 } = move, side = chosen === 'above' && move.near ? [-90 - front, 62] : VIEWS[chosen]; // a long body is seen across
            const [round, high] = side ? [side[0] + front, side[1]] : [best[0] + (calm.matches ? 0 : sway * Math.sin(now / SWAY * 2 * Math.PI)), best[1]];
            const part = calm.matches ? 1 : 1 - Math.exp(-4 * step), way = ((round - scene.round) % 360 + 540) % 360 - 180;
            scene.round += way * part;
            scene.high += (high - scene.high) * part;
        }
        // A new part of the workout begins its drawing from the beginning. The figure goes there from where it is, and doesn't jump.
        const now3d = self.isHeld ? 1 : move.at(self.svg.getCurrentTime());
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
    const free = stages.find(s => !s.canvas.isConnected) ?? stage(number);
    free.take(number);
    free.svg = box.querySelector('svg');
    free.isHeld = box.classList.contains('is-still');
    box.append(free.canvas);
    box.classList.add('is-deep');
    free.start();
}
