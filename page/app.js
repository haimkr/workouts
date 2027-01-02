import data from './data.js';
import { extendProgram, extendWorkout, swap, swapProgram } from './add-to.js';
import { body, PARTS } from './body.js';
import { changeExercises, readCode, renew, tidy, writeCode } from './code.js';
import { begin, beginning, hintAt, minutes, next, place, place as momentOf, timeline, view } from './clock.js';
import { builder } from './build-page.js';
import { challengeCards, challengePage, idOf, isCounting, nextInChallenge, pauseCounting, stopCounting } from './challenge-page.js';
import { choice, count, countOnce, isUncounted, leaveOut } from './count.js';
import { placeInCycle } from './day.js';
import { listOf, readFound, writeFound } from './found.js';
import { FLAGS, newYear, readGift, wordsFor, writeGift } from './gift.js';
import { isScreenKept, keepScreenOn, play, useBells, wakeSound } from './device.js';
import { editor } from './editor.js';
import { afterNotice } from './first.js';
import { add as addDone, parse as parseDone, week } from './log.js';
import { look, LOOKS, wear } from './look.js';
import { inARow, isSet, SECONDS, TIMES, together, warmUpOf } from './order.js';
import { bringPrograms, countOf, fromWeek, isProgram, mark, MOST_PROGRAMS, parsePrograms, place as placeIn, readProgram, workoutAt, writeProgram } from './program.js';
import { programEditor } from './program-editor.js';
import { complete, fits as isNamed, fitsTags, suggest } from './search.js';
import { tvScreen } from './tv.js';
import { installButton, installRow } from './install.js';
import { loadUpdate, lookForUpdate } from './update.js';
import { difficulty } from './difficulty.js';
import { apart, attachedOf, choicesOf, WARM, withWarm } from './warm.js';
import { wavHeader } from './track.js';
import { versionIn } from './version.js';
import videos, { folder as videoFolder } from './videos.js';
import { BEATS, isBeat, momentAt } from './beat.js';
import { bringFile, CALM, canSpeak, genreOf, GENRES, makeTrack, NOT_FOR_HARD, SONGS, stockSongs, titleOf } from './spoken.js';
import { add, bringBack, MOST, parse } from './mine.js';
import { about, announce, drawing, el, equipment, exerciseCard, greet, icon, language, load, explained, lookButton, moving, nameOf, needTags, openBox, putHint, save, say, searchBox, setLanguage, still, placeText, t } from './ui.js';

const app = document.getElementById('app');
const isKnown = number => Object.hasOwn(data.exercises, number);
const changesHalfway = number => data.exercises[number].side === 'halfway';

const oneOf = (value, allowed, otherwise) => allowed.includes(value) ? value : otherwise;
const isDemo = !!globalThis.demoMode && window.top !== window; // the live guide, page/tour, which is in English for now
setLanguage(isDemo ? 'en' : oneOf(load('language'), ['he', 'en'], /^(he|iw)\b/.test(navigator.language) ? 'he' : 'en'));
const LEVELS = ['1', '2', '3', '4', '5'];
let level = oneOf(load('level5') ?? { 2: '3', 3: '4' }[load('level')], LEVELS, '2'); // until 2026-12-28 there were three, under another name
let order = oneOf(load('order'), ['row', 'rounds'], 'row'); // of the ready workouts
let times = oneOf(load('times'), TIMES, 'auto');
let seconds = oneOf(load('seconds'), SECONDS, '45');
let warm = oneOf(load('warm'), WARM, 'none'); // before the ready workouts and those of a program
let goal = oneOf(load('goal') === 'skate' ? 'legs' : load('goal'), /* its name until 2026-12-28 */ Object.keys(data.goals), Object.keys(data.goals)[0]);
const silent = new Set((load('songsOff') ?? 'drive').split(',').filter(name => SONGS.includes(name))); // so a song that is new is heard
const calmOn = new Set((load('calmSongs') ?? CALM).split(',').filter(name => name === CALM || SONGS.includes(name)));
/** In a routine what pushes is marked at first: trance, and club and techno. */
const beatOn = new Set((load('beatSongs') ?? SONGS.filter(name => BEATS[name] && ['trance', 'club'].includes(genreOf(name))).join(',')).split(',').filter(name => SONGS.includes(name)));
/** At least half of it is stretching and rolling: there a fast song isn't wanted, unless a person chooses it. */
const isCalm = workout => workout.steps.filter(s => data.exercises[s.exercise].group === 'Mobility').length * 2 >= workout.steps.length;
/** Only a ready workout says how hard it is. */
const isHard = workout => data.ready.some(r => r.level >= 4 && say(r.name) === workout.name);
const songsFor = workout => isCalm(workout) ? [CALM, ...SONGS] : SONGS.filter(name => !(isHard(workout) && NOT_FOR_HARD.includes(name)) && (!isBeat(workout) || BEATS[name]));
const isHeard = (workout, name) => isCalm(workout) ? calmOn.has(name) : isBeat(workout) ? beatOn.has(name) : !silent.has(name);
function hear(workout, name, isWanted) {
    if (isCalm(workout)) {
        isWanted ? calmOn.add(name) : calmOn.delete(name);
        save('calmSongs', [...calmOn].join(','));
    } else if (isBeat(workout)) {
        isWanted ? beatOn.add(name) : beatOn.delete(name);
        save('beatSongs', [...beatOn].join(','));
    } else {
        isWanted ? silent.delete(name) : silent.add(name);
        save('songsOff', [...silent].join(','));
    }
}
let shift = 0;
let shownDay = '';
let message = null;
let doneMessage = null; // what was said when a workout was finished
let keptMessage = null; // for the page that the address goes to
let running = null; // {parts, state, timer, show}

// ---- the pages ----

const isTimed = workout => workout.steps.every(s => s.unit === 's');
/** Of the workout itself, without a warm-up that was put before it. */
const levelOf = workout => difficulty(apart(workout).workout, n => data.exercises[n].level);
const minutesOf = workout => minutes(timeline(workout, changesHalfway));
/** A ready workout in the order that was chosen, with its name in the language of the page. */
const readyWorkout = (ready, inOrder = order, howMany = times, forSeconds = seconds, before = warm) => {
    const workout = { ...readCode(ready.code, isKnown).workout, name: say(ready.name) };
    return withWarm(inOrder === 'row' && !isBeat(workout) ? inARow(workout, howMany, Number(forSeconds), n => ({ sets: data.exercises[n].sets, hasSides: changesHalfway(n) })) : workout, before, data.exercises);
};
/** The ready workout of a code, in any order. Its name in the code tells which one to compare with. */
function readyOf(code) {
    const { workout } = readCode(code, isKnown);
    const ready = workout && data.ready.find(r => say(r.name) === workout.name);
    return ready && [['rounds', times, seconds], ...TIMES.flatMap(n => SECONDS.map(s => ['row', n, s]))].some(o => writeCode(readyWorkout(ready, ...o, attachedOf(workout))) === code) ? ready : undefined;
}

/** Each exercise a few times in a row, or in rounds. The choice holds for all the ready workouts. */
function orders(ready, before = warm) {
    const plain = readyWorkout(ready, 'rounds', times, seconds, 'none');
    if (isBeat(plain)) {
        return el('p', { class: 'small' }, t('beatHelp'));
    }
    if (isSet(plain)) {
        return null; // it has one order
    }
    const chosen = change => value => {
        change(value);
        if (tidy(location.hash) !== '') {
            history.replaceState(null, '', '#' + greeted(writeCode(readyWorkout(ready, order, times, seconds, before)))); // the address is the workout in sight
        }
    };
    return el('div', { class: 'orders' },
        el('p', { class: 'label' }, t('order')),
        segments('order', t('order'), [['row', t('orderRow')], ['rounds', t('orderRounds')]], order, chosen(v => save('order', order = v))),
        order === 'row' ? segments('times', t('times'), TIMES.map(n => [n, t('times-' + n)]), times, chosen(v => save('times', times = v))) : null,
        order === 'row' && times !== 'auto' ? segments('seconds', t('seconds'), SECONDS.map(s => [s, s === '60' ? t('minute') : t('stepTime', s)]), seconds, chosen(v => save('seconds', seconds = v))) : null,
        el('p', { class: 'small muted' }, t(order !== 'row' ? 'orderRoundsHelp' : times === 'auto' ? 'orderAutoHelp' : 'orderRowHelp')));
}

/** A warm-up before this workout, or none. The choice holds for all the ready workouts and the programs. */
function warmChoice(workout) {
    const choices = choicesOf(workout, data.exercises);
    return choices.length < 2 ? null : el('div', { class: 'orders warm-choice' },
        el('p', { class: 'label' }, t('warmStart')),
        segments('warm', t('warmStart'), choices.map(kind => [kind, t('warm-' + kind)]), attachedOf(workout), kind => {
            save('warm', warm = kind);
            const code = tidy(location.hash);
            if (code !== '' && !isProgram(code)) {
                history.replaceState(null, '', '#' + greeted(writeCode(withWarm(workout, kind, data.exercises)))); // the address is the workout in sight
            }
        }),
        el('p', { class: 'small muted' }, t('warmHelp')));
}

const isBuilding = code => /^build(\.|$)/.test(code);
const isEditing = code => code === 'new' || code.startsWith('edit.');

let gift = null; // {name, code}: a workout that was sent with a greeting
const greeted = code => gift ? writeGift(gift.name, code, gift.isWoman) : code;

function show() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
    shownDay = new Date().toDateString();
    const asked = tidy(location.hash);
    gift = readGift(asked);
    greet(gift ? wordsFor(gift.name) : FLAGS ? null : newYear(new Date()), gift?.isWoman ? 'woman' : null, !!gift);
    let code = gift ? gift.code : asked;
    if (code.startsWith('1.') && renew(code) !== code) {
        code = renew(code); // an old link: the address becomes the short one, which is also what is sent on
        history.replaceState(null, '', '#' + greeted(code));
    }
    if (!message && !isEditing(code) && loadUpdate()) {
        return;
    }
    const list = listOf(code);
    if (list) { // someone sent what was found; from here on it is the ordinary list
        openFound(list, code);
        code = list;
        history.replaceState(null, '', '#' + list);
    }
    const pages = { '': daily, ready: readyWorkouts, exercises: exercisesPage, programs: programsPage, newprogram: () => editProgram(null), mine, family: familyPage, news: newsPage, help: helpPage, guide: guidePage, new: () => edit(null) };
    const isEditor = isEditing(code);
    const challenge = idOf(code), page = challenge ? () => challengePage(challenge, { note, segments, care, sendLink, songs: () => SONGS.filter(name => !silent.has(name)), show, finish }) : Object.hasOwn(pages, code) ? pages[code] : isBuilding(code) ? () => buildPage(code) : isEditor ? () => edit(code.slice(5)) : () => isProgram(code) ? followed(code) : sent(code);
    document.body.classList.add('has-menu');
    app.replaceChildren(header(), menu(code), page(), ...(isEditor || isBuilding(code) ? [] : [footer(code !== 'help')]));
    if (sample && !document.querySelector('.sample')) {
        stopSample(); // a page without songs
    }
    if (pointAt) {
        requestAnimationFrame(point.bind(null, pointAt)); // after the page has scrolled to its place
        pointAt = null;
    }
}

const header = () => el('header', {},
    el('a', { href: '#', class: 'brand' }, t('title'), isUncounted() ? el('span', { class: 'uncounted', role: 'img', 'aria-label': t('uncounted'), title: t('uncounted') }, icon('uncounted')) : null, el('small', { class: 'muted' }, versionText())),
    installButton(),
    newsLink(),
    reportLink(),
    el('a', { class: 'report', href: '#help', 'aria-label': t('help'), title: t('help') }, icon('help')),
    el('button', {
        type: 'button', class: 'plain', lang: language === 'he' ? 'en' : 'he', onclick: () => {
            setLanguage(language === 'he' ? 'en' : 'he');
            save('language', language);
            show();
        },
    }, language === 'he' ? 'English' : 'עברית'));

/** After a workout of a challenge, back at its page. */
function finish(text, isDone = false) {
    [message, doneMessage] = [text, isDone ? text : null];
    announce('');
    show();
    scrollTo(0, 0);
}

let pointAt = null; // what a tip shows, once its page is open
let tipShift = 0; // how many more tips were asked for since the page was opened

/** Brings one thing to the middle of the screen and marks it for a moment. */
function point(selector) {
    const spot = document.querySelector(selector);
    if (!spot) {
        return;
    }
    spot.matches('details') && (spot.open = true);
    (spot.querySelector('summary') ?? spot).scrollIntoView({ block: 'center' }); // what opens may be longer than the screen
    (spot.matches('button, a') ? spot : spot.querySelector('summary, button, a'))?.focus({ preventScroll: true });
    spot.classList.add('is-pointed');
    setTimeout(() => spot.classList.remove('is-pointed'), 3500);
}

/** To the place a tip speaks of. */
function showTip({ page, spot, exercise }) {
    if (page === 'standing') {
        onlyStanding();
    }
    const to = exercise ? writeCode(workoutOf(exercise)) : page === 'standing' ? 'ready' : page;
    pointAt = spot;
    if (tidy(location.hash) === to) {
        show();
    } else {
        location.hash = '#' + to;
    }
}
const tipButton = tip => el('button', { type: 'button', onclick: () => showTip(tip) }, t('tipShow'));

/** One thing that the site can do, another one each day. What this page doesn't have now, like a warm-up before stretching, isn't offered. */
function tipCard(page) {
    if (load('tips') === 'off') {
        return null;
    }
    const fitting = data.tips.filter(({ page: on, spot, exercise }) => on !== '' || exercise || page.querySelector(spot));
    const about = el('p', { role: 'status' }), show = el('span');
    const put = () => {
        const tip = fitting[(placeInCycle(new Date(), fitting.length) + tipShift) % fitting.length];
        about.replaceChildren(el('strong', {}, t('tip')), ' ', say(tip.about));
        show.replaceChildren(tipButton(tip));
    };
    put();
    const card = el('section', { class: 'card tip', 'aria-label': t('tips') }, icon('bulb'), el('div', {}, about,
        el('div', { class: 'buttons' }, show, el('button', { type: 'button', class: 'plain', onclick: () => { tipShift++; put(); } }, t('tipNext')))),
    el('button', {
        type: 'button', class: 'plain close', 'aria-label': t('tipHide'), title: t('tipHide'), onclick: () => {
            save('tips', 'off');
            card.replaceWith(el('p', { class: 'message', role: 'status' }, t('tipHidden')));
        },
    }, icon('close')));
    return card;
}

/** The last piece of news that was seen in this browser. */
const newsSeen = () => Number(load('news')) || 0;
const hasNews = () => data.news[0].id > newsSeen();
const newsLink = () => el('a', { class: `report${hasNews() ? ' has-news' : ''}`, href: '#news', 'aria-label': t(hasNews() ? 'newsUnread' : 'news'), title: t('news') }, icon('bell'));

/** What is new, and answers to what was asked in the form. Opening it takes the dot off the bell. */
function newsPage() {
    const seen = newsSeen();
    if (hasNews()) {
        save('news', data.news[0].id);
        queueMicrotask(() => document.querySelector('.has-news')?.replaceWith(newsLink())); // the header of this page is already made
    }
    const day = text => new Date(text + 'T12:00').toLocaleDateString(language === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'long' });
    const link = (href, text, onclick) => el('a', { class: 'button', href, onclick }, text);
    return el('main', {},
        el('section', { class: 'intro' }, el('h1', {}, t('news')), el('p', {}, t('newsAbout'))),
        ...data.news.map(({ id, day: on, title, about: text, workout, page, exercise }) => {
            const ready = workout && data.ready.find(r => r.name.en === workout);
            return el('article', { class: 'card news' },
                el('p', { class: 'small muted' }, day(on), id > seen ? el('span', { class: 'tag is-warm' }, t('newsNew')) : null),
                el('h2', {}, say(title)), el('p', {}, say(text)),
                el('div', { class: 'buttons' }, ready ? link('#' + writeCode(readyWorkout(ready)), t('newsWorkout')) : null,
                    page === 'standing' ? link('#ready', t('newsStanding'), onlyStanding) : null,
                    page === 'challenge' ? link('#challenge', t('newsChallenge')) : null,
                    page === 'guide' ? link('#guide', t('newsGuide')) : null,
                    exercise ? link('#' + writeCode(workoutOf(exercise)), t('newsExercise')) : null));
        }),
        el('section', { class: 'card' }, reportLink(true)));
}

/** A form of Google in the language of the page, in its own tab. The place in it is only what the page itself wrote, never a name that a person gave. */
const FORMS = { he: '1FAIpQLScj7MmuQCHNuXJ1_48BJflb69e8_XZHOgsSbrpd4eYndN2kAA', en: '1FAIpQLSd_0VY-GuvyeG-D2vVyvD7eBmFkoGZggMs32YHLVDOWtghl2A' };
/** @param {number} [number] the exercise that it is about, where it isn't the one in the picture */
function reportLink(hasWords, number) {
    const form = `https://docs.google.com/forms/d/e/${FORMS[language]}/viewform`;
    const fill = () => {
        const code = tidy(location.hash);
        const page = code === 'help' ? t('help') : (document.querySelector('.segments [aria-current]') ?? document.querySelector('nav [aria-current]'))?.textContent;
        const ready = readyOf(code)?.name[language];
        const exercise = number === undefined ? document.querySelector('.on-stage')?.firstChild.textContent : nameOf(number);
        link.href = `${form}?usp=pp_url&entry.1918908386=${encodeURIComponent([page, ready, exercise, VERSION].filter(x => x).join(' · '))}`;
    };
    const link = el('a', { class: hasWords ? 'button write' : 'report', href: form, target: '_blank', rel: 'noopener noreferrer', 'aria-label': t('report'), title: t('report'), onclick: fill }, icon('write'), hasWords ? t('report') : null);
    return link;
}

const VERSION = versionIn(import.meta.url)?.slice(2, 8) ?? '';
/** When this version was published, and its sign, so a person can say which one is on the screen. */
function versionText() {
    const built = new Date(document.querySelector('meta[name=built]')?.content);
    const day = isNaN(built) ? '' : built.toLocaleString(language === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
    return [day, VERSION].filter(x => x).join(' · ');
}

/** An installed page shows no address, so the way to pass the page on is here. */
/** The help page has the button of the form in its own text. */
const footer = hasReport => {
    const button = el('button', {
        type: 'button', class: 'plain', onclick: () => sendLink(button, { title: t('title'), text: `${t('shareSiteText')}\n${t('shareTv')}\n${t('shareNote')}`, url: `${location.origin}${location.pathname}` }),
    }, icon('share'), t('shareSite'));
    return el('footer', {}, hasReport ? reportLink(true) : null, button,
        el('p', { class: 'small muted' }, t('counting')));
};

/** The live guide (page/tour). It is brought only when the help is opened, and isn't kept in the phone, so without a connection its card isn't there. */
function guideCard(isAlone = false) {
    const place = el('div', { hidden: true });
    import('../tour/start.js').then(tour => place.replaceWith(tour.card(el, language, isAlone, isUncounted)), error => {
        console.warn(error);
        isAlone && place.replaceWith(el('section', { class: 'card' }, el('p', { role: 'status' }, t('guideFailed'))));
    });
    return place;
}

/** The address #guide, for a link that was sent: only the guide. It needs one press, because a browser lets no page sound by itself. */
const guidePage = () => el('main', {}, guideCard(true), el('a', { class: 'button wide', href: '#help' }, t('help')));

/** What a person may ask, each thing closed until it is wanted. */
function helpPage() {
    const about = (title, ...inside) => el('details', { class: 'card question' }, el('summary', {}, el('h2', {}, title)), ...inside);
    const says = (...names) => names.map(name => el('p', {}, t(name)));
    const leave = el('input', { type: 'checkbox', checked: isUncounted(), onchange: e => {
        leaveOut(e.target.checked);
        document.querySelector('header').replaceWith(header());
        message = null; // it may say how to take the mark off
        document.querySelector('.message')?.remove();
    } });
    const first = about(t('helpStart'), ...says('helpStartChoose', 'helpStartButtons', 'helpStartSides'));
    first.open = true;
    return el('main', {},
        el('section', { class: 'intro' }, el('h1', {}, t('help')), el('p', {}, t('helpAbout'))),
        note(),
        el('section', { class: 'card' }, el('h2', {}, t('look')), segments('look', t('look'), LOOKS.map(l => [l, t('look-' + l)]), look(), wear)),
        isDemo ? null : guideCard(),
        first,
        about(t('helpVoice'), ...says('speakerHelp', 'helpVoiceSongs', 'helpVoiceSlow', 'sound', 'speakerAi')),
        about(t('helpOwn'), ...says('helpOwnMake', 'helpProgram', 'helpOwnKept', 'helpOwnShare', 'helpOwnWhat', 'helpOwnCoach', 'doneWhere')),
        about(t('tips'), el('ul', { class: 'tips' }, ...data.tips.map(tip => el('li', {}, say(tip.about)))),
            el('label', { class: 'choice' }, el('input', { type: 'checkbox', checked: load('tips') !== 'off', onchange: e => save('tips', e.target.checked ? 'on' : 'off') }), el('span', {}, t('tipDaily')))),
        about(t('helpTv'), ...says('tvAny')),
        about(t('helpInstall'), ...says('installHelp', 'installMenu', 'installIphone')),
        about(t('helpSafety'), ...says('safety', 'responsibility')),
        about(t('helpPrivacy'), ...says('counting', 'helpPrivacyKept'),
            el('label', { class: 'choice' }, leave, el('span', {}, t('helpUncounted'))),
            el('p', { class: 'small muted' }, t('helpUncountedSign'), ' ', icon('uncounted'))),
        el('section', { class: 'card' }, el('p', {}, t('helpWrong')), reportLink(true)));
}

/** A list with the filters of a link that was sent. */
function openFound(list, code) {
    const goal = Object.keys(data.goals), level = LEVELS.map(String), standing = ['yes'], gear = ['None', ...Object.values(data.exercises).flatMap(e => e.needs)];
    const [shown, offered] = {
        ready: [filters, { goal: [AEROBIC, ...goal], length: Object.keys(LENGTHS), level, sport: data.ready.flatMap(r => r.sports), standing }],
        programs: [shownPrograms, { goal }],
        exercises: [shownExercises, { group: ['warm', ...Object.keys(data.groups)], level, part: PARTS, standing }],
    }[list];
    const found = readFound(code, { ...offered, gear });
    Object.assign(shown, found.filters);
    gearShown.clear();
    found.gear.forEach(kind => gearShown.add(kind));
}

/** Under a list that was searched or filtered: sends a link that opens the same. */
function foundLink(list, shown, title) {
    const button = el('button', {
        type: 'button', class: 'wide', onclick: () => sendLink(button, { title, text: t('sendFoundText'), url: `${location.origin}${location.pathname}#${writeFound(list, shown, gearShown)}` }),
    }, icon('share'), t('sendFound'));
    return button;
}

/** The ready workouts with this filter alone. */
function onlyStanding() {
    Object.keys(filters).forEach(f => { filters[f] = ''; });
    gearShown.clear();
    filters.standing = 'yes';
}

let building = null; // the code of a new workout that isn't saved yet: the menu goes back to it
const menu = code => el('nav', { 'aria-label': t('menu') }, ...[['', 'menuToday', 'today'], ['ready', 'listWorkouts', 'ready'], ['new', 'menuMake', 'make'], ['mine', 'menuMine', 'mine']].map(([page, text, picture]) =>
    el('a', { href: '#' + (page === 'new' && building ? 'edit.' + building : page), 'aria-current': page === (isEditing(code) ? 'new' : isBuilding(code) ? 'new' : ['exercises', 'family', 'programs', 'newprogram', 'challenge', 'challenge.plank'].includes(code) ? 'ready' : code) ? 'page' : null }, icon(picture), el('span', {}, t(text)))));

/** One of a few, all of them in sight. */
const segments = (name, label, options, value, change) => el('div', { class: 'segments', role: 'radiogroup', 'aria-label': label },
    ...options.map(([v, text]) => el('label', {},
        el('input', {
            type: 'radio', name, value: v, checked: v === value, onchange: () => {
                change(v);
                message = null;
                show();
                document.querySelector(`input[name="${name}"]:checked`)?.focus();
            },
        }), el('span', {}, text))));

/**
 * The same choices in one row that moves to the side, with the chosen one in sight. An arrow at an end says that there are more there.
 * The arrows are only for the eye and the finger: with a keyboard the choice itself moves the row.
 */
function strip(box) {
    box.classList.add('strip');
    const arrow = (side, by) => el('button', {
        type: 'button', class: 'strip-' + side, hidden: true, tabindex: '-1', 'aria-hidden': 'true', onclick: () =>
            box.scrollBy({ left: by * (language === 'he' ? -1 : 1) * box.clientWidth * 0.7, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }),
    }, icon('next'));
    const [back, on] = [arrow('back', -1), arrow('on', 1)];
    const look = () => {
        const gone = Math.abs(box.scrollLeft); // it is below zero from right to left
        back.hidden = gone < 8;
        on.hidden = box.scrollWidth - box.clientWidth - gone < 8;
    };
    box.addEventListener('scroll', look, { passive: true });
    new ResizeObserver(look).observe(box);
    requestAnimationFrame(() => {
        const [chosen, all] = [box.querySelector('label:has(:checked)').getBoundingClientRect(), box.getBoundingClientRect()];
        box.scrollLeft += chosen.left + (chosen.width / 2) - all.left - (all.width / 2);
        look();
    });
    return el('div', { class: 'strip-box' }, box, back, on);
}

const needsOf = workout => [...new Set(workout.steps.flatMap(s => data.exercises[s.exercise].needs))];
const needsText = needs => needs.length === 0 ? t('needsNone') : needs.map(n => t('needs-' + n)).join(', ');

/** The few facts that help to decide: how long, how many exercises, and what it needs. */
const facts = whole => {
    const { kind, workout } = apart(whole);
    return [
        isTimed(whole) ? t('about', minutesOf(whole)) : null,
        kind === 'none' ? null : t('withWarm'),
        together(workout.steps).length === 1 ? t('exercisesOne') : t('exercisesMany', together(workout.steps).length),
        workout.rounds > 1 ? t('roundsCount', workout.rounds) : null,
        together(workout.steps).length > 1 && together(workout.steps).some(g => g.times > 1) ? t('orderRow') : null,
        needsText(needsOf(workout)),
    ].filter(x => x).join(' · ');
};

/** Small arrows through the exercises of a workout, or none when it has only one. */
const turns = (count, go) => count < 2 ? [] : [['previousExercise', -1], ['nextExercise', 1]].map(([key, by]) =>
    el('button', { type: 'button', class: `turn ${key}`, 'aria-label': t(key), onclick: () => go(by) }, icon('next')));

const placeOf = (numbers, at) => numbers.length > 1 ? t('exerciseOf', nameOf(numbers[at]), at + 1, numbers.length) : nameOf(numbers[at]);

const WEIGHTS = ['dumbbells', 'backpack']; // the others need less rest
/** A small workout of one exercise, with the sets and the time that fit it. A few hard repetitions need a longer rest. */
function workoutOf(number) {
    const { group, sets, seconds: amount, side, level, revision, needs } = data.exercises[number];
    const [usual, long] = needs.some(n => WEIGHTS.includes(n)) || level > 3 ? [20, 45] : [15, 30];
    const rest = amount <= 20 && level > 2 && side === 'none' ? long : usual;
    return {
        kind: { Core: 'c', Mobility: 'm' }[group] ?? 's', name: nameOf(number), unit: 's', amount, rest, rounds: 1,
        steps: Array.from({ length: sets }, () => ({ exercise: number, revision, unit: 's', amount, rest })),
    };
}
const alone = (number, text) => el('a', { class: 'button alone', href: '#' + writeCode(workoutOf(number)), 'aria-label': `${text}: ${nameOf(number)}` }, text);

/** Under the explanation of an exercise in a list. */
const underCard = number => el('div', { class: 'buttons' }, toWorkout(number), reportLink(true, number));

/** All about an exercise, over the page: it opens from the picture, so nobody has to scroll down to the list. */
function openSheet(numbers, at, closed) {
    const title = el('h2', { id: 'sheet-title' });
    const content = el('div', { class: 'exercise' });
    const put = () => {
        title.textContent = placeOf(numbers, at);
        content.replaceChildren(...[explained(numbers[at]), about(data.exercises[numbers[at]]), el('div', { class: 'buttons' }, ...[toWorkout(numbers[at]), numbers.length > 1 ? alone(numbers[at], t('doOnly')) : null, reportLink(true, numbers[at])].filter(x => x))].filter(x => x));
        sheet.scrollTop = 0;
    };
    const go = by => {
        at = (at + by + numbers.length) % numbers.length;
        put();
        announce(title.textContent);
    };
    const close = () => sheet.close();
    const sheet = el('dialog', {
        class: 'sheet', 'aria-labelledby': 'sheet-title',
        onclick: e => e.target === sheet && close(), // beside it
        onclose: () => {
            removeEventListener('hashchange', close);
            sheet.remove();
            closed(at);
        },
    }, el('div', { class: 'sheet-inside' },
        el('div', { class: 'sheet-top' }, ...turns(numbers.length, go), title, el('button', { type: 'button', class: 'plain', 'aria-label': t('close'), onclick: close }, icon('close'))),
        content));
    put();
    document.body.append(sheet);
    addEventListener('hashchange', close);
    sheet.showModal();
}

/**
 * The moving figure of an exercise. It is the only one that moves by itself on a page, and the button in its corner stops it.
 * A tap on it opens all about the exercise, and the small arrows on its sides go through the exercises of the workout.
 */
function stage(workout) {
    const numbers = [...new Set(workout.steps.map(s => s.exercise))];
    let at = 0, gear = null; // the gear is there only for a figure in three dimensions
    const picture = el('button', {
        type: 'button', class: 'stage', onclick: () => {
            const wasMoving = pause.getAttribute('aria-pressed') === 'false';
            wasMoving && setPaused(true); // one moves at a time
            openSheet(numbers, at, last => {
                if (last !== at) {
                    at = last;
                    put();
                } else {
                    wasMoving && setPaused(false);
                }
                picture.focus();
            });
        },
    });
    const pause = el('button', { type: 'button', class: 'pause', onclick: () => setPaused(pause.getAttribute('aria-pressed') === 'false') });
    const setPaused = isPaused => {
        const svg = picture.querySelector('svg');
        isPaused ? svg.pauseAnimations() : svg.unpauseAnimations();
        pause.setAttribute('aria-pressed', String(isPaused));
        pause.replaceChildren(icon(isPaused ? 'play' : 'pause'));
    };
    const put = () => {
        const name = nameOf(numbers[at]);
        picture.replaceChildren(moving(numbers[at], false), el('span', { class: 'on-stage' }, placeOf(numbers, at), el('span', { class: 'open' }, t('how'))));
        picture.setAttribute('aria-label', t('explain', name));
        pause.setAttribute('aria-label', t('stage', name));
        gear?.remove();
        gear = lookButton(numbers[at]);
        gear && pause.after(gear);
        setPaused(false);
    };
    const go = by => {
        at = (at + by + numbers.length) % numbers.length;
        put();
        announce(placeOf(numbers, at));
    };
    const box = el('div', { class: 'stages' }, picture, pause, ...turns(numbers.length, go));
    put();
    return box;
}

/** What is most important to know, always in sight above the start; the rest opens. */
const care = () => el('div', { class: 'care' },
    el('p', {}, t('safetyShort')),
    el('details', {}, el('summary', {}, t('safetyMore')), el('p', {}, t('safety')), el('p', {}, t('responsibility'))));

const isJustDone = () => !!message && message === doneMessage;
const note = () => {
    const box = message ? el('p', { class: 'message', role: 'status' }, message) : null;
    return isJustDone() ? el('div', { class: 'after' }, box, likeButton()) : box;
};

/** Counted once in a browser, and then it isn't shown there any more. Nothing says who pressed it. */
function likeButton(isShort) {
    if (load('liked')) {
        return null;
    }
    const button = el('button', { type: 'button', class: 'like', 'aria-label': isShort ? t('like') : null, onclick: () => {
        if (button.classList.contains('is-liked')) {
            return;
        }
        save('liked', '1');
        countOnce('liked');
        button.classList.add('is-liked');
        button.removeAttribute('aria-label');
        button.lastChild.textContent = t('liked');
        announce(t('liked'));
    } }, icon('like'), el('span', {}, t(isShort ? 'likeShort' : 'like')));
    return button;
}
/** The name of a main page, with the like beside it. After a workout it is already under the words of the end. */
const heading = text => el('div', { class: 'titled' }, el('h1', {}, text), isJustDone() ? null : likeButton(true));

/** What is said of a workout, under its picture and the buttons that start it. */
const words = (label, workout, about) => el('section', { class: 'card hero' },
    typeof label === 'string' ? el('p', { class: 'label' }, label) : label,
    el('div', { class: 'titled' }, el('h2', {}, el('bdi', {}, workout.name ?? t('defaultName')))),
    about ? el('p', {}, about) : null,
    el('p', { class: 'facts' }, facts(workout)),
    isTimed(workout) ? null : el('p', {}, t('repetitions')),
    el('div', { class: 'buttons' }, share(workout, true), onPaper(workout), workout.program ? null : isOne(workout) ? toWorkout(workout.steps[0].exercise) : toProgram(workout)),
    care());

/** A workout: its picture, the buttons that start it, with the voice or with bells only, and then the words and what can be chosen. The buttons are always in sight and the words aren't, so the name is above the buttons too. */
function hero(label, workout, about, ...more) {
    const parts = isTimed(workout) ? timeline(workout, changesHalfway) : null;
    const chosen = more.filter(x => x);
    const { button, status, card } = parts && canSpeak(workout, parts) ? speaker(workout, parts) : { button: null, status: null, card: null };
    return [
        el('section', { class: 'card hero-top' }, stage(workout)),
        parts ? el('div', { class: 'actions', role: 'group', 'aria-label': t('start'), 'aria-describedby': 'starts' },
            el('p', { class: 'starts', id: 'starts' }, el('span', { class: 'muted' }, t('starts')), ' ', el('bdi', {}, workout.name ?? t('defaultName')), el('span', { class: 'muted' }, el('span', { class: 'dot' }, '· '), t('level' + levelOf(workout))), el('span', { class: 'muted' }, el('span', { class: 'dot' }, '· '), t('about', minutesOf(workout)))),
            button, el('button', { type: 'button', class: button ? null : 'main', onclick: () => start(workout) }, t('bellsOnly')), status) : null,
        words(label, workout, about),
        card,
        chosen.length ? el('section', { class: 'card' }, ...chosen) : null,
    ];
}

/** What a friend sees above the link: the name of the workout and what it takes. */
const shared = workout => `${t(isOne(workout) ? 'kindExercise' : 'kindWorkout', workout.name ?? t('defaultName'))}\n${facts(workout)}\n${t('shareTv')}\n${t('shareNote')}`;

/** A practice of one exercise and not a whole workout. */
const isOne = workout => new Set(workout.steps.map(s => s.exercise)).size === 1;

/** A small icon in a list, and with words where one thing is open. It opens the phone's own menu, and the person chooses where to. */
function sharing(what, name, text, url, hasWords) {
    const button = el('button', {
        type: 'button', class: hasWords ? 'send' : 'share', 'aria-label': `${t(what)}: ${name}`, title: t(what), onclick: () => sendLink(button, { title: name, text, url: url() }),
    }, icon('share'), hasWords ? t(what) : null);
    return button;
}
const share = (workout, hasWords) => sharing(isOne(workout) ? 'sendExercise' : 'sendWorkout', workout.name ?? t('defaultName'), shared(workout), () => linkOf(greeted(writeCode(workout))), hasWords);

/** The workout as a PDF, to keep, to send or to print. What draws it is loaded only when somebody asks. */
const onPaper = workout => el('button', { type: 'button', class: 'send to-paper', onclick: event => openPaper(workout, event.currentTarget) }, icon('paper'), t('pdf'));

async function openPaper(workout, button) {
    const title = workout.name ?? t('defaultName');
    const place = el('div', { class: 'exercise off-page', 'aria-hidden': 'true' });
    button.disabled = true;
    try {
        const { pagesOf, fileOf } = await import('./paper.js');
        const groups = shownOf(workout).groups;
        const drawings = groups.map(({ step }) => drawing(step.exercise, false));
        place.append(...drawings);
        document.body.append(place);
        const pages = pagesOf({
            title, language, facts: facts(workout), notes: [t('shareNote'), t('safetyShort')], url: linkOf(writeCode(workout)), scan: t('pdfScan'),
            date: t('pdfDate', new Date().toLocaleDateString(language === 'he' ? 'he-IL' : 'en-GB')), pageOf: (page, count) => t('pdfPage', page, count),
            steps: groups.map(({ step, times }, i) => {
                const { how, watch, notRecommended } = data.exercises[step.exercise];
                return {
                    title: `${i + 1}. ${nameOf(step.exercise)}`, amount: `${times > 1 ? times + ' × ' : ''}${amountOf(step)} · ${t('stepRest', step.rest)}`,
                    how: how.map(text => say(text)), watch: notRecommended ? [t('notRecommended'), say(notRecommended)] : [t('watch'), say(watch)], drawing: drawings[i].querySelector('svg'),
                };
            }),
        });
        const bytes = await fileOf(pages, title, language);
        const file = new File([bytes], `${title.replace(/[^\p{L}\p{N} -]/gu, '').trim() || 'workout'}.pdf`, { type: 'application/pdf' });
        const canSend = navigator.canShare?.({ files: [file] });
        pages.forEach(({ canvas }, i) => { canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', t('pdfPage', i + 1, pages.length)); });
        openBox(t('pdf'),
            el('p', {}, t('pdfAbout', pages.length, Math.max(1, Math.round(file.size / 1024)))),
            el('div', { class: 'buttons' },
                canSend ? el('button', { type: 'button', class: 'main', onclick: () => navigator.share({ files: [file], title }).catch(() => { }) }, t('pdfSend')) : null,
                el('button', { type: 'button', class: canSend ? null : 'main', onclick: () => keepFile(file) }, t('pdfSave'))),
            el('div', { class: 'papers' }, ...pages.map(({ canvas }) => canvas)));
    } catch (error) {
        console.error(error);
        openBox(t('pdf'), el('p', { role: 'alert' }, t('pdfFailed')));
    } finally {
        place.remove();
        button.disabled = false;
    }
}

function keepFile(file) {
    const url = URL.createObjectURL(file);
    el('a', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/** The routines are numbered from the easy ones to the hard ones, and by their time. */
const routines = data.ready.filter(r => r.goal === 'beat').map(ready => ({ ready, time: minutesOf(readCode(ready.code, isKnown).workout) }))
    .sort((a, b) => a.ready.level - b.ready.level || a.time - b.time).map(x => x.ready);
const numberOf = ready => routines.indexOf(ready) + 1;

/** Whom it suits by their sport, when the name of its goal doesn't say it. */
const sportTags = ({ sports, goal: own }) => {
    const said = sports.filter(s => s !== own);
    return said.length === 0 ? null : el('span', { class: 'tags' }, ...said.map(s => el('span', { class: 'tag is-warm' }, t('sport-' + s))));
};

function readyCard(ready) {
    const workout = readyWorkout(ready);
    const own = apart(workout).workout;
    return el('div', { class: 'card shareable' }, el('a', { href: '#' + writeCode(workout), class: 'ready' },
        still(own.steps[0].exercise),
        el('span', {},
            el('strong', {}, (numberOf(ready) ? numberOf(ready) + '. ' : '') + say(ready.name)),
            el('span', { class: 'line' }, say(ready.about)),
            el('span', { class: 'facts' }, [t('level' + ready.level), t('about', minutesOf(workout)), own === workout ? null : t('withWarm'), t('exercisesMany', together(own.steps).length)].filter(x => x).join(' · ')), sportTags(ready), needTags(needsOf(workout)))),
        share(workout));
}

const goals = () => Object.keys(data.goals).map(g => [g, say(data.goals[g])]);
const levels = () => LEVELS.map(l => [l, t('level' + l)]);

/** To the workout before or after this one, without scrolling. */
const stepper = (at, count) => {
    const turn = (name, by) => el('button', {
        type: 'button', class: `turn ${name}`, 'aria-label': t(name), onclick: () => {
            shift += by;
            message = null;
            show();
            document.querySelector('.turn.' + name).focus({ preventScroll: true });
            announce(document.querySelector('.hero h2').textContent);
        },
    }, icon('next'));
    return el('div', { class: 'turns' }, turn('previousWorkout', -1), el('p', { class: 'label' }, at === 0 ? t('today') : t('workoutOf', at + 1, count)), turn('nextWorkout', 1));
};

/** Those of the chosen level, and where there is hardly any, also those that are the nearest to it: two at least, so that tomorrow has another one. */
function nearest(all) {
    for (let far = 0; ; far++) {
        const some = all.filter(r => Math.abs(r.level - level) <= far);
        if (some.length >= Math.min(2, all.length)) {
            return some;
        }
    }
}

function daily() {
    // Without equipment, because nobody said what there is; but who chooses a gym in a park is there, and all of its workouts need it.
    const ofGoal = data.ready.filter(r => r.goal === goal);
    const without = ofGoal.filter(r => needsOf(readyWorkout(r)).length === 0);
    const plain = without.length > 0 ? without : ofGoal;
    const hasLevels = new Set(plain.map(r => r.level)).size > 1;
    const all = hasLevels ? nearest(plain) : plain;
    const at = ((shift % all.length) + all.length) % all.length; // from that of today
    const place = (placeInCycle(new Date(), all.length) + at) % all.length;
    const workout = readyWorkout(all[place]);
    const other = data.ready.filter(r => r.goal !== goal && String(r.level) === level && needsOf(readyWorkout(r)).length === 0);
    const hour = new Date().getHours();
    const page = el('main', {},
        note(),
        el('section', { class: 'intro' },
            heading(t(hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'noon' : 'evening')),
            el('p', {}, t('welcomeHelp'))),
        nextInProgram(),
        nextInChallenge(),
        segments('goal', t('goal'), goals(), goal, v => save('goal', goal = v)),
        hasLevels ? segments('level', t('level'), levels(), level, v => save('level5', level = v)) : null,
        ...hero(all.length > 1 ? stepper(at, all.length) : t('today'), workout, say(all[place].about), orders(all[place]), warmChoice(workout)),
        buildLink(),
        list(workout),
        el('button', { type: 'button', class: 'wide', onclick: () => openEditor(workout) }, t('edit')),
        el('section', {},
            el('h2', {}, t('more')),
            ...[all[(place + 1) % all.length], other[placeInCycle(new Date(), other.length)]].filter((r, i) => r && (i > 0 || all.length > 1)).map(readyCard),
            el('p', {}, el('a', { href: '#ready' }, t('allReady')))),
        familyLink(),
        installRow());
    const tip = tipCard(page);
    tip && page.querySelector('.hero').after(tip);
    return page;
}

const LENGTHS = { 1: [0, 7], 2: [8, 12], 3: [13, 17], 4: [18, 999] };
const filters = { goal: '', length: '', level: '', sport: '', standing: '', text: '' };
const gearShown = new Set(); // the equipment that was marked, or only 'None'

/** Whether the marked equipment is enough. What needs nothing always fits, so with everything marked everything is shown, and with 'None' only what needs nothing. */
const hasGear = needs => gearShown.size === 0 || needs.every(n => gearShown.has(n));

/** On or off: only what is done standing, for who has no mat. */
function standingOnly(chosen, refresh) {
    const button = el('button', {
        type: 'button', class: 'standing', onclick: () => {
            chosen.standing = chosen.standing ? '' : 'yes';
            put();
            refresh();
        },
    }, t('standingOnly'));
    const put = () => {
        button.setAttribute('aria-pressed', String(!!chosen.standing));
        button.classList.toggle('is-on', !!chosen.standing);
    };
    put();
    return button;
}

/** The button of the equipment in a row of filters, and its tags that open under the row. */
function gearFilter(kinds, refresh) {
    // Without equipment isn't one of the things a person has, so it is a choice of its own, and each of the two takes away the other.
    const marks = el('div');
    const putMarks = () => marks.replaceChildren(equipment(t('needsWhich'), kinds, gearShown, () => { gearShown.delete('None'); putBare(); put(); refresh(); }), el('p', { class: 'small muted' }, t('needsHelp')));
    const bare = el('button', {
        type: 'button', class: 'wide', onclick: () => {
            const isOn = gearShown.has('None');
            gearShown.clear();
            isOn || gearShown.add('None');
            putBare(); putMarks(); put(); refresh();
        },
    }, t('needsNoneOnly'));
    const putBare = () => {
        bare.setAttribute('aria-pressed', String(gearShown.has('None')));
        bare.classList.toggle('is-on', gearShown.has('None'));
    };
    putBare();
    putMarks();
    const tags = el('div', { class: 'card', id: 'gear-tags', hidden: gearShown.size === 0 },
        bare, marks);
    const button = el('button', {
        type: 'button', 'aria-controls': 'gear-tags', 'aria-expanded': String(!tags.hidden), onclick: () => {
            tags.hidden = !tags.hidden;
            button.setAttribute('aria-expanded', String(!tags.hidden));
        },
    });
    const put = () => {
        button.textContent = gearShown.has('None') ? t('needs-None') : gearShown.size === 0 ? t('needs') : `${t('needs')} (${gearShown.size})`;
        button.classList.toggle('is-on', gearShown.size > 0);
    };
    put();
    return { button, tags };
}

/** A choice in a row of filters. */
const pill = (chosen, name, title, options, refresh) => el('select', {
    'aria-label': title, class: chosen[name] ? 'is-on' : null, onchange: e => {
        chosen[name] = e.target.value;
        e.target.classList.toggle('is-on', e.target.value !== '');
        refresh();
    },
}, el('option', { value: '' }, title), ...options.map(([v, text]) => el('option', { value: v, selected: v === chosen[name] }, text)));

/** The ready workouts, the programs and the exercises are lists of one page of the menu. */
const lists = code => el('div', { class: 'segments' }, ...[['ready', 'listWorkouts'], ['programs', 'programs'], ['exercises', 'exercises']].map(([page, text]) =>
    el('a', { href: '#' + page, 'aria-current': page === code ? 'page' : null }, t(text))));

const shownExercises = { group: '', level: '', text: '', part: '', standing: '' };
let isBodyOpen = false;

function exercisesPage() {
    const numbers = Object.keys(data.exercises).map(Number).filter(n => !data.exercises[n].notRecommended)
        .sort((a, b) => data.exercises[a].level - data.exercises[b].level || a - b);
    const sports = ['run', 'skate', 'swim', 'climb'].map(sport => [tag('sport-' + sport), new Set(data.ready.filter(r => r.sports.includes(sport)).flatMap(r => readyWorkout(r).steps.map(s => s.exercise)))]);
    numbers.filter(n => data.exercises[n].needs.includes('spinboard')).forEach(n => sports[1][1].add(n)); // made for skaters, though no ready workout asks for the board
    const all = numbers.map(n => [n, data.exercises[n]]).map(([n, e]) => ({
        n, e, tags: [['', data.groups[e.group]], tag('level' + e.level), ...sports.filter(([, used]) => used.has(n)).map(([one]) => one), ...e.main.map(p => tag('part-' + p)), ...(e.isStanding ? [tag('sport-standing')] : []), ...tagsOf(e.needs)],
    }));
    const isWritten = ({ n, e, tags }) => isNamed(n, e.name, shownExercises.text) || fitsTags(e.name, tags, shownExercises.text);
    const sendFound = foundLink('exercises', shownExercises, t('exercises'));
    const found = el('div');
    const count = el('p', { class: 'facts', role: 'status' });
    const clear = el('button', { type: 'button', class: 'plain', onclick: () => { Object.assign(shownExercises, { group: '', level: '', text: '', part: '', standing: '' }); gearShown.clear(); show(); } }, t('clear'));
    const refresh = () => {
        const chosen = all.filter(isWritten).map(({ n, e }) => [n, e]).filter(([, e]) => (!shownExercises.group || (shownExercises.group === 'warm' ? e.warm.length > 0 : e.group === shownExercises.group))
            && (!shownExercises.level || String(e.level) === shownExercises.level) && (!shownExercises.standing || e.isStanding) && hasGear(e.needs) && (!shownExercises.part || [...e.main, ...e.also].includes(shownExercises.part)));
        // By the group, or when a part of the body was chosen first those where it works the most.
        const { part } = shownExercises;
        const parts = part ? [['main', 'partMain'], ['also', 'partAlso']].map(([key, title]) => [([, e]) => e[key].includes(part), t(title, t('part-' + part))])
            : Object.entries(data.groups).map(([group, name]) => [([, e]) => e.group === group, say(name)]);
        found.replaceChildren(...parts.flatMap(([isIn, name]) => {
            const some = chosen.filter(isIn).map(([n]) => el('div', { class: 'pick' }, exerciseCard(n, nameOf(n), '', underCard(n), data.exercises[n].warm.length > 0 ? t('warmSuits') : null), alone(n, t('doOne'))));
            return some.length === 0 ? [] : [...(shownExercises.group && shownExercises.group !== 'warm' && !part ? [] : [el('h2', {}, name)]), ...some];
        }));
        count.textContent = chosen.length === 0 ? t('exercisesNone') : chosen.length === 1 ? t('exercisesOne') : t('exercisesMany', chosen.length);
        putBody(chosen.length);
        clear.hidden = !part && !shownExercises.group && !shownExercises.level && !shownExercises.standing && !shownExercises.text.trim() && gearShown.size === 0;
        sendFound.hidden = clear.hidden || chosen.length === 0;
    };
    const bodyCard = el('section', { class: 'card body-card', id: 'body' });
    const bodyButton = el('button', {
        type: 'button', class: 'to-body wide', 'aria-controls': 'body', onclick: () => {
            isBodyOpen = !isBodyOpen;
            putBody(null);
        },
    });
    const choosePart = part => {
        shownExercises.part = part;
        refresh();
    };
    let counted = 0;
    const putBody = many => {
        counted = many ?? counted;
        const { part } = shownExercises;
        bodyCard.hidden = !isBodyOpen;
        bodyButton.setAttribute('aria-expanded', String(isBodyOpen));
        bodyButton.classList.toggle('is-on', part !== '');
        bodyButton.replaceChildren(icon('body'), part ? t('bodyChosen', t('part-' + part)) : t('bodyOpen'));
        const names = el('select', { id: 'part', onchange: e => { choosePart(e.target.value); document.getElementById('part').focus(); } }, el('option', { value: '' }, t('all')),
            ...PARTS.map(p => el('option', { value: p, selected: p === part }, t('part-' + p))));
        bodyCard.replaceChildren(el('p', {}, t('bodyHelp')), body(part, choosePart), el('label', { class: 'field' }, el('span', {}, t('bodyNames')), names),
            ...(part ? [el('button', { type: 'button', class: 'main wide', disabled: counted === 0, onclick: () => count.scrollIntoView({ block: 'center' }) }, counted === 1 ? t('bodyShowOne') : t('bodyShow', counted))] : []));
    };
    const gear = gearFilter([...new Set(numbers.flatMap(n => data.exercises[n].needs))], refresh);
    refresh();
    return el('main', {},
        lists('exercises'),
        el('section', { class: 'intro' }, heading(t('exercises')), el('p', {}, t('exercisesHelp'))),
        tagSearch(shownExercises, all, refresh, 'searchExercises'),
        bodyButton, bodyCard,
        el('div', { class: 'pills' },
            pill(shownExercises, 'group', t('group'), [['warm', t('warm')], ...Object.entries(data.groups).map(([g, name]) => [g, say(name)])], refresh),
            pill(shownExercises, 'level', t('level'), levels(), refresh),
            gear.button),
        el('div', { class: 'pills' }, standingOnly(shownExercises, refresh)),
        gear.tags,
        el('div', { class: 'found' }, count, clear),
        found,
        sendFound);
}

const FIRST = 4; // so many of each goal are in sight, and the others are a tap away
const AEROBIC = 'aerobic'; // a tag and not a goal, but it is looked for like one
const openGoals = new Set();
const foldedGoals = new Set(); // the parts that were closed, as long as the page is open

const tag = key => [key, data.texts[key]];
const tagsOf = needs => (needs.length === 0 ? ['None'] : needs).map(n => tag('needs-' + n));
/** Those whose name or tags fit what was written. When it isn't a tag, those with an exercise of that name too. */
function written(all, text, wordsOf, stepsOf) {
    const isTag = all.some(x => fitsTags({ he: '', en: '' }, wordsOf(x)[1], text));
    return all.filter(x => fitsTags(...wordsOf(x), text) || (!isTag && stepsOf(x).some(s => isNamed(s.exercise, data.exercises[s.exercise].name, text))));
}

/** The field of a list. From the first letter the tags that fit it are offered under it, and a tap writes the tag. */
function tagSearch(chosen, all, refresh, what) {
    const tags = [...new Map(all.flatMap(x => x.tags).map(one => [one[1].en, one])).values()];
    const offers = el('div', { class: 'offers', role: 'group', 'aria-label': t('tags'), hidden: true });
    const write = text => {
        chosen.text = text;
        refresh();
        const fitting = suggest(tags, text, language);
        offers.hidden = fitting.length === 0;
        offers.replaceChildren(...fitting.map(one => el('button', {
            type: 'button', onpointerdown: e => e.preventDefault(), /* the keyboard stays */ onclick: () => {
                input.value = complete(text, one);
                input.focus();
                write(input.value);
            },
        }, one)));
    };
    const box = searchBox(chosen.text, write, what);
    const input = box.querySelector('input');
    return el('div', {}, box, offers);
}

function readyWorkouts() {
    const all = data.ready.map(ready => ({ ready, needs: needsOf(readyWorkout(ready)), time: minutesOf(readyWorkout(ready)) }))
        .map(x => ({ ...x, tags: [['', data.goals[x.ready.goal]], tag('level' + x.ready.level), ...x.ready.sports.map(s => tag('sport-' + s)), ...tagsOf(x.needs)] }));
    const fits = ({ ready, needs, time }) => (!filters.goal || (filters.goal === AEROBIC ? ready.sports.includes(AEROBIC) : ready.goal === filters.goal))
        && (!filters.level || String(ready.level) === filters.level)
        && (!filters.sport || ready.sports.includes(filters.sport))
        && (!filters.standing || ready.sports.includes('standing'))
        && (!filters.length || (time >= LENGTHS[filters.length][0] && time <= LENGTHS[filters.length][1]))
        && hasGear(needs);
    const found = el('div');
    const count = el('p', { class: 'facts', role: 'status' });
    const clear = el('button', { type: 'button', class: 'plain', onclick: () => { Object.keys(filters).forEach(f => { filters[f] = ''; }); gearShown.clear(); show(); } }, t('clear'));
    const sendFound = foundLink('ready', filters, t('readyList'));
    const refresh = () => {
        const chosen = written(all.filter(fits), filters.text, x => [x.ready.name, [...x.tags, ['', { he: `${x.time} דקות`, en: `${x.time} minutes` }]]],
            ({ ready }) => readyWorkout(ready).steps);
        found.replaceChildren(...byGoal(chosen));
        count.textContent = chosen.length === 0 ? t(filters.text.trim() ? 'searchNone' : gearShown.size > 0 ? 'foundNoneGear' : 'foundNone') : chosen.length === 1 ? t('foundOne') : t('foundMany', chosen.length);
        clear.hidden = Object.values(filters).every(f => !f.trim()) && gearShown.size === 0;
        sendFound.hidden = clear.hidden || chosen.length === 0;
        putFold();
    };
    /** Under the name of its goal, when both goals are in sight. */
    const byGoal = chosen => {
        // who marked a rope looks for a rope: what uses it comes first, and then what needs nothing
        const [using, others] = gearShown.size === 0 || gearShown.has('None') ? [[], chosen] : [chosen.filter(x => x.needs.length > 0), chosen.filter(x => x.needs.length === 0)];
        const first = using.sort((a, b) => a.ready.level - b.ready.level || a.time - b.time).map(x => readyCard(x.ready));
        return [...(first.length === 0 ? [] : [el('h2', {}, t('withGear')), ...first]), ...inGoals(others)];
    };
    const inGoals = chosen => goals().flatMap(([g, text]) => {
        const every = chosen.filter(x => x.ready.goal === g).sort((a, b) => a.ready.level - b.ready.level || numberOf(a.ready) - numberOf(b.ready) || a.time - b.time).map(x => readyCard(x.ready));
        const about = data.texts['note-' + g] ? el('p', { class: 'small muted' }, el('strong', {}, t('note-' + g + '-title')), ' ', t('note-' + g)) : null; // beside the workouts it speaks of
        const hidden = filters.goal || filters.text.trim() || openGoals.has(g) || every.length <= FIRST + 1 ? [] : every.splice(FIRST);
        const more = hidden.length === 0 ? null : el('button', {
            type: 'button', class: 'wide', 'aria-label': `${t('showMore', hidden.length)}, ${text}`, onclick: () => {
                openGoals.add(g);
                more.replaceWith(...hidden);
                hidden[0].querySelector('a').focus({ preventScroll: true });
            },
        }, t('showMore', hidden.length));
        const all = [...every, more, about].filter(x => x);
        return every.length === 0 ? [] : filters.goal ? all : [el('details', {
            class: 'part', open: !!filters.text.trim() || !foldedGoals.has(g), ontoggle: e => {
                filters.text.trim() || foldedGoals[e.target.open ? 'delete' : 'add'](g);
                putFold();
            },
        }, el('summary', {}, el('h2', {}, text), ' ', el('span', { class: 'muted' }, String(every.length + hidden.length))), ...all)];
    });
    const fold = el('button', {
        type: 'button', class: 'plain', onclick: () => {
            const parts = [...found.querySelectorAll('.part')];
            const isOpen = parts.some(p => p.open);
            parts.forEach(p => { p.open = !isOpen; });
        },
    });
    const putFold = () => {
        const parts = [...found.querySelectorAll('.part')];
        fold.hidden = parts.length < 2;
        fold.textContent = t(parts.some(p => p.open) ? 'foldAll' : 'unfoldAll');
    };
    const gear = gearFilter([...new Set(all.flatMap(x => x.needs))], refresh);
    refresh();
    return el('main', {},
        lists('ready'),
        el('section', { class: 'intro' }, heading(t('readyList'))),
        tagSearch(filters, all, refresh, 'searchReady'),
        buildLink(),
        familyLink(),
        strip(segments('filter-goal', t('goal'), [['', t('all')], [AEROBIC, t('sport-aerobic')], ...goals()], filters.goal, v => { filters.goal = v; })),
        el('div', { class: 'pills by-two' },
            pill(filters, 'length', t('length'), Object.keys(LENGTHS).map(l => [l, t('length' + l)]), refresh),
            pill(filters, 'level', t('level'), levels(), refresh),
            pill(filters, 'sport', t('sport'), [...new Set(data.ready.flatMap(r => r.sports))].filter(s => s !== AEROBIC && s !== 'standing').map(s => [s, t('sport-' + s)]), refresh),
            gear.button,
            standingOnly(filters, refresh)),
        gear.tags,
        el('div', { class: 'found' }, count, clear, fold),
        found,
        sendFound);
}

// ---- family workouts, on a television ----

const videoOf = at => `${at}-${language}`;
const familyLink = () => data.family.some((_, at) => videos.includes(videoOf(at))) ? el('a', { class: 'button wide', href: '#family' }, icon('tv'), t('family')) : null;

function familyPage() {
    return el('main', {},
        el('section', { class: 'intro' }, el('h1', {}, t('family')), el('p', {}, t('familyHelp'))),
        ...data.family.map((family, at) => videos.includes(videoOf(at)) ? familyCard(family, at) : null).filter(x => x),
        el('section', { class: 'card' }, el('p', {}, t('tvAny')), el('p', {}, t('familyChildren')), el('p', {}, t('familySpace')), el('p', { class: 'small muted' }, t('tvHelp')), care()));
}

/** A video as it is: the browser itself sends it to a television, which plays the file alone. */
function familyCard(family, at) {
    const workout = { ...readCode(family.code, isKnown).workout, name: say(family.name) };
    const status = el('p', { class: 'small', role: 'status' });
    const video = el('video', { controls: true, playsinline: true, preload: 'metadata', src: new URL(`../${videoFolder}/${videoOf(at)}.mp4`, import.meta.url).href, 'aria-label': workout.name });
    video.addEventListener('play', () => count('started'), { once: true });
    video.remote?.addEventListener('connect', () => {
        status.textContent = t('tvOn');
        video.play().catch(() => { });
    });
    video.remote?.addEventListener('disconnect', () => { status.textContent = ''; });
    const send = async () => {
        status.textContent = '';
        try {
            if (video.remote?.prompt) {
                await video.remote.prompt();
            } else if (video.webkitShowPlaybackTargetPicker) {
                video.webkitShowPlaybackTargetPicker();
            } else {
                status.textContent = t('tvNotHere');
            }
        } catch (error) {
            // NotAllowedError: the person closed the list of televisions
            status.textContent = error.name === 'NotAllowedError' ? '' : t(error.name === 'NotFoundError' ? 'tvNone' : 'tvNotHere');
        }
    };
    return el('section', { class: 'card family' },
        el('h2', {}, workout.name),
        video,
        el('button', { type: 'button', class: 'main wide', onclick: send }, icon('tv'), t('toTv')), status,
        el('p', {}, say(family.about)), el('p', { class: 'facts' }, facts(workout)),
        sharing('sendWorkout', workout.name, shared(workout), () => `${location.origin}${location.pathname}#family`, true));
}

function sent(code) {
    const { result, workout, at } = readCode(code, isKnown);
    if (result !== 'ok') {
        return el('main', {}, el('section', { class: 'card' }, el('h2', {}, t('sent')), el('p', { role: 'alert' }, t(result, at)), el('a', { href: '#', class: 'button' }, t('toToday'))));
    }
    const isMine = parse(load('mine')).includes(code);
    const ready = readyOf(code);
    return el('main', {},
        note(),
        gift ? el('section', { class: 'card greeting' }, el('h1', {}, wordsFor(gift.name).join(' ') + '!'), el('p', {}, t('giftAbout'))) : null,
        updates(workout.steps, how => changeExercises(code, how)),
        ...hero(!isMine && ready && numberOf(ready) ? t('beatNumber', numberOf(ready)) : t(isMine ? 'menuMine' : ready ? 'readyOne' : new Set(workout.steps.map(s => s.exercise)).size === 1 ? 'oneExercise' : 'sent'), workout, isMine || ready || new Set(workout.steps.map(s => s.exercise)).size === 1 ? null : t('sentBy'),
            isMine ? null : el('button', { type: 'button', class: 'plain wide', onclick: () => keep(workout) }, t('save')),
            ready && !isMine ? orders(ready, attachedOf(workout)) : null, warmChoice(workout)),
        list(workout),
        el('button', { type: 'button', class: 'wide', onclick: () => openEditor(workout) }, t('edit')));
}

/** Seconds of each side, when they are whole ones. */
const amountOf = step => step.unit === 's' && changesHalfway(step.exercise) && step.amount % 2 === 0 ? t('eachSide', step.amount / 2) : t(step.unit === 's' ? 'stepTime' : 'stepRepetitions', step.amount);

/** What is shown of a workout: a warm-up that was put before it, and then each exercise once, also when there are rounds. */
const shownOf = whole => {
    const { warm: before, workout } = apart(whole);
    return { groups: [...before.map(step => ({ step, times: 1 })), ...together(workout.steps)], count: before.length || warmUpOf(workout, n => data.exercises[n].warm.length > 0) };
};
const list = (workout, { groups, count: warming } = shownOf(workout)) => el('section', {},
    el('h2', {}, t('exercises')),
    ...groups.map(({ step, times }, i) => exerciseCard(step.exercise, `${i + 1}. ${nameOf(step.exercise)}`,
        `${times > 1 ? times + ' × ' : ''}${amountOf(step)} · ${t('stepRest', step.rest)}`, underCard(step.exercise), i < warming ? t('warm') : null)),
    el('p', { class: 'small muted' }, t('levels')));

/** What changed since the link was made, with a choice for each exercise. Nothing when the link is up to date. */
function updates(steps, change) {
    const isOld = step => data.exercises[step.exercise].revision > step.revision;
    const old = [...new Set(steps.filter(isOld).map(s => s.exercise))];
    if (old.length === 0) {
        return null;
    }
    const chosen = new Map(old.map(number => [number, data.exercises[number].replacedBy ?? number]));
    const choice = (number, other, text) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: `update-${number}`, checked: chosen.get(number) === other, onchange: () => chosen.set(number, other) }), ' ', text);
    const update = () => {
        keptMessage = t('updated');
        // The new code has the revisions of today, so this is asked again only when an exercise changes again.
        location.hash = change(step => {
            const exercise = isOld(step) ? chosen.get(step.exercise) : step.exercise;
            return isOld(step) ? { exercise, revision: data.exercises[exercise].revision } : step;
        });
    };
    return el('section', { class: 'card warning' },
        el('h2', {}, t('oldLink')),
        el('p', {}, t('oldLinkHelp')),
        ...old.map(number => {
            const { name, changed, notRecommended, replacedBy } = data.exercises[number];
            return el('fieldset', {},
                el('legend', {}, say(name)),
                el('p', {}, el('strong', {}, t(notRecommended ? 'notRecommended' : 'changed')), ' ', say(notRecommended ?? changed)),
                replacedBy ? choice(number, replacedBy, t('replace', nameOf(replacedBy))) : null,
                choice(number, number, t('keep')));
        }),
        el('button', { type: 'button', class: 'main', onclick: update }, t('update')));
}

async function copyLink(button, text) {
    try {
        await navigator.clipboard.writeText(text);
        button.textContent = t('copied');
    } catch {
        prompt(t('copyYourself'), text);
    }
}

async function sendLink(button, { title, text, url }) {
    if (navigator.share) {
        try {
            await navigator.share({ title, text, url });
            return;
        } catch (error) {
            if (error.name === 'AbortError') {
                return;
            }
        }
    }
    const before = [...button.childNodes];
    await copyLink(button, `${text}\n${url}`);
    setTimeout(() => button.replaceChildren(...before), 2000);
}

// ---- adding to a workout or a program that is kept ----

const plus = (key, name, onclick) => el('button', { type: 'button', class: 'send', 'aria-label': `${t(key)}: ${name}`, onclick }, icon('make'), t(key));
const toWorkout = number => data.exercises[number].notRecommended ? null : plus('addToWorkout', nameOf(number), () => {
    const { sets, revision } = data.exercises[number];
    chooseWhere({
        title: 'addToWorkout', none: 'addNoWorkouts', full: 'tooMuch', open: 'addOpenWorkout', name: nameOf(number),
        kept: parse(load('mine')).map(code => {
            const { result, workout } = readCode(code, isKnown);
            return result !== 'ok' ? null : { code, name: workout.name ?? t('defaultName'), about: facts(workout), more: extendWorkout(workout, { exercise: number, revision, sets }) };
        }),
        put: (from, to) => change(codes => ({ codes: swap(codes, from, to) })), codeOf: more => more,
        make: () => {
            const code = writeCode({ ...workoutOf(number), name: null });
            building ??= code; // a workout that is being built already isn't lost
            go('edit.' + code);
            scrollTo(0, 0);
        },
    });
});
const toProgram = workout => plus('addToProgram', workout.name ?? t('defaultName'), () => {
    const named = { ...workout, name: workout.name ?? t('defaultName') };
    chooseWhere({
        title: 'addToProgram', none: 'addNoPrograms', full: 'programTooMuch', open: 'addOpenProgram', name: named.name,
        kept: parsePrograms(load('programs')).map(({ code, at, done }) => {
            const { result, program } = readProgram(code, isKnown);
            return result !== 'ok' ? null : { code: { code, at, done }, name: programName(program), about: programFacts(program), more: extendProgram(program, { at, done }, named) };
        }),
        put: (from, to) => {
            const all = swapProgram(parsePrograms(load('programs')), from.code, to);
            return all && save('programs', JSON.stringify(all));
        }, codeOf: more => more.code,
        make: () => {
            const code = writeProgram(fromWeek([named], { weeks: 4, name: t('programDefault'), seconds: null, rounds: null }));
            startedProgram = code;
            go('edit.' + code);
            scrollTo(0, 0);
        },
    });
});

/** Asks where to add, among what the person keeps, or in a new one. What was added can be taken back at once. */
function chooseWhere({ title, none, full, open, name, kept, put, codeOf, make }) {
    const some = kept.filter(x => x);
    const add = ({ code, name: where, more }) => {
        const isKept = put(code, more);
        const said = el('p', { role: 'status', tabindex: -1 }, t(isKept ? 'addedTo' : 'notSaved', name, where));
        const undo = el('button', {
            type: 'button', onclick: () => {
                said.textContent = t(put(more, code) ? 'addUndone' : 'notSaved');
                buttons.remove();
                said.focus();
            },
        }, t('undo'));
        const buttons = el('div', { class: 'buttons' }, el('button', { type: 'button', class: 'main', onclick: () => { box.close(); go(codeOf(more)); scrollTo(0, 0); } }, t(open)), undo);
        list.replaceChildren(said, ...(isKept ? [buttons] : []));
        said.focus();
    };
    const list = el('div', {},
        some.length === 0 ? el('p', {}, t(none)) : null,
        ...some.map(one => el('button', { type: 'button', class: 'wide where', disabled: one.more === null, onclick: () => add(one) },
            el('strong', {}, el('bdi', {}, one.name)), el('span', { class: 'small' }, one.more === null ? t(full) : one.about))),
        el('button', { type: 'button', class: some.length === 0 ? 'main wide' : 'wide', onclick: () => { box.close(); make(); } }, t(title === 'addToWorkout' ? 'addNewWorkout' : 'addNewProgram')));
    const box = openBox(t(title), list);
}

// ---- my workouts ----

const linkOf = code => `${location.origin}${location.pathname}#${code}`;

/** Changes what is kept. It is read again first: another tab may have added something. */
function change(how) {
    const result = how(parse(load('mine')));
    return result.codes && save('mine', JSON.stringify(result.codes)) ? result : null;
}

/** Writes that a workout was done, on this device only. A workout that can't be a link isn't written. */
function record(workout, minutes) {
    const code = writeCode({ ...workout, name: workout.name ?? t('defaultName') });
    return code !== null && save('done', JSON.stringify(addDone(parseDone(load('done')), code, minutes, new Date())));
}

/** What the person did, under their workouts. */
function doneCard(refresh) {
    const all = parseDone(load('done'));
    const last = week(all, new Date());
    const without = some => refresh(save('done', JSON.stringify(some)) ? null : t('notSaved'));
    const row = (e, i) => {
        const name = readCode(e.code, isKnown).workout?.name ?? t('defaultName');
        const day = new Date(`${e.day}T12:00`).toLocaleDateString(language === 'he' ? 'he-IL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'numeric' });
        return el('li', {},
            el('a', { href: '#' + e.code }, el('strong', {}, el('bdi', {}, name)), el('span', { class: 'small muted amount' }, `${day} · ${t('doneMinutes', e.minutes)}`)),
            el('button', { type: 'button', 'aria-label': `${t('delete')}: ${name}, ${day}`, onclick: () => without(parseDone(load('done')).filter((_, at) => at !== i)) }, t('delete')));
    };
    const SHOWN = 7;
    return el('section', {},
        el('h2', {}, t('done')),
        all.length === 0 ? el('p', {}, t('doneNone')) : el('p', {}, last.count === 0 ? t('doneWeekNone') : last.count === 1 ? t('doneWeekOne', last.minutes) : t('doneWeek', last.count, last.minutes)),
        all.length === 0 ? null : el('ul', { class: 'card mine' }, ...all.slice(0, SHOWN).map(row)),
        all.length <= SHOWN ? null : el('details', { class: 'card' }, el('summary', {}, t('doneEarlier', all.length - SHOWN)), el('ul', { class: 'mine' }, ...all.slice(SHOWN).map((e, i) => row(e, i + SHOWN)))),
        el('p', { class: 'small muted' }, t('doneWhere')),
        all.length === 0 ? null : el('button', { type: 'button', class: 'plain', onclick: () => confirm(t('doneClearAsk')) && without([]) }, t('doneClear')));
}

// ---- programs ----

const programName = program => program.name ?? t('programDefault');
/** The person's place in a program that is kept, or in one that was only opened, as long as the page is open. */
const visited = new Map();
const placeOfProgram = code => parsePrograms(load('programs')).find(p => p.code === code) ?? visited.get(code) ?? { at: 0, done: [] };

/** Moving in a program keeps it: who did a workout of it goes on from there the next time. */
function moveIn(code, to) {
    visited.set(code, to);
    return save('programs', JSON.stringify(placeIn(parsePrograms(load('programs')), code, to)));
}

const programFacts = program => [t(program.weeks === 1 ? 'programOneWeek' : 'programManyWeeks', program.weeks), t(program.week.length === 1 ? 'programOnce' : 'programTimes', program.week.length)].join(' · ');
const programPlace = (program, at) => at >= countOf(program) ? t('programDone')
    : t('programPlace', Math.floor(at / program.week.length) + 1, program.weeks, at % program.week.length + 1, program.week.length);
const programRules = program => [
    program.seconds ? t('programSeconds', program.seconds.from, program.seconds.amount) : null,
    program.rounds ? t(program.rounds.amount === 1 ? 'programRound' : 'programRounds', program.rounds.from, program.rounds.amount) : null,
].filter(x => x).join(' ');

const shareProgram = (program, hasWords) => sharing('sendProgram', programName(program), `${t('kindProgram', programName(program))}\n${programFacts(program)}\n${t('shareTv')}\n${t('shareNote')}`,
    () => linkOf(writeProgram(program)), hasWords);

function keepProgram(program) {
    const code = writeProgram(program);
    const isKept = code !== null && moveIn(code, placeOfProgram(code));
    message = isKept ? t('programSaved', programName(program)) : t('notSaved');
    isKept && location.hash !== '#' + code ? go(code) : show();
    scrollTo(0, 0);
}

/** A program from a link, a ready one or a kept one: the workout that comes now, with its start, and the week it is in. */
function followed(code) {
    const { result, program, at: unknownAt } = readProgram(code, isKnown);
    if (result !== 'ok') {
        return el('main', {}, el('section', { class: 'card' }, el('h2', {}, t('program')), el('p', { role: 'alert' }, t(result === 'unknown' ? 'programUnknown' : result, unknownAt)), el('a', { href: '#', class: 'button' }, t('toToday'))));
    }
    const total = countOf(program);
    const { at: kept, done } = placeOfProgram(code);
    const at = Math.min(kept, total);
    const isOver = at === total;
    const comes = place => withWarm(workoutAt(program, place, changesHalfway), warm, data.exercises);
    const isMine = parsePrograms(load('programs')).some(p => p.code === code);
    const isReady = data.programs.some(p => Object.values(p.code).includes(code));
    const workout = isOver ? null : { ...comes(at), program: code, at };
    const size = program.week.length;
    const first = Math.floor(Math.min(at, total - 1) / size) * size; // of the week
    const move = to => {
        message = moveIn(code, to) ? null : t('notSaved');
        show();
        announce(`${programPlace(program, to.at)} · ${t('programProgress', to.done.length, total)}`);
    };
    const update = how => writeProgram(fromWeek(program.week.map(p => program.workouts[p - 1]).map(w => ({ ...w, steps: w.steps.map(s => ({ ...s, ...how(s) })) })), program));
    return el('main', {},
        note(),
        el('section', { class: 'card' },
            el('h1', {}, el('bdi', {}, programName(program))),
            el('p', { class: 'facts' }, programFacts(program)),
            el('p', {}, el('strong', {}, t('needs') + ': '), needsText(needsOfProgram(program))),
            shareProgram(program, true),
            el('p', {}, el('strong', {}, programPlace(program, at))),
            el('progress', { max: total, value: done.length, 'aria-label': t('programProgress', done.length, total) }),
            el('p', { class: 'small muted' }, t('programProgress', done.length, total)),
            isOver ? el('button', { type: 'button', class: 'main wide', onclick: () => move({ at: 0, done: [] }) }, t('programAgain')) : null,
            isMine || isReady ? null : el('p', {}, t('sentBy')),
            isMine ? null : el('button', { type: 'button', class: 'wide', onclick: () => keepProgram(program) }, t('programKeep'))),
        updates(program.workouts.flatMap(w => w.steps), how => {
            const now = update(how);
            isMine && now && moveIn(now, { at, done });
            return now ?? code;
        }),
        ...(workout ? hero(t('programNext'), workout, null, warmChoice(workout)) : []),
        el('div', { class: 'buttons' },
            at === 0 ? null : el('button', { type: 'button', onclick: () => move({ at: at - 1, done }) }, t('programBack')),
            isOver ? null : el('button', { type: 'button', onclick: () => move({ at: at + 1, done }) }, t('programSkip'))),
        el('section', {},
            el('h2', {}, t('programInWeek', first / size + 1)),
            el('ol', { class: 'card mine' }, ...program.week.map((_, i) => {
                const one = comes(first + i);
                const isDone = done.includes(first + i);
                const name = one.name ?? t('defaultName');
                return el('li', {}, el('a', { href: '#' + writeCode(one), 'aria-current': first + i === at ? 'step' : null }, el('strong', {}, `${i + 1}. `, el('bdi', {}, name)),
                    el('span', { class: 'small muted amount' }, facts(one)),
                    !isDone && first + i < at ? el('span', { class: 'small muted amount' }, t('programMissed')) : null),
                el('button', { type: 'button', 'aria-pressed': String(isDone), 'aria-label': `${t('programMarked')}: ${i + 1}. ${name}`, onclick: () => move(mark({ at, done }, first + i, !isDone)) }, isDone ? '✓ ' + t('programMarked') : t('programMark')));
            })),
            el('p', { class: 'small muted' }, t('programMarkHelp')),
            programRules(program) ? el('p', {}, programRules(program)) : null,
            el('p', { class: 'small muted' }, t('programWhere'))),
        el('a', { class: 'button wide', href: '#edit.' + code }, t('programEdit')));
}

/** The ready programs, and the way to make one. */
/** A few questions, and a workout for the answers. */
const buildPage = builder({
    note, go, show, keepProgram, hero: (...all) => hero(...all), list: workout => list(workout), openEditor, keep: workout => keep(workout), minutesOf, levels,
});
const buildLink = () => el('a', { class: 'button wide', href: '#build' }, icon('wand'), t('build'));

const shownPrograms = { goal: '', text: '' };
const needsOfProgram = program => [...new Set(program.workouts.flatMap(needsOf))];

/** The sports that all the ready workouts of this goal are for. */
const sportsOf = goal => ['run', 'skate', 'swim', 'climb'].filter(s => data.ready.some(r => r.goal === goal) && data.ready.every(r => r.goal !== goal || r.sports.includes(s)));

function programsPage() {
    const all = data.programs.map(p => {
        const { program } = readProgram(p.code[language], isKnown);
        const needs = needsOfProgram(program);
        return { ...p, program, needs, tags: [['', data.goals[p.goal]], tag('level' + p.level), ...sportsOf(p.goal).map(s => tag('sport-' + s)), ...tagsOf(needs)] };
    });
    const between = el('div', { class: 'between' }, buildLink(), el('a', { href: '#newprogram', class: 'button wide' }, t('programMake')), myPrograms());
    const challenges = el('section', { class: 'challenges' }, el('h2', {}, t('challenges')), ...challengeCards());
    const sendFound = foundLink('programs', shownPrograms, t('programs'));
    const found = el('div');
    const count = el('p', { class: 'facts', role: 'status' });
    const clear = el('button', { type: 'button', class: 'plain', onclick: () => { shownPrograms.goal = shownPrograms.text = ''; gearShown.clear(); show(); } }, t('clear'));
    const refresh = () => {
        const chosen = written(all.filter(p => (!shownPrograms.goal || p.goal === shownPrograms.goal) && hasGear(p.needs)), shownPrograms.text,
            p => [p.name, p.tags], p => p.program.workouts.flatMap(w => w.steps));
        found.replaceChildren(...chosen.map(({ level, name, about, code, program, needs }) =>
            el('div', { class: 'card shareable' }, el('a', { href: '#' + code[language], class: 'ready' }, still(program.workouts[0].steps[0].exercise),
                el('span', {}, el('strong', {}, say(name)), el('span', { class: 'line' }, say(about)), el('span', { class: 'facts' }, `${t('level' + level)} · ${programFacts(program)}`), needTags(needs.length === 0 ? ['None'] : needs))),
                shareProgram(program))));
        count.textContent = chosen.length === 0 ? t(shownPrograms.text.trim() ? 'searchNone' : 'programsNone') : chosen.length === 1 ? t('programsOne') : t('programsMany', chosen.length);
        clear.hidden = !shownPrograms.goal && !shownPrograms.text.trim() && gearShown.size === 0;
        sendFound.hidden = clear.hidden || chosen.length === 0;
        between.hidden = challenges.hidden = !!shownPrograms.text.trim(); // so what is found is right under the search
    };
    const gear = gearFilter([...new Set(all.flatMap(p => p.needs))], refresh);
    refresh();
    return el('main', {},
        note(),
        lists('programs'),
        el('section', { class: 'intro' }, heading(t('programs'))),
        tagSearch(shownPrograms, all, refresh, 'searchPrograms'),
        challenges,
        between,
        el('section', {}, el('h2', {}, t('programsReady')), el('p', {}, t('programsGrow')),
            el('div', { class: 'pills' }, pill(shownPrograms, 'goal', t('goal'), goals().filter(([g]) => data.programs.some(p => p.goal === g)), refresh), gear.button),
            gear.tags,
            el('div', { class: 'found' }, count, clear),
            found,
            sendFound,
            el('p', { class: 'small muted' }, t('programsJudgement'))));
}

let hiddenProgram = load('hiddenProgram'); // the program and the place in it, so it comes back when the person goes on with it

/** On the first page: the program that was used last, as long as it isn't over and wasn't hidden. */
function nextInProgram() {
    const { code, at } = parsePrograms(load('programs'))[0] ?? {};
    const { result, program } = code ? readProgram(code, isKnown) : {};
    const place = `${at} ${code}`;
    if (result !== 'ok' || at >= countOf(program) || hiddenProgram === place) {
        return null;
    }
    const hide = el('button', {
        type: 'button', class: 'plain', 'aria-label': t('programHideLong'), onclick: () => {
            save('hiddenProgram', hiddenProgram = place);
            message = t('programHidden');
            show();
        },
    }, t('programHide'));
    return el('section', { class: 'my-program' }, el('div', { class: 'found' }, el('h2', {}, t('programYours')), hide), el('div', { class: 'card shareable' }, el('a', { href: '#' + code, class: 'ready' },
        still(workoutAt(program, at, changesHalfway).steps[0].exercise),
        el('span', {}, el('strong', {}, el('bdi', {}, programName(program))), el('span', { class: 'line' }, t('programNext'), ': ', el('bdi', {}, workoutAt(program, at, changesHalfway).name ?? t('defaultName'))),
            el('span', { class: 'facts' }, programPlace(program, at))))));
}

/** The programs that are kept, each with the place in it. */
function myPrograms() {
    const all = parsePrograms(load('programs'));
    return all.length === 0 ? null : el('section', {},
        el('h2', {}, t('programsMine')),
        el('ul', { class: 'card mine' }, ...all.map(({ code, at }) => {
            const { program } = readProgram(code, () => true);
            const name = programName(program);
            return el('li', {},
                el('a', { href: '#' + code }, el('strong', {}, el('bdi', {}, name)), el('span', { class: 'small muted amount' }, programPlace(program, at))),
                shareProgram(program),
                el('button', {
                    type: 'button', 'aria-label': `${t('delete')}: ${name}`, onclick: () => {
                        if (confirm(t('deleteAsk', name))) {
                            visited.delete(code);
                            const isKept = save('programs', JSON.stringify(parsePrograms(load('programs')).filter(p => p.code !== code)));
                            message = isKept ? null : t('notSaved');
                            show();
                        }
                    },
                }, t('delete')));
        })));
}

let startedProgram = null; // a new program that began from a workout
function editProgram(code) {
    const own = parse(load('mine')).map(c => readCode(c, isKnown)).filter(r => r.result === 'ok').map(r => r.workout);
    return programEditor({
        program: code ? readProgram(code, isKnown).program : null, isNew: code === null || code === startedProgram,
        from: { own, ready: data.ready.map(r => ({ goal: r.goal, level: r.level, workout: readyWorkout(r, 'rounds', times, seconds, 'none') })) },
        note: note(), keep: keepProgram, share: shareProgram, minutesOf, needsOf, hasSides: changesHalfway,
        onChange: draft => history.replaceState(null, '', '#' + (draft ? 'edit.' + draft : 'newprogram')),
    });
}

function keep(workout) {
    const result = change(codes => add(codes, workout, t('defaultName')));
    message = result ? t('saved', readCode(result.code, isKnown).workout?.name) : t('notSaved');
    if (result) {
        location.hash === '#' + result.code ? show() : go(result.code);
    } else {
        show();
    }
    scrollTo(0, 0);
}

function mine() {
    const codes = parse(load('mine'));
    const programs = parsePrograms(load('programs'));
    const box = el('textarea', { id: 'paste', rows: 3, dir: 'ltr' });
    const refresh = text => {
        message = text;
        show();
    };
    return el('main', {},
        note(),
        el('section', { class: 'intro' }, heading(t('mine')), codes.length === 0 ? el('p', {}, t('mineNone')) : null),
        el('a', { href: '#new', class: 'button main wide' }, t('make')),
        codes.length === 0 ? null : el('ul', { class: 'card mine' }, ...codes.map(code => {
            const { result, workout } = readCode(code, isKnown);
            const name = workout?.name ?? t(result === 'ok' ? 'defaultName' : 'sent');
            const about = workout && workout.steps.every(s => s.unit === 's') ? t('roundsMany', workout.rounds, minutes(timeline(workout, changesHalfway))) : '';
            return el('li', {},
                el('a', { href: '#' + code }, el('strong', {}, el('bdi', {}, name)), el('span', { class: 'small muted amount' }, workout?.rounds === 1 && about ? t('roundsOne', minutes(timeline(workout, changesHalfway))) : about)),
                workout ? share(workout) : null,
                el('button', {
                    type: 'button', 'aria-label': `${t('delete')}: ${name}`, onclick: () => {
                        if (confirm(t('deleteAsk', name))) {
                            refresh(change(all => ({ codes: all.filter(c => c !== code) })) ? null : t('notSaved'));
                        }
                    },
                }, t('delete')));
        })),
        myPrograms(),
        doneCard(refresh),
        el('details', { class: 'card' },
            el('summary', {}, t('backup')),
            el('p', { class: 'small' }, t('mineWhere')),
            codes.length + programs.length === 0 ? null : el('button', { type: 'button', onclick: e => copyLink(e.currentTarget, [...codes, ...programs.map(p => p.code)].map(linkOf).join('\n')) }, t('copyAll')),
            el('p', {}, el('label', { for: 'paste' }, t('paste')), box),
            el('button', {
                type: 'button', onclick: () => {
                    const result = change(all => bringBack(all, box.value));
                    const more = bringPrograms(parsePrograms(load('programs')), box.value);
                    const isKept = result && save('programs', JSON.stringify(more.all));
                    const left = isKept ? result.left + more.left : 0;
                    refresh(!isKept ? t('notSaved') : t('brought', result.found + more.found, result.added + more.added) + (left > 0 ? ' ' + t('broughtFull', left, MOST, MOST_PROGRAMS) : ''));
                    scrollTo(0, 0);
                },
            }, t('bring'))));
}

/** Goes to another page of this one, with its message. */
function go(hash) {
    keptMessage = message;
    location.hash = hash;
}

function openEditor(workout) {
    const code = writeCode(workout);
    message = null;
    go(code ? 'edit.' + code : 'new');
    scrollTo(0, 0);
}

function edit(code) {
    if (code && isProgram(code)) {
        return editProgram(code);
    }
    const isNew = code === null || code === building;
    return editor({
        workout: code ? readCode(code, isKnown).workout : null, isNew,
        note: code === null ? el('div', {}, ...[note(), buildLink()].filter(x => x)) : note(), care: care(), start,
        voice: (workout, back) => {
            const parts = timeline(workout, changesHalfway);
            return canSpeak(workout, parts) ? voiceButton(workout, parts, { back }) : null;
        },
        keep: workout => {
            building = isNew ? null : building;
            keep(workout);
        },
        minutesOf,
        // The address holds the draft, so a refresh doesn't lose it.
        onChange: draft => {
            building = isNew ? draft : building;
            history.replaceState(null, '', '#' + (draft ? 'edit.' + draft : 'new'));
        },
        share,
    });
}

// ---- the clock ----

const start = workout => afterNotice(() => startNow(workout));

function startNow(workout) {
    wakeSound();
    useBells(!isCalm(workout), bringFile);
    count('started');
    keepScreenOn(true);
    message = null;
    document.body.classList.remove('has-menu');
    const parts = timeline(workout, changesHalfway);
    running = { workout, parts, state: begin(performance.now()), timer: setInterval(() => send('tick'), 100), show: player(parts, workout) };
    running.show();
    scrollTo(0, 0);
}

function send(event) {
    if (!running) {
        return;
    }
    if (running.track) {
        sendToTrack(event);
        return;
    }
    if (event === 'resume' || event === 'skip') {
        wakeSound();
    }
    const before = running.state;
    const { state, cues } = next(running.parts, before, event, performance.now());
    running.state = state;
    if (cues.length > 0) {
        play(cues.at(-1));
    }
    if (state.status === 'over') {
        end(state.isWhole ? 'finished' : 'ended');
        return;
    }
    if (state.status !== before.status) {
        keepScreenOn(state.status === 'running');
    }
    running.show();
}

// ---- a workout that is heard ----

// ---- hearing a song before choosing it ----

const SAMPLE_FROM = 30; // seconds: after the opening of the song
let sample = null; // {name, audio}: the song that is heard, or on its way

function stopSample() {
    sample?.audio.pause();
    sample = null;
    showSample();
}

function showSample() {
    for (const button of document.querySelectorAll('.sample')) {
        const isOn = button.value === sample?.name;
        button.replaceChildren(icon(isOn ? 'stop' : 'play'));
        button.setAttribute('aria-label', t(isOn ? 'sampleStop' : 'samplePlay', titleOf(button.value)));
        button.classList.toggle('is-waiting', isOn && sample.audio.paused);
    }
}

async function playSample(name) {
    stopSample();
    const audio = new Audio();
    const mine = sample = { name, audio };
    showSample();
    let url = null;
    try {
        url = URL.createObjectURL(new Blob([await bringFile(name)], { type: 'audio/mpeg' }));
        if (sample !== mine) {
            return; // stopped, or another song was chosen meanwhile
        }
        audio.addEventListener('ended', () => sample === mine && stopSample());
        audio.src = url;
        audio.currentTime = SAMPLE_FROM;
        await audio.play();
        showSample();
    } catch (error) {
        if (sample === mine) {
            console.error(error);
            stopSample();
            announce(t('songFailed'));
        }
    } finally {
        url && audio.addEventListener('pause', () => URL.revokeObjectURL(url), { once: true });
        url && audio.paused && URL.revokeObjectURL(url);
    }
}

const sampleButton = name => {
    const isOn = sample?.name === name;
    return el('button', {
        type: 'button', class: 'sample', value: name, 'aria-label': t(isOn ? 'sampleStop' : 'samplePlay', titleOf(name)),
        onclick: () => sample?.name === name ? stopSample() : playSample(name),
    }, icon(isOn ? 'stop' : 'play'));
};

let isMusicOpen = false; // the page is drawn again at each mark, and the list stays as it was
const songsHeard = workout => songsFor(workout).filter(name => isHeard(workout, name));
const STOCK = 5; // songs in the phone, enough for a workout of some twelve minutes

/** A phone plays only what a tap began. So the tap plays a moment of silence, and the same player may then play the workout when it is ready. */
function openPlayer() {
    const silence = 2400; // samples, a tenth of a second or so
    const audio = new Audio(URL.createObjectURL(new Blob([wavHeader(silence), new Int16Array(silence)], { type: 'audio/wav' })));
    audio.play().catch(() => { }); // then the workout opens as paused, and a tap goes on
    return audio;
}

/** The button that starts a workout with the voice, and what it says. One tap makes the sound and starts it as soon as it is ready. */
function voiceButton(workout, parts, { choose = null, back = show } = {}) {
    const status = el('p', { class: 'small', role: 'status' });
    const button = el('button', {
        type: 'button', class: 'main', onclick: () => afterNotice(async () => {
            const audio = openPlayer();
            keepScreenOn(true);
            choose && (choose.disabled = true);
            save('voiceUsed', '1');
            const bar = el('progress', { max: 1, value: 0, 'aria-label': t('speakerWait') });
            const stage = el('span', {}, t('speakerWait'));
            const percent = el('span', { 'aria-hidden': 'true' });
            // Drawing the page again takes this button away, and then nothing starts.
            const cancel = el('button', { type: 'button', class: 'is-preparing', onclick: () => { keepScreenOn(false); back(); } }, t('speakerCancel'));
            const isWanted = () => cancel.isConnected && !running;
            button.replaceWith(cancel);
            status.replaceChildren(stage, ' ', percent, bar, el('span', { class: 'muted' }, t('speakerSoon')));
            let done = 0;
            const progress = (what, part) => {
                done = Math.max(done, part); // a file that began again doesn't take it back
                stage.textContent === t('speaker-' + what) || (stage.textContent = t('speaker-' + what));
                percent.textContent = `${Math.round(done * 100)}%`;
                bar.value = done;
            };
            try {
                const made = await makeTrack(workout, parts, songsHeard(workout), !isCalm(workout), progress, !!gift);
                if (isWanted()) {
                    startTrack(workout, made, audio);
                }
            } catch (error) {
                console.error(error);
                if (!isWanted()) {
                    return;
                }
                keepScreenOn(false);
                await lookForUpdate(true); // perhaps this page is an old one, whose sounds are gone
                if (loadUpdate()) {
                    return;
                }
                cancel.replaceWith(button);
                status.textContent = t('speakerFailed');
            } finally {
                choose && (choose.disabled = false);
            }
        }),
    }, icon('sound'), t('speakerStart'));
    return { button, status };
}

/** A workout for a speaker: the button, and a card with the music. */
function speaker(workout, parts) {
    if (load('voiceUsed')) { // only for those who train with it
        setTimeout(() => stockSongs(songsHeard(workout), STOCK), 1500);
    }
    const mark = (names, isWanted, place) => {
        names.forEach(name => hear(workout, name, isWanted));
        show(); // a sound that is ready has the songs from before
        document.querySelector(`.speaker [value="${place}"]`).focus();
    };
    const box = (value, names, title) => {
        const heard = names.filter(name => isHeard(workout, name)).length;
        const input = el('input', { type: 'checkbox', value, checked: heard === names.length, onchange: e => mark(names, e.target.checked, value) });
        input.indeterminate = heard > 0 && heard < names.length;
        return el('label', {}, input, el('span', {}, title));
    };
    const choose = el('fieldset', { class: 'gear', 'aria-label': t('music') }, ...GENRES.map(genre => {
        const names = songsFor(workout).filter(name => genreOf(name) === genre);
        return names.length === 0 ? null : el('div', { class: 'genre', role: 'group', 'aria-label': t('genre-' + genre) },
            el('div', { class: 'whole' }, box('genre-' + genre, names, t('genre-' + genre))),
            ...names.map(name => el('div', { class: 'song' }, box(name, [name], el('bdi', {}, titleOf(name))), sampleButton(name))));
    }).filter(x => x));
    const { button, status } = voiceButton(workout, parts, { choose });
    const card = el('section', { class: 'card speaker' },
        el('details', { class: 'songs', open: isMusicOpen, ontoggle: e => isMusicOpen = e.currentTarget.open },
            el('summary', {}, el('strong', {}, t('music')), ' ', el('span', { class: 'muted' }, t('musicChosen', songsFor(workout).filter(name => isHeard(workout, name)).length, songsFor(workout).length))),
            el('p', { class: 'small muted' }, t('musicHelp')),
            choose),
        el('details', {}, el('summary', {}, t('speakerTitle')), el('p', {}, t('speakerHelp')), el('p', { class: 'small muted' }, t('speakerAi'))));
    return { button, status, card };
}

function startTrack(workout, { sound, parts, songAt, nextSong, countAt }, audio) {
    count('started');
    keepScreenOn(true); // the person may still lock it, and the sound goes on
    setTimeout(() => stockSongs(songsHeard(workout), 1, true), 5000); // each workout adds a song for the next ones
    let url = URL.createObjectURL(sound);
    URL.revokeObjectURL(audio.src); // the silence
    audio.src = url;
    const session = navigator.mediaSession;
    audio.addEventListener('ended', () => { send('tick'); URL.revokeObjectURL(url); });
    audio.addEventListener('pause', () => send('tick'));
    audio.addEventListener('playing', () => send('tick'));
    const handlers = { play: () => send('resume'), pause: () => send('pause'), nexttrack: () => send('skip') };
    const listen = isOn => {
        for (const [action, handler] of Object.entries(handlers)) {
            try {
                session?.setActionHandler(action, isOn ? handler : null);
            } catch {
                // This phone has no such button.
            }
        }
    };
    if (session && 'MediaMetadata' in window) {
        session.metadata = new MediaMetadata({ title: workout.name ?? t('title'), artist: t('title') });
    }
    listen(true);
    message = null;
    stopSample();
    document.body.classList.remove('has-menu');
    const track = {
        audio, countAt,
        isChanging: false, // for the moment in which the sound is replaced its clock says nothing
        song: () => songAt(audio.currentTime),
        hasMore: songsFor(workout).filter(name => isHeard(workout, name)).length > 1,
        /** Makes the rest of the sound with the next song, while this one is still heard, and goes on from the same place. */
        async next() {
            const longer = await nextSong(audio.currentTime + 1);
            if (running?.track !== track || audio.ended) {
                return;
            }
            const [at, isPaused, old] = [audio.currentTime, audio.paused, url];
            const use = async address => {
                await new Promise((done, failed) => {
                    audio.addEventListener('loadedmetadata', done, { once: true });
                    audio.addEventListener('error', () => failed(audio.error), { once: true });
                    audio.src = address;
                });
                audio.currentTime = at;
            };
            track.isChanging = true;
            url = URL.createObjectURL(longer.sound);
            try {
                await use(url);
                longer.use(); // and with it the name on the screen
                URL.revokeObjectURL(old);
            } catch (error) { // the phone can't play it: back to the sound that was
                URL.revokeObjectURL(url);
                url = old;
                await use(url);
                throw error;
            } finally {
                track.isChanging = false;
                if (!isPaused && running?.track === track) {
                    audio.play().catch(() => send('tick')); // refused: it shows as paused, and a tap goes on
                }
            }
        },
        /** When it is finished the last words are still heard; when the person ended it, silence. */
        leave(isFinished) {
            listen(false);
            if (!isFinished) {
                audio.pause();
                URL.revokeObjectURL(url);
            }
        },
    };
    running = { workout, parts, track, state: begin(0), timer: setInterval(() => send('tick'), 100), show: player(parts, workout, track) };
    if (countAt) {
        const follow = () => {
            if (running?.track === track) {
                track.follow();
                requestAnimationFrame(follow);
            }
        };
        requestAnimationFrame(follow);
    }
    audio.play().catch(() => send('tick')); // refused: it shows as paused, and a tap goes on
    running.show();
    scrollTo(0, 0);
}

function sendToTrack(event) {
    const { audio } = running.track;
    let { skipped } = running.state;
    if (event === 'stop') {
        end('ended');
        return;
    }
    if (running.track.isChanging) {
        return;
    }
    if (event === 'pause') {
        audio.pause();
    } else if (event === 'resume') {
        audio.play().catch(() => { });
    } else if (event === 'skip') {
        const { index } = running.state;
        skipped += running.parts[index].part === 'work' ? 1 : 0;
        audio.currentTime = beginning(running.parts, index + 1) / 1000;
    }
    const before = running.state.status;
    const state = place(running.parts, audio.currentTime * 1000, { status: audio.paused ? 'paused' : 'running', skipped });
    running.state = state;
    if (state.status === 'over') {
        end(state.isWhole ? 'finished' : 'ended');
        return;
    }
    if (state.status !== before) {
        keepScreenOn(state.status === 'running');
    }
    running.show();
}

function end(text) {
    const { program, at } = running.workout; // when it is one of a program
    if (text === 'finished' && program) {
        moveIn(program, mark(placeOfProgram(program), at, true));
    }
    const isRecorded = text === 'finished' && record(running.workout, minutes(running.parts));
    const done = { steps: running.parts.filter(p => p.part === 'work').length, minutes: minutes(running.parts) };
    clearInterval(running.timer);
    running.track?.leave(running.state.status === 'over');
    running.large?.close();
    running = null;
    keepScreenOn(false);
    message = !text ? null : text === 'finished' ? `${t('finished', done.steps, done.minutes)}${isRecorded ? ' ' + t('recorded') : ''}` : t(text);
    doneMessage = text === 'finished' ? message : null;
    announce('');
    show();
    scrollTo(0, 0);
}

/**
 * The large screen over the clock: all of the glass, and on its side. A tap stops and goes on, as with a film, and at the edge there are a few small buttons.
 * @param {HTMLButtonElement?} nextSong the button of the page under it, when there is another song.
 */
function largeScreen(parts, workout, nextSong) {
    const { box, show: showAt } = tvScreen(workout, parts);
    const close = () => {
        document.removeEventListener('fullscreenchange', left);
        document.fullscreenElement && document.exitFullscreen().catch(() => { });
        shell.remove();
    };
    const left = () => document.fullscreenElement || close();
    const shell = el('div', { class: 'large' }, box);
    const small = (picture, label, onclick) => el('button', { type: 'button', 'aria-label': label, title: label, onclick }, icon(picture));
    const change = () => send(running.state.status === 'paused' ? 'resume' : 'pause');
    const pause = small('pause', t('pause'), change);
    const song = nextSong && small('song', t('songNext'), () => nextSong.click());
    box.append(
        el('button', { type: 'button', class: 'tv-tap', tabindex: '-1', 'aria-hidden': 'true', onclick: change }), // the button beside it does the same
        el('div', { class: 'tv-buttons' }, small('close', t('close'), close), pause, small('skip', t('skip'), () => send('skip')), song));
    let shownPaused = false;
    const showButtons = isPaused => {
        if (isPaused !== shownPaused) {
            pause.replaceChildren(icon(isPaused ? 'play' : 'pause'));
            pause.title = pause.ariaLabel = t(isPaused ? 'goOn' : 'pause');
            shownPaused = isPaused;
        }
        if (song && song.title !== nextSong.textContent) { // it waits, it failed, or it is ready again
            song.title = song.ariaLabel = nextSong.textContent;
            song.classList.toggle('is-failed', nextSong.textContent === t('songFailed'));
        }
        song && (song.disabled = nextSong.disabled);
    };
    document.body.append(shell);
    shell.requestFullscreen?.({ navigationUI: 'hide' }).then(() => {
        document.addEventListener('fullscreenchange', left);
        screen.orientation?.lock?.('landscape').catch(() => { }); // else the page turns itself
    }).catch(() => { }); // an iPhone has none for a page, and the large screen is there without it
    return { close, isOpen: () => shell.isConnected, svg: () => box.querySelector('.tv-picture svg'), show: isStopped => {
        const isPaused = running.state.status === 'paused';
        showAt(beginning(parts, running.state.index) + running.state.elapsed, isPaused, isStopped);
        showButtons(isPaused);
    } };
}

/** Builds the page of the clock once, and returns what brings it up to date. */
function player(parts, workout, track = null) {
    const [place, phase, name, clock, coming, hint, picture, details] = ['p', 'p', 'h2', 'p', 'p', 'p', 'div', 'details'].map(tag => el(tag));
    place.className = 'muted';
    phase.className = 'phase';
    clock.className = 'clock';
    clock.dir = 'ltr';
    coming.className = 'coming';
    hint.className = 'hint';
    const pause = el('button', { type: 'button', class: 'main', onclick: () => send(running.state.status === 'paused' ? 'resume' : 'pause') });
    let large = null;
    const awake = el('p', { class: 'small muted' });
    const enlarge = el('button', { type: 'button', class: 'wide', onclick: () => { large = running.large = largeScreen(parts, workout, track?.song() && track.hasMore ? nextSong : null); running.show(); } }, icon('tv'), t('largeScreen'));
    const progress = el('div', { class: 'progress', 'aria-hidden': 'true' }, ...workout.steps.map(() => el('span')));
    const sharing = share(workout);
    const song = el('bdi');
    const nextSong = el('button', {
        type: 'button', onclick: async () => {
            nextSong.disabled = true;
            nextSong.textContent = t('songWait');
            try {
                await track.next();
                nextSong.textContent = t('songNext');
            } catch (error) {
                console.error(error); // the song that is heard goes on
                nextSong.textContent = t('songFailed');
            }
            nextSong.disabled = false;
        },
    }, t('songNext'));
    const box = el('main', { class: 'player' }, progress, sharing, place, phase, clock, name, picture, hint, coming,
        el('div', { class: 'buttons' }, pause, el('button', { type: 'button', onclick: () => send('skip') }, t('skip'))),
        enlarge, awake,
        track?.song() ? el('p', { class: 'playing' }, el('span', {}, '♪ ', song), track.hasMore ? nextSong : null) : null,
        details,
        el('details', {}, el('summary', {}, t('noBeep')), el('p', {}, t('sound'))),
        el('p', { class: 'stop' }, el('button', { type: 'button', class: 'quiet', onclick: () => send('stop') }, t('stop'))));
    app.replaceChildren(box);
    pause.focus();
    /** Whether the figure moves with the count now, and not by itself: in the work of a routine, unless it is a hold. */
    const isCounted = ({ part, exercise }) => Boolean(track?.countAt) && part === 'work' && !data.exercises[exercise].isHeld;
    if (track?.countAt) {
        track.follow = () => {
            const seconds = track.audio.currentTime;
            const { index, elapsed } = momentOf(parts, seconds * 1000, { status: 'running', skipped: 0 });
            const part = parts[index];
            if (track.isChanging || index !== shownIndex || !isCounted(part)) {
                return;
            }
            const second = part.sideAt === null ? Infinity : part.sideAt + part.turn;
            const from = seconds - (elapsed - (elapsed >= second ? second : 0)) / 1000;
            for (const svg of [picture.querySelector('svg'), large?.isOpen() && large.svg()]) {
                svg && svg.setCurrentTime(momentAt(svg.dataset.moves.split(' ').map(Number), track.countAt(from, seconds)));
            }
        };
    }
    let shownIndex = -1;
    let shownSide = null;
    let shownExercise = null;

    const put = (element, text) => {
        if (element.textContent !== text) {
            element.textContent = text;
        }
    };

    return () => {
        const { state } = running;
        const v = view(parts, state);
        const isPaused = state.status === 'paused';
        const isStopped = isPaused || isCounted(v); // then the count moves it
        large?.isOpen() && large.show(isStopped);
        const word = v.side ? t('side' + v.side) : t(v.part);
        box.dataset.part = isPaused ? 'paused' : v.side === 'turn' ? 'rest' : v.side === 2 ? 'side2' : v.part;
        put(awake, isPaused ? '\u00a0' : t(isScreenKept() ? 'screenStays' : 'screenMayTurnOff'));
        put(place, placeText(workout, v.round, v.at));
        put(phase, isPaused ? t('paused') : word);
        put(clock, String(v.left));
        put(name, v.part === 'work' ? nameOf(v.exercise) : t('next', nameOf(v.exercise)));
        put(coming, v.next ? t('next', nameOf(v.next)) : '\u00a0');
        putHint(hint, hintAt(data.exercises[v.exercise], v, state.elapsed), true);
        track?.song() && put(song, titleOf(track.song()));
        put(pause, isPaused ? t('goOn') : t('pause'));
        sharing.hidden = !isPaused; // while it runs a wrong tap would take the person away
        if (state.index !== shownIndex) {
            [...progress.children].forEach((bar, i) => { bar.className = i < v.at ? 'is-done' : i === v.at ? 'is-now' : ''; });
            // A hold is still while the clock runs: a drawing that goes down would tell the person to stop.
            const exercise = data.exercises[v.exercise];
            picture.replaceChildren(moving(v.exercise, exercise.isHeld && v.part === 'work'));
            if (v.exercise !== shownExercise) {
                details.replaceChildren(...[el('summary', {}, t('how')), lookButton(v.exercise, true), about(exercise)].filter(x => x));
            }
        }
        if (state.index !== shownIndex || v.side !== shownSide) {
            announce(t('announce', word, nameOf(v.exercise), v.left));
        }
        [shownIndex, shownSide, shownExercise] = [state.index, v.side, v.exercise];
        const svg = picture.querySelector('svg');
        if (svg.animationsPaused() !== isStopped) {
            isStopped ? svg.pauseAnimations() : svg.unpauseAnimations();
        }
    };
}

// ---- what happens around the page ----

/** A new version loads at once when nothing is lost by it; else when the person goes to another page. */
async function update(isForced = false) {
    await lookForUpdate(isForced);
    const isBusy = running || isCounting() || message || building || isEditing(tidy(location.hash)) || document.querySelector('.actions .is-preparing');
    if (!isBusy && !document.hidden) {
        loadUpdate();
    }
}

addEventListener('pageshow', event => update(event.persisted)); // persisted: the browser brought it back from the history as it was
addEventListener('online', () => update());
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        update();
    }
});

document.addEventListener('visibilitychange', () => {
    if (running?.track) {
        !document.hidden && running.state.status === 'running' && keepScreenOn(true); // the phone let it go when the page was hidden
        return; // the sound goes on, and the clock follows it
    }
    if (document.hidden) {
        stopSample();
        send('pause'); // a locked phone makes no sound, so the clock waits for a tap
    } else if (!running && !isCounting() && new Date().toDateString() !== shownDay) {
        shift = 0;
        show();
        countOpened(); // another day in a page that stayed open
    }
});

// A page opens at its top, and the one that a person goes back to opens where it was left.
history.scrollRestoration = 'manual';
const places = new Map();
let isNewPage = false;
document.addEventListener('click', e => {
    if (e.target.closest?.('a[href^="#"]')) {
        places.set(location.hash, scrollY);
        isNewPage = true;
    }
}, true);

addEventListener('hashchange', () => {
    if (isCounting()) {
        pauseCounting();
        if (!confirm(t('leave'))) {
            return;
        }
        stopCounting();
    }
    const chosen = !running && choice();
    keptMessage = chosen ? t(chosen) : keptMessage;
    if (running) {
        send('pause');
        if (!confirm(t('leave'))) {
            return;
        }
        end(null);
        return;
    }
    message = keptMessage;
    keptMessage = null;
    show();
    scrollTo(0, isNewPage ? 0 : places.get(location.hash) ?? 0);
    isNewPage = false;
    update(); // a page that stays open for hours gets the new version here
});

function countOpened() {
    count('opened');
    countOnce('new');
    load('liked') && countOnce('liked'); // it was pressed without a connection
}

const chosen = choice();
message = chosen && t(chosen);
show();
if (isDemo) {
    import('../tour/start.js').then(tour => tour.begin(t, load), error => console.warn(error));
}
setTimeout(countOpened, 3000); // not before a new version was looked for: loading it would count twice
