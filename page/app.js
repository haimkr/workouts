import data from './data.js';
import { changeExercises, readCode, tidy, writeCode } from './code.js';
import { begin, beginning, minutes, next, place, timeline, view } from './clock.js';
import { placeInCycle } from './day.js';
import { keepScreenOn, play, wakeSound } from './device.js';
import { editor } from './editor.js';
import { installButton } from './install.js';
import { canSpeak, makeTrack, MUSIC } from './spoken.js';
import { add, bringBack, parse } from './mine.js';
import { about, announce, drawing, el, exerciseCard, language, load, nameOf, save, say, setLanguage, t } from './ui.js';

const app = document.getElementById('app');
const isKnown = number => Object.hasOwn(data.exercises, number);
const changesHalfway = number => data.exercises[number].side === 'halfway';

const oneOf = (value, allowed, otherwise) => allowed.includes(value) ? value : otherwise;
setLanguage(oneOf(load('language'), ['he', 'en'], /^(he|iw)\b/.test(navigator.language) ? 'he' : 'en'));
let level = oneOf(load('level'), ['1', '2', '3'], '1');
let rounds = oneOf(load('rounds'), ['1', '2', '3'], '1');
const songs = [...Object.keys(MUSIC), 'none'];
let music = oneOf(load('music'), songs, 'song');
let shift = 0;
let shownDay = '';
let message = null;
let keptMessage = null; // for the page that the address goes to
let running = null; // {parts, state, timer, show}

// ---- the pages ----

/** A ready workout in the level and the rounds that were chosen, with its name in the language of the page. */
const readyWorkout = ready => ({ ...readCode(ready.codes[level], isKnown).workout, rounds: Number(rounds), name: say(ready.name) });

function show() {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
    shownDay = new Date().toDateString();
    const code = tidy(location.hash);
    const pages = { '': daily, ready: readyWorkouts, mine: () => el('main', {}, note(), mine()), new: () => edit(null) };
    const page = Object.hasOwn(pages, code) ? pages[code] : code.startsWith('edit.') ? () => edit(code.slice(5)) : () => sent(code);
    app.replaceChildren(header(), menu(code), page());
}

const header = () => el('header', {},
    el('h1', {}, t('title')),
    installButton(),
    el('button', {
        type: 'button', class: 'quiet', lang: language === 'he' ? 'en' : 'he', onclick: () => {
            setLanguage(language === 'he' ? 'en' : 'he');
            save('language', language);
            show();
        },
    }, language === 'he' ? 'English' : 'עברית'));

const menu = code => el('nav', { 'aria-label': t('menu') }, ...[['', 'menuToday'], ['ready', 'readyList'], ['mine', 'mine'], ['new', 'menuNew']].map(([page, text]) =>
    el('a', { href: '#' + page, 'aria-current': page === code ? 'page' : null }, t(text))));

/** The choice of a level and of rounds, which the ready workouts and the one of the day share. */
function choices(workout) {
    const choose = (id, label, options, value, change) => el('label', {}, label, ' ',
        el('select', { id, onchange: e => { change(e.target.value); message = null; show(); document.getElementById(id).focus(); } },
            ...options.map(([v, text]) => el('option', { value: v, selected: v === value }, text))));
    const time = n => minutes(timeline({ ...workout, rounds: n }, changesHalfway));
    return el('div', { class: 'choices' },
        choose('level', t('level'), ['1', '2', '3'].map(l => [l, t('level' + l)]), level, v => save('level', level = v)),
        choose('rounds', t('rounds'), [1, 2, 3].map(n => [String(n), n === 1 ? t('roundsOne', time(1)) : t('roundsMany', n, time(n))]), rounds, v => save('rounds', rounds = v)));
}

function readyWorkouts() {
    const time = workout => minutes(timeline(workout, changesHalfway));
    const all = data.ready.map(ready => [ready, readyWorkout(ready)]);
    return el('main', {},
        el('section', { class: 'card' }, el('h2', {}, t('readyList')), el('p', {}, t('readyHelp')), choices(all[0][1])),
        ...all.map(([ready, workout]) => el('section', { class: 'card' },
            el('h2', {}, say(ready.name)),
            el('p', {}, say(ready.about)),
            el('p', { class: 'small muted' }, workout.rounds === 1 ? t('roundsOne', time(workout)) : t('roundsMany', workout.rounds, time(workout)), ' · ', workout.steps.map(s => nameOf(s.exercise)).join(', ')),
            el('a', { href: '#' + writeCode(workout), class: 'button main' }, t('open')))),
        el('p', { class: 'small muted' }, t('focusHelp')));
}

function daily() {
    const ready = data.ready[(placeInCycle(new Date(), data.ready.length) + shift) % data.ready.length];
    const workout = readyWorkout(ready);
    const { amount, rest } = workout.steps[0];
    return el('main', {},
        note(),
        el('section', { class: 'card' },
            el('h2', {}, t('today', say(ready.name))),
            el('p', {}, say(ready.about)),
            choices(workout),
            el('p', { class: 'muted' }, t('each', amount, rest)),
            el('div', { class: 'buttons' },
                el('button', { type: 'button', class: 'main', onclick: () => start(workout) }, t('start')),
                el('button', { type: 'button', onclick: () => { shift++; message = null; show(); } }, t('other')),
                el('button', { type: 'button', onclick: () => openEditor(workout) }, t('edit'))),
            el('p', { class: 'small muted' }, t('sound')),
            speaker(workout)),
        care(),
        list(workout, false));
}

function sent(code) {
    const { result, workout, at } = readCode(code, isKnown);
    if (result !== 'ok') {
        return el('main', {}, el('section', { class: 'card' }, el('h2', {}, t('sent')), el('p', { role: 'alert' }, t(result, at))));
    }
    const isTimed = workout.steps.every(s => s.unit === 's');
    const time = isTimed ? minutes(timeline(workout, changesHalfway)) : null;
    return el('main', {},
        note(),
        updates(code, workout),
        el('section', { class: 'card' },
            el('h2', {}, el('bdi', {}, workout.name ?? t('sent'))),
            isTimed
                ? el('p', {}, workout.rounds === 1 ? t('roundsOne', time) : t('roundsMany', workout.rounds, time))
                : el('p', {}, `${t('rounds')}: ${workout.rounds}. ${t('repetitions')}`),
            el('div', { class: 'buttons' },
                isTimed ? el('button', { type: 'button', class: 'main', onclick: () => start(workout) }, t('start')) : null,
                el('button', { type: 'button', onclick: e => copyLink(e.currentTarget, location.href) }, t('copy')),
                el('button', { type: 'button', onclick: () => openEditor(workout) }, t('edit')),
                parse(load('mine')).includes(code) ? null : el('button', { type: 'button', onclick: () => keep(workout) }, t('saveMine'))),
            isTimed ? el('p', { class: 'small muted' }, t('sound')) : null,
            isTimed ? speaker(workout) : null),
        care(),
        list(workout, true));
}

/** Before the exercises, so it is seen before starting. */
const care = () => el('section', { class: 'card small' }, el('p', {}, t('safety')), el('p', {}, t('responsibility')));

const note = () => message ? el('p', { class: 'message', role: 'status' }, message) : null;

const list = (workout, hasAmounts) => el('section', {},
    el('h2', {}, t('exercises')),
    ...workout.steps.map((step, i) => {
        const exercise = data.exercises[step.exercise];
        const amount = `${t(step.unit === 's' ? 'stepTime' : 'stepRepetitions', step.amount)} · ${t('stepRest', step.rest)}`;
        return exerciseCard(step.exercise, `${i + 1}. ${say(exercise.name)}`, hasAmounts ? el('span', { class: 'muted small amount' }, amount) : null);
    }),
    el('p', { class: 'small muted' }, t('levels')));

/** What changed since the link was made, with a choice for each exercise. Nothing when the link is up to date. */
function updates(code, workout) {
    const isOld = step => data.exercises[step.exercise].revision > step.revision;
    const old = [...new Set(workout.steps.filter(isOld).map(s => s.exercise))];
    if (old.length === 0) {
        return null;
    }
    const chosen = new Map(old.map(number => [number, data.exercises[number].replacedBy ?? number]));
    const choice = (number, other, text) => el('label', { class: 'choice' },
        el('input', { type: 'radio', name: `update-${number}`, checked: chosen.get(number) === other, onchange: () => chosen.set(number, other) }), ' ', text);
    const update = () => {
        keptMessage = t('updated');
        // The new code has the revisions of today, so this is asked again only when an exercise changes again.
        location.hash = changeExercises(code, step => {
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

// ---- my workouts ----

const linkOf = code => `${location.origin}${location.pathname}#${code}`;

/** Changes what is kept. It is read again first: another tab may have added something. */
function change(how) {
    const result = how(parse(load('mine')));
    return save('mine', JSON.stringify(result.codes)) ? result : null;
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
    const box = el('textarea', { id: 'paste', rows: 3, dir: 'ltr' });
    const refresh = text => {
        message = text;
        show();
    };
    return el('section', { class: 'card' },
        el('h2', {}, t('mine')),
        codes.length === 0 ? el('p', { class: 'muted' }, t('mineNone')) : el('ul', { class: 'mine' }, ...codes.map(code => {
            const { result, workout } = readCode(code, isKnown);
            const name = workout?.name ?? t(result === 'ok' ? 'defaultName' : 'sent');
            const about = workout && workout.steps.every(s => s.unit === 's') ? t('roundsMany', workout.rounds, minutes(timeline(workout, changesHalfway))) : '';
            return el('li', {},
                el('a', { href: '#' + code }, el('strong', {}, el('bdi', {}, name)), el('span', { class: 'small muted amount' }, workout?.rounds === 1 && about ? t('roundsOne', minutes(timeline(workout, changesHalfway))) : about)),
                el('button', {
                    type: 'button', 'aria-label': `${t('delete')}: ${name}`, onclick: () => {
                        if (confirm(t('deleteAsk', name))) {
                            refresh(change(all => ({ codes: all.filter(c => c !== code) })) ? null : t('notSaved'));
                        }
                    },
                }, t('delete')));
        })),
        el('p', {}, el('a', { href: '#new', class: 'button main' }, t('make'))),
        el('details', {},
            el('summary', {}, t('backup')),
            el('p', { class: 'small' }, t('mineWhere')),
            codes.length === 0 ? null : el('button', { type: 'button', onclick: e => copyLink(e.currentTarget, codes.map(linkOf).join('\n')) }, t('copyAll')),
            el('p', {}, el('label', { for: 'paste' }, t('paste')), box),
            el('button', {
                type: 'button', onclick: () => {
                    const result = change(all => bringBack(all, box.value));
                    refresh(result ? t('brought', result.found, result.added) : t('notSaved'));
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

const edit = code => editor({
    workout: code ? readCode(code, isKnown).workout : null,
    note: note(), care: care(), start, keep,
    minutesOf: workout => minutes(timeline(workout, changesHalfway)),
    // The address holds the draft, so a refresh doesn't lose it.
    onChange: draft => history.replaceState(null, '', '#' + (draft ? 'edit.' + draft : 'new')),
    send: async (button, draft) => {
        const url = linkOf(draft);
        if (!navigator.share) {
            return copyLink(button, url);
        }
        try {
            await navigator.share({ url });
        } catch (error) {
            if (error.name !== 'AbortError') {
                await copyLink(button, url);
            }
        }
    },
});

// ---- the clock ----

function start(workout) {
    wakeSound();
    keepScreenOn(true);
    message = null;
    const parts = timeline(workout, changesHalfway);
    running = { parts, state: begin(performance.now()), timer: setInterval(() => send('tick'), 100), show: player(parts, workout) };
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

/** The offer of a workout for a speaker: first the sound is made, and then a second tap starts it, because a phone plays only in a tap. */
function speaker(workout) {
    const parts = timeline(workout, changesHalfway);
    if (!canSpeak(workout, parts)) {
        return null;
    }
    const status = el('p', { class: 'small', role: 'status' }, t('speakerHelp'));
    const choose = el('select', {
        id: 'music', onchange: e => {
            save('music', music = e.target.value);
            box.replaceWith(speaker(workout)); // a sound that is ready has the music from before
            document.getElementById('music').focus();
        },
    }, ...songs.map(name => el('option', { value: name, selected: name === music }, t('music-' + name))));
    const button = el('button', {
        type: 'button', onclick: async () => {
            button.disabled = choose.disabled = true;
            status.textContent = t('speakerWait');
            try {
                const made = await makeTrack(workout, parts, music);
                const url = URL.createObjectURL(made.sound);
                const ready = el('button', { type: 'button', class: 'main', onclick: () => startTrack(workout, made.parts, url) }, t('speakerStart'));
                button.replaceWith(ready);
                status.textContent = t('speakerReady', minutes(made.parts));
            } catch (error) {
                console.error(error);
                button.disabled = false;
                status.textContent = t('speakerFailed');
            } finally {
                choose.disabled = false;
            }
        },
    }, t('speaker'));
    const box = el('div', { class: 'speaker' }, el('p', {}, el('label', { for: 'music' }, t('music')), ' ', choose), button, status);
    return box;
}

function startTrack(workout, parts, url) {
    const audio = new Audio(url);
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
    const track = {
        audio,
        /** When it is finished the last words are still heard; when the person ended it, silence. */
        leave(isFinished) {
            listen(false);
            if (!isFinished) {
                audio.pause();
                URL.revokeObjectURL(url);
            }
        },
    };
    running = { parts, track, state: begin(0), timer: setInterval(() => send('tick'), 100), show: player(parts, workout) };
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
    if (event === 'pause') {
        audio.pause();
    } else if (event === 'resume') {
        audio.play().catch(() => { });
    } else if (event === 'skip') {
        const { index } = running.state;
        skipped += running.parts[index].part === 'work' ? 1 : 0;
        audio.currentTime = beginning(running.parts, index + 1) / 1000;
    }
    const state = place(running.parts, audio.currentTime * 1000, { status: audio.paused ? 'paused' : 'running', skipped });
    running.state = state;
    if (state.status === 'over') {
        end(state.isWhole ? 'finished' : 'ended');
        return;
    }
    running.show();
}

function end(text) {
    clearInterval(running.timer);
    running.track?.leave(running.state.status === 'over');
    running = null;
    keepScreenOn(false);
    message = text ? t(text) : null;
    announce('');
    show();
    scrollTo(0, 0);
}

/** Builds the page of the clock once, and returns what brings it up to date. */
function player(parts, workout) {
    const [place, phase, name, clock, coming, picture, details] = ['p', 'p', 'h2', 'p', 'p', 'div', 'details'].map(tag => el(tag));
    place.className = 'muted';
    phase.className = 'phase';
    clock.className = 'clock';
    clock.dir = 'ltr';
    coming.className = 'coming';
    const pause = el('button', { type: 'button', class: 'main', onclick: () => send(running.state.status === 'paused' ? 'resume' : 'pause') });
    const box = el('main', { class: 'player' }, place, phase, clock, name, picture, coming,
        el('div', { class: 'buttons' }, pause, el('button', { type: 'button', onclick: () => send('skip') }, t('skip'))),
        details,
        el('p', { class: 'stop' }, el('button', { type: 'button', class: 'quiet', onclick: () => send('stop') }, t('stop'))));
    app.replaceChildren(box);
    pause.focus();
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
        const word = v.side ? t('side' + v.side) : t(v.part);
        box.dataset.part = isPaused ? 'paused' : v.side === 2 ? 'side2' : v.part;
        put(place, t('place', v.round, workout.rounds, v.at + 1, workout.steps.length));
        put(phase, isPaused ? t('paused') : word);
        put(clock, String(v.left));
        put(name, v.part === 'work' ? nameOf(v.exercise) : t('next', nameOf(v.exercise)));
        put(coming, v.next ? t('next', nameOf(v.next)) : '\u00a0');
        put(pause, isPaused ? t('goOn') : t('pause'));
        if (state.index !== shownIndex) {
            // A hold is still while the clock runs: a drawing that goes down would tell the person to stop.
            const exercise = data.exercises[v.exercise];
            picture.replaceChildren(drawing(v.exercise, exercise.isHeld && v.part === 'work'));
            if (v.exercise !== shownExercise) {
                details.replaceChildren(el('summary', {}, t('how')), about(exercise));
            }
        }
        if (state.index !== shownIndex || v.side !== shownSide) {
            announce(t('announce', word, nameOf(v.exercise), v.left));
        }
        [shownIndex, shownSide, shownExercise] = [state.index, v.side, v.exercise];
        const svg = picture.querySelector('svg');
        if (svg.animationsPaused() !== isPaused) {
            isPaused ? svg.pauseAnimations() : svg.unpauseAnimations();
        }
    };
}

// ---- what happens around the page ----

document.addEventListener('visibilitychange', () => {
    if (document.hidden && running?.track) {
        return; // the sound goes on, and the clock follows it
    }
    if (document.hidden) {
        send('pause'); // a locked phone makes no sound, so the clock waits for a tap
    } else if (!running && new Date().toDateString() !== shownDay) {
        shift = 0;
        show();
    }
});

addEventListener('hashchange', () => {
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
});

show();
