// The figure in three dimensions, in the place of a flat drawing. It is loaded only when an exercise that has it is shown.
// The flat drawing stays under it, unseen, and is its clock: whoever stops the drawing or moves it with a count does the same to the figure.
import { view } from './view3d.js';
import { kneeLines, squat, squatAt } from './body3d.js';

/** By the number of the exercise: the movement, where it is after so many seconds, and the smart view: the side that shows most, how far it goes to and fro, and dashed lines that show what to watch. */
const MOVES = { 6: { movement: squat, at: squatAt, best: [-52, 9], sway: 26, lines: kneeLines } };
const VIEWS = { front: [0, 6], side: [-90, 5], back: [180, 8], above: [-35, 62] };
const SWAY = 16000, REST = 4000; // milliseconds: once to and fro, and how long a figure that was turned by hand stays so

const stages = [];
let chosen = 'smart';

/** From where the figures are seen from now on: smart, or one of the views. */
export const look = name => { chosen = name; stages.forEach(s => { s.turnedAt = -Infinity; }); };

function stage(number) {
    const { movement, at, best, sway, lines } = MOVES[number], canvas = document.createElement('canvas'), scene = view(canvas, movement, null), calm = matchMedia('(prefers-reduced-motion: reduce)');
    const self = { number, canvas, svg: null, turnedAt: -Infinity };
    let from = null, isDragged = false, last = 0;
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
    scene.lines = lines;
    [scene.round, scene.high] = best;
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
        scene.zoom = Math.min(1, width / height / 0.72);
        scene.figure.prepare();
        if (!from && now - self.turnedAt > REST) {
            const [round, high] = VIEWS[chosen] ?? [best[0] + (calm.matches ? 0 : sway * Math.sin(now / SWAY * 2 * Math.PI)), best[1]];
            const part = calm.matches ? 1 : 1 - Math.exp(-4 * step), way = ((round - scene.round) % 360 + 540) % 360 - 180;
            scene.round += way * part;
            scene.high += (high - scene.high) * part;
        }
        scene.pose(at(self.svg.getCurrentTime()));
        scene.draw();
    };
    self.start = () => { if (!self.isRunning) { self.isRunning = true; requestAnimationFrame(frame); } };
    stages.push(self);
    return self;
}

/** Puts the figure over a flat drawing. A stage whose drawing has left the page is used again. */
export function deepen(box, number) {
    const free = stages.find(s => s.number === number && !s.canvas.isConnected) ?? stage(number);
    free.svg = box.querySelector('svg');
    box.append(free.canvas);
    box.classList.add('is-deep');
    free.start();
}
