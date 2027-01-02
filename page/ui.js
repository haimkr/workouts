// What the pages share: texts, elements, an exercise, and what is kept in this browser.
import data from './data.js';
import { FLAGS } from './gift.js';
import { choosePictures, movingPicture } from './moving.js';
import { countedAt } from './order.js';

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
/** A field that filters while it is written in. */
export function searchBox(text, change, what) {
    return el('label', { class: 'search' }, el('span', { class: 'only-heard' }, t(what)),
        el('input', { type: 'search', value: text, maxlength: 60, placeholder: t(what), autocomplete: 'off', enterkeyhint: 'search', oninput: e => change(e.target.value), onkeydown: e => e.key === 'Enter' && e.target.blur() }));
}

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

/** The exercises that have a figure in three dimensions (deep3d.js), and how it can be seen; the last one is the flat drawing. */
const IN_3D = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175], VIEWS = ['smart', 'front', 'side', 'back', 'above', 'flat'];
const hasMarks = () => load('muscles') !== 'no';
let given = null; // the figure of a link with a greeting, until the person chooses one
const figureNow = () => (given ?? load('figure')) === 'woman' ? 'woman' : 'man';
const viewNow = () => VIEWS.includes(load('view')) ? load('view') : VIEWS[0];

/** A drawing on which one looks while training or learning: in three dimensions where there is such a figure. Until it is ready the place is empty, so one doesn't turn into the other; where it doesn't work, or takes too long, the flat one is seen. */
export function moving(number, isStill) {
    const box = drawing(number, isStill);
    if (IN_3D.includes(number)) {
        box.dataset.deep = number;
        if (viewNow() !== 'flat') {
            box.classList.add('is-waiting');
            setTimeout(() => box.classList.remove('is-waiting'), 4000);
        }
        deepen(box);
    }
    return box;
}

let greeting = null, hasFlowers = false;
/** What is written on the shirts of the figures, which figure shows it, when a link says so, and whether it has flowers on the head. */
export function greet(words, figure = null, flowers = false) {
    if (String(words) !== String(greeting)) {
        given = figure; // the page may be drawn again after another one was chosen
    }
    [greeting, hasFlowers] = [words, flowers];
    showBehind();
}

/** The figure behind the page is the one that is chosen. */
const showBehind = () => ['man', 'woman'].forEach(name => document.documentElement.classList.toggle('is-' + name, name === figureNow()));

async function deepen(box) {
    if (viewNow() === 'flat' || box.classList.contains('is-deep')) return;
    try {
        const figure = await import('./deep3d.js');
        await (greeting ? figure.greet(greeting, hasFlowers) : figure.greet(FLAGS?.[language], false, true)); // a greeting keeps its own words, on a plain shirt
        await figure.choose(figureNow());
        figure.look(viewNow());
        figure.mark(hasMarks());
        box.isConnected && !box.classList.contains('is-deep') && viewNow() !== 'flat' && figure.deepen(box, Number(box.dataset.deep), data.exercises[box.dataset.deep].main);
    } catch (error) {
        console.warn(error);
    }
    box.classList.remove('is-waiting', 'is-changing');
}

function chooseView(name) {
    save('view', name);
    document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
    document.querySelectorAll('.look :is(.marks, .figure)').forEach(b => { b.disabled = name === 'flat'; });
    for (const box of document.querySelectorAll('[data-deep]')) {
        if (name === 'flat') {
            box.classList.remove('is-deep');
            box.querySelector('canvas')?.remove();
        } else {
            deepen(box);
        }
    }
    name !== 'flat' && import('./deep3d.js').then(figure => figure.look(name), () => {});
}

/** The working muscles in orange, or the figure without them. Like the view, one choice for all the exercises. */
function marksButton() {
    return el('button', {
        type: 'button', class: 'marks', 'aria-pressed': String(hasMarks()), onclick: () => {
            const isOn = !hasMarks();
            save('muscles', isOn ? 'yes' : 'no');
            document.querySelectorAll('.marks').forEach(b => b.setAttribute('aria-pressed', String(isOn)));
            import('./deep3d.js').then(figure => figure.mark(isOn), () => {});
        },
    }, t('view3dMuscles'));
}

/** The man or the woman, one choice for all the exercises. */
const figureButtons = () => ['man', 'woman'].map(name => el('button', {
    type: 'button', class: 'figure', 'data-figure': name, 'aria-pressed': String(name === figureNow()), onclick: () => {
        given = null;
        save('figure', name);
        choosePictures(name);
        showBehind();
        document.querySelectorAll('[data-figure]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.figure === name)));
        import('./deep3d.js').then(figure => figure.choose(name)).then(() => [...document.querySelectorAll('[data-deep]')].reverse().forEach(deepen), () => {}); // first the one that is on top
    },
}, t('view3d-' + name)));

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
    choosePictures(figureNow());
    viewNow() !== 'flat' && movingPicture(box, number);
    return box;
}

const ICONS = {
    wand: '<path d="M5 19L15 9M17 3v4M15 5h4M8 4v3M6.500 5.500h3M19 12v3M17.500 13.500h3"/>',
    today: '<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>',
    ready: '<path d="M8 12h8M5 8v8M8 6v12M16 6v12M19 8v8"/>',
    mine: '<path d="M7 4h10v16l-5-4-5 4z"/>',
    like: '<path d="M12 19.5C5.5 14.8 3.5 11.8 3.5 8.8A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 8.5 1.5c0 3-2 6-8.5 10.7z"/>',
    share: '<path d="M8.6 10.7l6.8-4M8.6 13.3l6.8 4"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.2" r="3"/><circle cx="18" cy="18.8" r="3"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    make: '<path d="M12 5v14M5 12h14"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    gear: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2.2"/><path d="M18.2 12L20.8 12M16.4 16.4L18.2 18.2M12 18.2L12 20.8M7.6 16.4L5.8 18.2M5.8 12L3.2 12M7.6 7.6L5.8 5.8M12 5.8L12 3.2M16.4 7.6L18.2 5.8"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    body: '<circle cx="12" cy="5" r="2.3"/><path d="M6.5 10.5h11M12 9.5v5M12 14.5l-3 6M12 14.5l3 6"/>',
    paper: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6"/>',
    write: '<path d="M5 5h14v10.5h-7.5L7.5 19.5v-4H5zM8.5 8.8h7M8.5 11.8h4.5"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4M9 17.5c0-2.4-3-3.6-3-7.5a6 6 0 0 1 12 0c0 3.9-3 5.1-3 7.5z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2.2 2.2 0 0 0 4 0"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.3 9.4a2.8 2.8 0 1 1 4.2 2.4c-1 .6-1.5 1.1-1.5 2.2M12 17.2v.1"/>',
    uncounted: '<path d="M4 7l3.5-2.5v15M12 8a4 4 0 1 1 7.2 2.6L12 19.5h8.5"/><path class="cross" d="M1.5 3.5l21 17M22.5 3.5l-21 17"/>',
    skip: '<path d="M6 6.5v11l8.5-5.5zM18 6.5v11"/>',
    song: '<path d="M9.5 17.5V6.5l9-2v11"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="16" cy="15.5" r="2.5"/>',
    tv: '<path d="M4 5.5h16v11H4zM9 20h6"/>',
    stop: '<path d="M7 7h10v10H7z"/>',
    sound: '<path d="M4 10v4h4l5 4V6l-5 4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
};

export function icon(name) {
    const box = el('span', { class: 'icon', 'aria-hidden': 'true' });
    box.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[name]}</svg>`;
    return box;
}

/** A small box over the page. It closes when the page under it changes. */
export function openBox(title, ...content) {
    const close = () => box.close();
    const id = `box-${++tabs}`;
    const box = el('dialog', {
        class: 'sheet', 'aria-labelledby': id, onclick: e => e.target === box && close(), // beside it
        onclose: () => {
            removeEventListener('hashchange', close);
            box.remove();
        },
    }, el('div', { class: 'sheet-inside' },
        el('div', { class: 'sheet-top' }, el('h2', { id }, title), el('button', { type: 'button', class: 'plain', 'aria-label': t('close'), onclick: close }, icon('close'))),
        ...content));
    document.body.append(box);
    addEventListener('hashchange', close);
    box.showModal();
    return box;
}

export function announce(text) {
    document.getElementById('say').textContent = text;
}

/** The parts of the body in the small picture: from the front in the left figure, from the back in the right one. Both sides are alike, so most are drawn once and mirrored. */
const SIDE_PARTS = {
    shoulders: '<path d="M15.5 27.5h.1M44.5 27.5h.1M75.5 27.5h.1M104.5 27.5h.1" stroke-width="9"/>',
    chest: '<path d="M23 32.5h3" stroke-width="8"/>',
    frontarm: '<path d="M13.3 34l-1.5 8" stroke-width="5.5"/>',
    backarm: '<path d="M73.3 34l-1.5 8" stroke-width="5.5"/>',
    forearm: '<path d="M10 49l-1.5 9M50 49l1.5 9M70 49l-1.5 9M110 49l1.5 9" stroke-width="5"/>',
    belly: '<path d="M27.7 42v14" stroke-width="5"/>',
    sides: '<path d="M21.5 42l.3 13" stroke-width="3.5"/>',
    hipfront: '<path d="M21.5 62l4 4.5" stroke-width="5"/>',
    hipside: '<path d="M79.5 60l-.3 4" stroke-width="4.5"/>',
    buttocks: '<path d="M85.6 64.5v1.5" stroke-width="8.5"/>',
    thighfront: '<path d="M24 73l-.4 14" stroke-width="7"/>',
    thighback: '<path d="M84 76l-.4 12" stroke-width="7"/>',
    upperback: '<path d="M82.5 29l4.5 11" stroke-width="7"/>',
    lowerback: '<path d="M87.6 48v7" stroke-width="4.5"/>',
    calves: '<path d="M83.4 99v7" stroke-width="7"/>',
    innerthigh: '<path d="M27.3 72l-.8 11" stroke-width="3.5"/>',
    feet: '<path d="M23.3 119l-2.5 3" stroke-width="6"/>',
};
const FIGURE = '<circle cx="30" cy="11" r="8"/><path d="M17.5 26.5h25L39 46l2 17H19l2-17z" stroke-width="6"/><path d="M15 28l-4 18-2.5 15M45 28l4 18 2.5 15" stroke-width="7"/><path d="M24.5 66l-1 26v26l-2 4M35.5 66l1 26v26l2 4" stroke-width="9.5"/>';

/** Where the exercise is felt: the front and the back of the body, and the same in words. */
function muscles({ main, also }) {
    if (main.length === 0) {
        return null;
    }
    const picture = el('div', { class: 'body-map', 'aria-hidden': 'true' });
    const both = part => ['shoulders', 'forearm'].includes(part) ? SIDE_PARTS[part] : SIDE_PARTS[part] + `<g transform="translate(${/M(7|8)/.test(SIDE_PARTS[part]) ? 180 : 60})scale(-1 1)">${SIDE_PARTS[part]}</g>`;
    picture.innerHTML = `<svg viewBox="0 0 120 126"><g class="body">${FIGURE}<g transform="translate(60)">${FIGURE}</g></g>${[...also.map(p => [p, 'helps']), ...main.map(p => [p, 'works'])].map(([p, css]) => `<g class="${css}">${both(p)}</g>`).join('')}</svg>`;
    const words = (key, list) => list.length > 0 ? el('p', {}, el('strong', {}, t(key)), ' ', list.map(p => t(`part-${p}`)).join(', ')) : null;
    return el('div', { class: 'muscles' }, picture, el('div', {}, words('musclesMain', main), words('musclesAlso', also)));
}

let tabs = 0;

const viewButtons = names => names.map(name => el('button', { type: 'button', 'data-view': name, 'aria-pressed': String(name === viewNow()), onclick: () => chooseView(name) }, t('view3d-' + name)));

/** The figure alone on the whole screen, before a workout: turned with one finger, brought nearer with two, and stopped. */
function openFull(number) {
    const picture = el('div', { class: 'full3d-picture' }), close = () => box.close();
    const pause = el('button', {
        type: 'button', onclick: () => {
            const svg = picture.querySelector('svg'), isPaused = svg.animationsPaused();
            isPaused ? svg.unpauseAnimations() : svg.pauseAnimations();
            pause.textContent = t(isPaused ? 'view3dStop' : 'view3dMove');
        },
    }, t('view3dStop'));
    const box = el('dialog', {
        class: 'full3d', 'aria-label': nameOf(number), onclose: () => {
            removeEventListener('hashchange', close);
            box.remove();
        },
    }, el('div', { class: 'sheet-top' }, el('h2', {}, nameOf(number)), el('button', { type: 'button', class: 'plain', 'aria-label': t('close'), onclick: close }, icon('close'))),
        picture, el('p', { class: 'small' }, t('view3dFullHint')), el('div', { class: 'buttons' }, pause, lookButton(number, true)));
    document.body.append(box);
    addEventListener('hashchange', close);
    box.showModal();
    picture.append(moving(number, false));
}

/** The drawing over an explanation. A figure in three dimensions has the way to the whole screen in one corner and the gear in the other. */
export function explained(number) {
    const box = moving(number, false);
    if (IN_3D.includes(number)) box.append(lookButton(number), el('button', { type: 'button', class: 'plain to-full', 'aria-label': t('view3dFull'), title: t('view3dFull'), onclick: () => openFull(number) }, icon('full')));
    return box;
}

/** How the figure is seen: the man or the woman, the muscles and the side. It is low on the screen, so that the figure over it shows each choice at once. */
function openLook() {
    const close = () => box.close(), more = [marksButton(), ...figureButtons()];
    more.forEach(b => { b.disabled = viewNow() === 'flat'; }); // that drawing has one figure, and always the marks
    const [marks, ...figures] = more;
    const box = el('dialog', {
        class: 'sheet look', 'aria-labelledby': 'look-title', onclick: e => e.target === box && close(), onclose: () => {
            removeEventListener('hashchange', close);
            box.remove();
        },
    }, el('div', { class: 'sheet-inside' },
        el('div', { class: 'sheet-top' }, el('h2', { id: 'look-title' }, t('look3d')), el('button', { type: 'button', class: 'plain', 'aria-label': t('close'), onclick: close }, icon('close'))),
        el('div', { class: 'buttons' }, ...figures, marks), el('p', { class: 'small muted' }, t('view3dHint')), el('div', { class: 'buttons' }, ...viewButtons(VIEWS)), el('p', { class: 'small' }, t('look3dForAll'))));
    document.body.append(box);
    addEventListener('hashchange', close);
    box.showModal();
}

/** The gear that opens it, for an exercise that has a figure in three dimensions: alone in the corner of a picture, or with words. */
export const lookButton = (number, hasWords = false) => IN_3D.includes(number)
    ? el('button', { type: 'button', class: hasWords ? 'to-look' : 'plain to-look is-corner', 'aria-label': t('look3d'), title: t('look3d'), onclick: openLook }, icon('gear'), hasWords ? t('look3d') : null) : null;

/** All about an exercise, in tabs: how to do it, why and for whom, easier or harder. */
export function about(exercise) {
    const id = `about-${++tabs}`;
    const line = (key, text) => text ? el('p', {}, el('strong', {}, t(key)), ' ', say(text)) : null;
    const parts = [
        ['how', el('ol', {}, ...exercise.how.map(step => el('li', {}, say(step)))), line('watch', exercise.watch), line('feet', exercise.feet), muscles(exercise)],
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

/** What it needs, a small tag for each thing. */
export const needTags = needs => needs.length === 0 ? null : el('span', { class: 'tags' }, ...needs.map(n => el('span', { class: 'tag' }, t('needs-' + n))));

/**
 * Equipment as tags to mark, as many as one wants, and two buttons that mark all or none.
 * @param {Set} marked is changed here.
 */
export function equipment(title, kinds, marked, changed) {
    const boxes = kinds.map(kind => el('input', { type: 'checkbox', value: kind, checked: marked.has(kind), onchange: e => { e.target.checked ? marked.add(kind) : marked.delete(kind); update(); } }));
    const mark = isWanted => {
        boxes.forEach(box => { box.checked = isWanted; });
        kinds.forEach(kind => isWanted ? marked.add(kind) : marked.delete(kind));
        update();
    };
    const all = el('button', { type: 'button', class: 'plain', onclick: () => mark(true) }, t('markAll'));
    const none = el('button', { type: 'button', class: 'plain', onclick: () => mark(false) }, t('clear'));
    const show = () => {
        all.disabled = boxes.every(box => box.checked);
        none.disabled = !boxes.some(box => box.checked);
    };
    const update = () => { show(); changed(); };
    show();
    return el('fieldset', { class: 'gear' }, el('legend', {}, title),
        el('div', { class: 'mark' }, all, none),
        ...boxes.map((box, i) => el('label', {}, box, el('span', {}, t('needs-' + kinds[i])))));
}

/** An exercise that opens. Only an open one has a drawing: thirty moving ones at once would tire a phone. */
export function exerciseCard(number, title, extra = '', more = null, mark = null) {
    const exercise = data.exercises[number];
    const card = el('details', {
        class: 'card exercise', ontoggle: () => {
            card.querySelector('.drawing')?.remove();
            if (card.open) {
                document.querySelector('.pause[aria-pressed="false"]')?.click(); // one moves at a time
                card.querySelector('summary').after(explained(number));
            }
        },
    },
        el('summary', {}, still(number), el('span', {}, el('strong', {}, title), ' ',
            el('span', { class: 'stars', role: 'img', 'aria-label': t('difficulty', exercise.level) }, '★'.repeat(exercise.level)),
            extra ? el('span', { class: 'facts' }, extra) : null, mark ? el('span', { class: 'tags' }, el('span', { class: 'tag is-warm' }, mark)) : null, needTags(exercise.needs))),
        exercise.notRecommended ? el('p', {}, el('strong', {}, t('notRecommended')), ' ', say(exercise.notRecommended)) : null,
        about(exercise), more);
    return card;
}

/** Where a workout is now, in the same count of exercises as before it starts. The round only when there is more than one. */
/** Another sentence takes the place of the one before it, and comes in from the side when the screen moves by itself. */
export function putHint(place, hint, moves) {
    const words = hint ? [hint.label && t(hint.label), say(hint.text)].filter(x => x).join(' ') : '';
    if (place.textContent !== words) {
        place.replaceChildren(el('span', { class: moves ? 'is-new' : null }, words));
    }
}

export function placeText(workout, round, at) {
    const { exercise, exercises, time, times } = countedAt(workout.steps, at);
    return [workout.rounds > 1 ? t('place', round, workout.rounds, exercise, exercises) : t('exerciseCount', exercise, exercises), times > 1 ? t('setOf', time, times) : null].filter(x => x).join(' · ');
}
