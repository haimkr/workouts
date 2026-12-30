// The small pictures of the figure in three dimensions, in the lists. Only the one nearest to the middle of the screen moves, and only while nothing larger does.
import strips, { folder } from './strips.js';

/** By figure and number: the whole name, how many frames, and how much of its height the figure takes. */
const STRIPS = new Map(strips.map(name => { const [who, number, frames, high] = name.split('-'); return [`${who}-${number}`, { name, frames: Number(frames), high: Number(high) }]; }));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), near = new Set();
let figure = 'man', now = null, began = 0, isRunning = false, moves = null;

/** Puts the picture into its place; the drawing under it is seen until it is here, and where it can't come. */
function fill(box) {
    const name = `${figure}-${box.dataset.number}`, { frames, name: file } = STRIPS.get(name), address = new URL(`../${folder}/${file}.webp`, import.meta.url).href;
    if (box.dataset.name === name) return;
    box.dataset.name = name;
    const picture = new Image();
    picture.onload = () => {
        if (box.dataset.name !== name) return;
        box.style.backgroundImage = `url("${address}")`;
        box.style.backgroundSize = `${100 * frames}% 100%`;
        put(box, 1);
        box.parentElement.classList.add('has-picture');
    };
    picture.src = address;
}

/** The place in the movement, from 0 to 1. */
function put(box, t) {
    const last = STRIPS.get(box.dataset.name).frames - 1;
    box.style.backgroundPositionX = `${100 * Math.round(t * last) / last}%`;
}

const seen = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
        near[isIntersecting ? 'add' : 'delete'](target);
        isIntersecting && fill(target);
    }
    if (!isRunning && near.size > 0 && !calm.matches) {
        isRunning = true;
        moves ??= import('./moves3d.js');
        moves.then(({ MOVES, when }) => step(MOVES, when), () => { });
    }
}, { rootMargin: '150px' });

/** Something larger moves, or is over the list. */
const isBusy = () => document.hidden || document.querySelector('.stages, .exercise[open], dialog[open], .player');

function step(MOVES, when) {
    near.forEach(box => box.isConnected || near.delete(box));
    if (near.size === 0) {
        isRunning = false;
        now = null;
        return;
    }
    let next = null, least = Infinity;
    if (!isBusy()) {
        for (const box of near) {
            const { top, bottom } = box.getBoundingClientRect(), far = Math.abs((top + bottom) / 2 - innerHeight * 0.45);
            if (top > 0 && bottom < innerHeight && far < least && box.parentElement.classList.contains('has-picture')) [next, least] = [box, far];
        }
    }
    if (next !== now) {
        now?.dataset.name && put(now, 1);
        [now, began] = [next, performance.now()];
    }
    now && put(now, when(MOVES[now.dataset.number], (performance.now() - began) / 1000));
    setTimeout(() => requestAnimationFrame(() => step(MOVES, when)), 45);
}

/** Puts a small picture over the flat drawing in this box, if the exercise has one. Who lies takes little height, so the box is low. */
export function movingPicture(still, number) {
    if (!STRIPS.has(`man-${number}`)) return;
    const box = document.createElement('span');
    box.className = 'picture';
    box.dataset.number = number;
    still.classList.add('is-moving');
    still.style.aspectRatio = 100 / Math.max(50, ...['man', 'woman'].map(who => STRIPS.get(`${who}-${number}`).high));
    still.append(box);
    seen.observe(box);
}

/** The man or the woman, in all of them. */
export function choosePictures(name) {
    figure = name;
    near.forEach(fill);
}
