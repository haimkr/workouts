// What the pages share: texts, elements, an exercise, and what is kept in this browser.
import data from './data.js';

// ---- what is kept in this browser (other pages may share the same storage, so the keys have a prefix) ----

export function load(key) {
    try {
        return localStorage.getItem('workouts.' + key);
    } catch {
        return null;
    }
}

export function save(key, value) {
    try {
        localStorage.setItem('workouts.' + key, value);
        return true;
    } catch {
        return false; // only this visit has it then
    }
}

export let language = 'he';
export function setLanguage(value) {
    language = value;
}

// ---- small helpers ----

export const say = (text, ...values) => text[language].replace(/\{(\d)\}/g, (_, i) => values[i]);
export const t = (key, ...values) => say(data.texts[key], ...values);
export const nameOf = number => say(data.exercises[number].name);

/** Texts go in as text only. The one place that takes markup is drawing(). */
export function el(tag, properties = {}, ...children) {
    const element = document.createElement(tag);
    for (const [key, value] of Object.entries(properties)) {
        if (key.startsWith('on')) {
            element.addEventListener(key.slice(2), value);
        } else if (value !== null && value !== false) {
            element.setAttribute(key, value === true ? '' : value);
        }
    }
    element.append(...children.filter(c => c !== null));
    return element;
}

/** The drawing of an exercise, from our own data only: never from a link. */
export function drawing(number, isStill) {
    const box = el('div', { class: isStill ? 'drawing is-still' : 'drawing' });
    box.innerHTML = data.exercises[number].svg;
    for (const word of box.querySelectorAll('[data-word]')) {
        word.prepend(say(data.moves[word.dataset.word]));
    }
    return box;
}

export function announce(text) {
    document.getElementById('say').textContent = text;
}

let tabs = 0;

/** All about an exercise, in tabs: how to do it, why and for whom, easier or harder. */
export function about(exercise) {
    const id = `about-${++tabs}`;
    const line = (key, text) => text ? el('p', {}, el('strong', {}, t(key)), ' ', say(text)) : null;
    const parts = [
        ['how', el('ol', {}, ...exercise.how.map(step => el('li', {}, say(step)))), line('watch', exercise.watch)],
        ['whyWho', line('why', exercise.why), line('who', exercise.who)],
        ['change', line('easier', exercise.makeEasier), line('harder', exercise.makeHarder)],
    ];
    const buttons = parts.map(([key], i) => el('button', { type: 'button', role: 'tab', id: `${id}-tab${i}`, 'aria-controls': `${id}-part${i}`, onclick: () => choose(i) }, t(key)));
    const panels = parts.map(([, ...content], i) => el('div', { role: 'tabpanel', id: `${id}-part${i}`, 'aria-labelledby': `${id}-tab${i}` }, ...content));
    const choose = chosen => buttons.forEach((button, i) => {
        button.setAttribute('aria-selected', String(i === chosen));
        button.tabIndex = i === chosen ? 0 : -1;
        panels[i].hidden = i !== chosen;
    });
    const list = el('div', {
        class: 'tabs', role: 'tablist', onkeydown: e => {
            const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
            if (step) {
                const at = buttons.indexOf(document.activeElement);
                const next = (at + (language === 'he' ? step : -step) + buttons.length) % buttons.length;
                choose(next);
                buttons[next].focus();
            }
        },
    }, ...buttons);
    choose(0);
    return el('div', { class: 'about' }, list, ...panels);
}

/** An exercise that opens. Only an open one has a drawing: thirty moving ones at once would tire a phone. */
export function exerciseCard(number, title, extra = null) {
    const exercise = data.exercises[number];
    const more = el('details', {
        class: 'card', ontoggle: () => {
            more.querySelector('.drawing')?.remove();
            if (more.open) {
                more.querySelector('summary').after(drawing(number, false));
            }
        },
    },
        el('summary', {}, el('strong', {}, title), ' ',
            el('span', { class: 'stars', role: 'img', 'aria-label': t('difficulty', exercise.level) }, '★'.repeat(exercise.level)), extra),
        exercise.notRecommended ? el('p', {}, el('strong', {}, t('notRecommended')), ' ', say(exercise.notRecommended)) : null,
        about(exercise));
    return more;
}
