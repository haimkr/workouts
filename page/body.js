// A drawn body, from the front and from the back, on which a part is chosen. Our own drawing: the right half is written, and the left is its mirror.
import { el, t } from './ui.js';

const SHAPE = '<path d="M100 56h10l2 11c6 5 14 8 24 10 12 2 18 12 19 25l5 34c5 18 10 38 12 60 3 10 3 20 0 27-3 4-9 3-10-2l-4-24c-6-18-12-38-15-59l-7-27c-1 18-6 34-6 52 2 12 6 20 8 34 3 24 2 50-4 90 5 16 4 36-3 58l-2 27c4 5 8 10 6 14-1 3-20 3-23 1l1-42c-5-22-6-40-2-59-5-24-10-48-11-72z"/>';
const HEAD = '<ellipse cx="100" cy="33" rx="17" ry="22"/>';
const ARMS = {
    shoulders: '<path d="M127 77c14-1 26 8 27 27-8 0-15-4-19-12z"/>',
    forearm: '<path d="M148 146c4 3 10 2 13 0 6 16 9 32 10 48l-8 2c-6-16-13-34-15-50z"/>',
};
const FRONT = {
    ...ARMS,
    chest: '<path d="M101 85c11-6 25-5 33 7 2 12-6 22-20 22-7 0-12-2-13-6z"/>',
    frontarm: '<path d="M139 105c5 3 10 4 15 3 5 12 6 24 5 33-5 4-11 2-13-4z"/>',
    belly: '<path d="M101 117h11c5 1 6 6 6 14 0 28-4 54-10 72l-7 5z"/>',
    sides: '<path d="M121 118c6-3 11-6 15-10 0 20-6 36-7 54 1 11 3 20 5 28l-18 5c5-24 6-52 5-77z"/>',
    hipfront: '<path d="M113 200l22-6c2 7 3 13 3 19l-20 6c-6-3-10-6-12-8z"/>',
    thighfront: '<path d="M119 222l19-6c3 24 1 48-6 69h-16c-4-22-3-44 3-63z"/>',
    innerthigh: '<path d="M102 213l14 9c-5 18-5 35-3 53-6-14-10-38-11-62z"/>',
    feet: '<path d="M114 374h13c3 6 7 10 6 14-4 2-16 2-20 1z"/>',
};
const BACK = {
    ...ARMS,
    upperback: '<path d="M101 63c6 8 15 13 26 15 7 9 10 20 9 32-4 17-12 31-24 39l-11-8z"/>',
    backarm: '<path d="M139 105c5 3 10 4 15 3 5 12 6 24 5 33-5 4-11 2-13-4z"/>',
    lowerback: '<path d="M101 146l11 8c7-3 12-8 17-14 0 14 0 26 2 39-12 1-22 5-30 11z"/>',
    hipside: '<path d="M125 183c5-1 8-1 9 1 4 9 5 19 4 29-7-5-12-16-13-30z"/>',
    buttocks: '<path d="M101 195c6-7 13-11 21-11 2 14 8 26 16 33 0 11-9 18-22 18-9 0-14-4-15-9z"/>',
    thighback: '<path d="M105 236c12 6 25 4 33-7 2 20 0 38-6 57h-19c-6-17-8-33-8-50z"/>',
    calves: '<path d="M113 295c6-5 14-5 20 0 5 16 3 34-3 52h-15c-5-18-6-36-2-52z"/>',
};
const LINES = { belly: '<path d="M102 137h16M102 156h15M102 175h13"/>', upperback: '<path d="M101 104c12 6 24 8 35 5"/>' };

const both = markup => `${markup}<g transform="matrix(-1 0 0 1 200 0)">${markup}</g>`;
const side = (name, parts, chosen) => {
    const picture = el('div', { class: 'body-side' });
    picture.innerHTML = `<svg viewBox="22 6 156 390" aria-hidden="true"><g class="body">${HEAD}${both(SHAPE)}</g>${Object.entries(parts).map(([part, markup]) =>
        `<g data-part="${part}"${part === chosen ? ' class="is-chosen"' : ''}>${both(markup + (LINES[part] ? `<g class="lines">${LINES[part]}</g>` : ''))}</g>`).join('')}</svg>`;
    picture.append(el('span', { class: 'small muted' }, t(name)));
    return picture;
};

/** All the parts, in the order of the body. */
export const PARTS = [...new Set([...Object.keys(FRONT), ...Object.keys(BACK)])];

/** The two pictures. Small parts are hard to hit, and not everybody sees a picture, so a list of names always stands beside it. */
export const body = (chosen, choose) => el('div', {
    class: 'body-choice', onclick: e => {
        const part = e.target.closest('[data-part]')?.dataset.part;
        if (part) {
            choose(part === chosen ? '' : part);
        }
    },
}, side('bodyFront', FRONT, chosen), side('bodyBack', BACK, chosen));
