// A workout on a large screen: one figure, one clock, and nothing small. It is over a workout that runs, for a phone that shows its screen on a television;
// and what it shows depends only on the time in the workout, so tools/video/make.mjs can make a video of it, picture by picture.
import data from './data.js';
import { hintAt, minutes, place, view } from './clock.js';
import { drawing, el, nameOf, placeText, putHint, say, t } from './ui.js';

/**
 * @param {object[]} parts of the workout, from timeline() or as makeTrack() made them longer.
 * @returns {{box: HTMLElement, show: function(number, boolean=): void}} show() takes the time in the workout, in milliseconds, whether it is paused, and whether the figure stands: also when the count of a routine moves it.
 * Without that the drawing stands exactly where it is at this time; with it, it moves by itself.
 */
export function tvScreen(workout, parts) {
    const [title, where, phase, name, clock, coming, ways, hint, picture] = ['p', 'p', 'p', 'h1', 'p', 'p', 'div', 'p', 'div'].map(tag => el(tag));
    phase.className = 'tv-phase';
    clock.className = 'tv-clock';
    clock.dir = 'ltr';
    picture.className = 'tv-picture';
    coming.className = 'tv-coming';
    hint.className = 'tv-hint';
    ways.className = 'tv-ways';
    title.textContent = workout.name ?? t('defaultName');
    const works = parts.filter(p => p.part === 'work');
    const progress = el('div', { class: 'progress' }, ...works.map(() => el('span')));
    const box = el('main', { class: 'tv' },
        el('div', { class: 'tv-top' }, title, where), picture, el('div', { class: 'tv-words' }, phase, name, clock, coming, ways), hint, progress);
    let shown = -1;
    let svg = null;

    const show = (ms, isPaused, isStopped = isPaused) => {
        const state = place(parts, ms, { status: 'running', skipped: 0 });
        const isOver = state.status === 'over';
        const v = view(parts, state);
        const done = parts.slice(0, state.index).filter(p => p.part === 'work').length + (isOver ? 1 : 0);
        box.dataset.part = isPaused ? 'paused' : isOver ? 'work' : v.side === 'turn' ? 'rest' : v.side === 2 ? 'side2' : v.part;
        where.textContent = placeText(workout, v.round, v.at);
        phase.textContent = isPaused ? t('paused') : isOver ? '' : v.side ? t('side' + v.side) : t(v.part);
        name.textContent = isOver ? t('finished', works.length, minutes(parts)) : v.part === 'work' ? nameOf(v.exercise) : t('next', nameOf(v.exercise));
        clock.textContent = isOver ? '' : String(v.left);
        coming.textContent = v.next && !isOver ? t('next', nameOf(v.next)) : '';
        putHint(hint, isOver ? null : hintAt(data.exercises[v.exercise], v, state.elapsed, true), isPaused !== undefined);
        [...progress.children].forEach((bar, i) => { bar.className = i < done ? 'is-done' : i === done ? 'is-now' : ''; });
        if (state.index !== shown) {
            picture.replaceChildren(drawing(v.exercise, data.exercises[v.exercise].isHeld && v.part === 'work'));
            svg = picture.querySelector('svg');
            const { makeEasier, makeHarder } = data.exercises[v.exercise];
            ways.replaceChildren(...[['easier', makeEasier], ['harder', makeHarder]].filter(w => w[1]).map(([label, text]) => el('p', {}, el('strong', {}, t(label)), ' ', say(text))));
            shown = state.index;
        }
        if (isPaused !== undefined) {
            svg.animationsPaused() !== isStopped && (isStopped ? svg.pauseAnimations() : svg.unpauseAnimations());
            return;
        }
        svg.pauseAnimations();
        svg.setCurrentTime(state.elapsed / 1000);
    };
    return { box, show };
}
