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

/** The still drawing alone, small, for a list. */
export function still(number) {
    const box = drawing(number, true);
    box.className = 'still is-still';
    box.setAttribute('aria-hidden', 'true');
    box.querySelector('.ex-move').remove();
    const svg = box.querySelector('svg');
    if (svg.viewBox.baseVal.width > 200) {
        svg.setAttribute('viewBox', '0 -30 200 192'); // the second figure is outside it: two are too small here
    }
    return box;
}

const ICONS = {
    today: '<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>',
    ready: '<path d="M8 12h8M5 8v8M8 6v12M16 6v12M19 8v8"/>',
    mine: '<path d="M7 4h10v16l-5-4-5 4z"/>',
    share: '<path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.2" r="3"/><circle cx="18" cy="18.8" r="3"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    stop: '<path d="M7 7h10v10H7z"/>',
    sound: '<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
};

export function icon(name) {
    const box = el('span', { class: 'icon', 'aria-hidden': 'true' });
    box.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`;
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
export function exerciseCard(number, title, extra = '') {
    const exercise = data.exercises[number];
    const more = el('details', {
        class: 'card exercise', ontoggle: () => {
            more.querySelector('.drawing')?.remove();
            if (more.open) {
                document.querySelector('.stage[aria-pressed="false"]')?.click(); // one moves at a time
                more.querySelector('summary').after(drawing(number, false));
            }
        },
    },
        el('summary', {}, still(number), el('span', {}, el('strong', {}, title), ' ',
            el('span', { class: 'stars', role: 'img', 'aria-label': t('difficulty', exercise.level) }, '★'.repeat(exercise.level)),
            el('span', { class: 'facts' }, [extra, exercise.needs.map(n => t('needs-' + n)).join(', ')].filter(x => x).join(' · ')))),
        exercise.notRecommended ? el('p', {}, el('strong', {}, t('notRecommended')), ' ', say(exercise.notRecommended)) : null,
        about(exercise));
    return more;
}
