// The page of a challenge (#challenge, #challenge.plank) and the clock of its workouts, which counts repetitions as well as seconds. What to do and how much comes from challenge.js.
import data from './data.js';
import { addDone, addTest, advice, backTo, begin, CHALLENGES, IN_BLOCK, firstOther, isTestNext, lastTest, linesOf, minutesOf, nextGoal, otherOf, paceOf, parse, PULLS, SLOT, SPOKEN, stepsOf, withoutTest } from './challenge.js';
import { count } from './count.js';
import { bring, hush, isScreenKept, keepScreenOn, play, playSongs, speak, useBells, wakeSound } from './device.js';
import { afterNotice } from './first.js';
import { dayOf } from './log.js';
import { bringFile, isRecorded, shuffled, titleOf } from './spoken.js';
import { announce, el, icon, language, load, moving, nameOf, openBox, save, still, t } from './ui.js';

export const idOf = code => code === 'challenge' ? 'push' : code === 'challenge.plank' ? 'plank' : null;
export const linkTo = id => id === 'push' ? 'challenge' : 'challenge.plank';
let looked = null; // {id, at}: another workout of the two weeks that the person looks at
const stateOf = id => parse(id, load('challenge-' + id));
const keep = (id, state) => save('challenge-' + id, JSON.stringify(state));

/** So many of what the challenge counts: 18, or 0:45. */
const amountText = (amount, unit) => unit === 's' ? amount < 60 ? t('stepTime', amount) : `${Math.floor(amount / 60)}:${String(amount % 60).padStart(2, '0')}` : String(amount);
const longText = (amount, unit) => unit === 's' ? amountText(amount, unit) : t('stepRepetitions', amount);
const dayText = day => new Date(day + 'T12:00').toLocaleDateString(language === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'numeric' });

/** For the list of the programs: a card for each challenge. */
export const challengeCards = () => Object.keys(CHALLENGES).map(id => {
    const state = stateOf(id), test = state && lastTest(state);
    return el('div', { class: 'card' }, el('a', { href: '#' + linkTo(id), class: 'ready' }, still(CHALLENGES[id].kinds.at(-1)),
        el('span', {}, el('strong', {}, t('challenge-' + id)), el('span', { class: 'line' }, t('challengeShort-' + id)),
            test ? el('span', { class: 'facts' }, t('challengeLast', longText(test.count, CHALLENGES[id].unit), longText(state.goal, CHALLENGES[id].unit))) : null)));
});

/** On the first page: a challenge that was begun. */
export function nextInChallenge() {
    looked = null;
    const begun = Object.keys(CHALLENGES).map(id => [id, stateOf(id)]).filter(([, state]) => state?.tests.length > 0);
    return begun.length === 0 ? null : el('section', { class: 'my-program' }, ...begun.map(([id, state]) => el('div', { class: 'card' }, el('a', { href: '#' + linkTo(id), class: 'ready' }, still(state.kind),
        el('span', {}, el('strong', {}, t('challenge-' + id)), el('span', { class: 'line' }, isTestNext(state) ? t('challengeTestNext') : t('challengeToday', state.at + 1)))))));
}

export function challengePage(id, { note, segments, care, sendLink, songs, show, finish }) {
    const { kinds, goals, unit, most } = CHALLENGES[id], kept = stateOf(id), state = kept ?? begin(id), test = lastTest(state), isBegun = state.tests.length > 0;
    const put = more => keep(id, { ...state, ...more });
    const change = (name, options, text) => el('div', {}, el('p', { class: 'label' }, t('challengeAsk-' + name)), segments('challenge-' + name, t('challengeAsk-' + name), options.map(v => [String(v), text(v)]), String(state[name]), v => put({ [name]: name === 'pull' ? v : Number(v) })));
    const pace = load('challengePace') === 'own' ? 'own' : 'count', isQuiet = load('challengeVoice') === 'no', music = load('challengeMusic') === 'no' ? [] : songs();
    const choices = [
        change('kind', kinds, nameOf),
        change('goal', goals, v => amountText(v, unit)),
        id === 'push' ? change('pull', PULLS, v => t('challengePull-' + v)) : null,
        id === 'push' ? el('div', {}, el('p', { class: 'label' }, t('challengePace')), segments('challenge-pace', t('challengePace'), ['count', 'own'].map(v => [v, t('challengePace-' + v)]), pace, v => save('challengePace', v))) : null,
        el('div', {}, el('p', { class: 'label' }, t('challengeVoice')), segments('challenge-voice', t('challengeVoice'), ['yes', 'no'].map(v => [v, t('challengeVoice-' + v)]), isQuiet ? 'no' : 'yes', v => save('challengeVoice', v))),
        el('div', {}, el('p', { class: 'label' }, t('challengeMusic')), segments('challenge-music', t('challengeMusic'), ['yes', 'no'].map(v => [v, t('challengeMusic-' + v)]), load('challengeMusic') === 'no' ? 'no' : 'yes', v => save('challengeMusic', v)), el('p', { class: 'small muted' }, t('challengeMusicHelp'))),
    ].filter(x => x);
    const enter = () => {
        const field = el('input', { type: 'number', inputmode: 'numeric', min: 1, max: most, 'aria-label': t('challengeKnown') });
        const box = openBox(t('challengeKnown'), el('p', {}, t(unit === 's' ? 'challengeKnownSeconds' : 'challengeKnownCount', nameOf(state.kind))), field,
            el('button', { type: 'button', class: 'main wide', onclick: () => {
                const n = Math.round(Number(field.value));
                if (n >= 1 && n <= most) {
                    keep(id, addTest(state, n, dayOf(new Date())));
                    box.close();
                    show();
                    scrollTo(0, 0);
                }
            } }, t('challengeKeep')));
        field.focus();
    };
    const goTest = () => run([{ exercise: state.kind, amount: 0, unit, rest: 0, isMain: true, isOpen: true, isTest: true }], { pace: unit === 's' ? 'count' : 'own', isQuiet, music, finish, title: t('challengeTest'), over: ([n]) => {
        const saved = n < 1 || keep(id, addTest(state, Math.min(n, most), dayOf(new Date())));
        finish(n < 1 ? null : saved ? t('challengeTested', longText(n, unit)) : t('notSaved'));
    } });
    const hasPlan = !!test && test.count > 0, shown = hasPlan && looked?.id === id && looked.at !== state.at ? looked.at : state.at, isOther = shown !== state.at;
    const steps = hasPlan && shown < IN_BLOCK ? stepsOf(id, { ...state, at: shown }) : null, inAll = () => steps.reduce((sum, s) => sum + (s.isMain ? s.amount : 0), 0);
    const lookAt = at => { looked = { id, at }; finish(null); document.querySelector('.challenge-next')?.scrollIntoView({ block: 'start' }); };
    const putBack = (next, text) => { const isKept = keep(id, next); looked = null; finish(isKept ? text : t('notSaved')); };
    const goWorkout = () => run(steps, { pace, isQuiet, music, finish, title: t('challengePlace', shown + 1, IN_BLOCK), over: results => {
        looked = null;
        if (isOther) { // it was done again, or ahead of its time
            finish(t('challengeExtra'), true);
            return;
        }
        const total = steps.reduce((sum, s, i) => sum + (s.isMain ? results[i] ?? 0 : 0), 0), saved = keep(id, addDone(state, total, dayOf(new Date())));
        finish(saved ? t(state.at + 1 >= IN_BLOCK ? 'challengeBlockDone' : 'challengeDone', longText(total, unit)) : t('notSaved'), true);
    } });
    const isToday = state.done.at(-1)?.day === dayOf(new Date());

    const words = isBegun ? advice(id, state) : null, at = kinds.indexOf(state.kind), higher = nextGoal(id, state.goal), other = otherOf(id);
    const toOther = () => el('a', { class: 'button wide', href: '#' + linkTo(other) }, t('challengeTo', t('challenge-' + other)));
    const moveTo = (more, text) => el('button', { type: 'button', class: 'wide', onclick: () => { put(more); show(); } }, text);
    const said = words === null ? null : el('section', { class: 'card', role: 'status' },
        el('h2', {}, t('challengeSay-' + words)),
        el('p', {}, words === 'goal' ? t(higher ? 'challengeGoalMore' : 'challengeGoalLast', longText(state.goal, unit)) : t('challengeSayAbout-' + words, nameOf(kinds[at + (words === 'harder' ? 1 : -1)]))),
        words !== 'goal' ? moveTo({ kind: kinds[at + (words === 'harder' ? 1 : -1)] }, nameOf(kinds[at + (words === 'harder' ? 1 : -1)])) : higher ? moveTo({ goal: higher }, t('challengeNewGoal', longText(higher, unit))) : null,
        words === 'goal' ? el('p', {}, t('challengeOtherAbout-' + other)) : null,
        words === 'goal' ? toOther() : null);

    const before = firstOther(id, kept, stateOf(other));
    const wait = !before ? null : el('section', { class: 'card' }, el('h2', {}, t('challengeOne-' + before)), el('p', {}, t('challengeOneAbout-' + before, t('challenge-' + other))),
        el('a', { class: 'button wide', href: '#' + linkTo(other) }, t(before === 'finish' ? 'challengeBack' : 'challengeTo', t('challenge-' + other))));
    const reached = test && Math.min(100, Math.round(100 * test.count / state.goal));
    const progress = !isBegun ? null : el('section', { class: 'card' },
        el('h2', {}, test ? t('challengeLast', longText(test.count, unit), longText(state.goal, unit)) : t('challengeNoTest', nameOf(state.kind))),
        test ? el('progress', { max: 100, value: reached, 'aria-label': `${reached}%` }) : null,
        el('ul', { class: 'mine challenge-tests' }, ...state.tests.slice(-6).reverse().map(x => el('li', {}, el('span', {}, nameOf(x.kind)), el('span', {}, el('strong', {}, longText(x.count, unit)), ' · ', el('span', { class: 'muted' }, dayText(x.day)))))),
        state.at === 0 ? el('button', { type: 'button', class: 'plain', onclick: () => confirm(t('challengeNoTestAsk')) && putBack(withoutTest(state), t('challengeTestGone')) }, t('challengeUndoTest')) : null);

    const dayName = at => t(['challengeDaySteady', 'challengeDayMixed', 'challengeDayStrong'][at % 3]);
    const row = ({ set, times }) => el('li', {}, times > 1 ? el('span', { class: 'tag' }, t('challengeTimes', times)) : null, ...set.filter(s => s.side !== 2).flatMap((s, i) => [
        i > 0 ? el('p', { class: 'small muted' }, t('challengeAtOnce')) : null,
        el('div', {}, still(s.exercise), el('span', {}, el('strong', {}, nameOf(s.exercise)), el('span', { class: 'line' }, s.isOpen ? t('challengeOpen', longText(s.amount, s.unit)) : s.side ? t('eachSide', s.amount) : longText(s.amount, s.unit))))].filter(x => x)));
    const toToday = !isOther ? null : el('button', { type: 'button', class: 'wide', onclick: () => lookAt(state.at) }, state.at >= IN_BLOCK ? t('challengeToTest') : t('challengeToday', state.at + 1));
    const byHand = !steps ? null : !isOther ? el('button', { type: 'button', class: 'wide', onclick: () => confirm(t('challengeMarkAsk', longText(inAll(), unit))) && putBack(addDone(state, inAll(), dayOf(new Date())), t('challengeMarked')) }, t('challengeMark'))
        : shown < state.at ? el('button', { type: 'button', class: 'wide', onclick: () => confirm(t(state.at - shown > 1 ? 'challengeUnmarkMany' : 'challengeUnmarkAsk', shown + 1)) && putBack(backTo(state, shown), t('challengeUnmarked', shown + 1)) }, t('challengeUnmark')) : null;
    const next = steps ? el('section', { class: 'card challenge-next' },
        el('h2', {}, `${t('challengePlace', shown + 1, IN_BLOCK)}: ${dayName(shown)}`),
        el('p', { class: 'facts' }, t('challengeAbout', minutesOf(steps))),
        isOther ? el('p', { class: 'message' }, t(shown < state.at ? 'challengeLookDone' : 'challengeLookAhead')) : isToday ? el('p', { class: 'message' }, t('challengeRestDay')) : test.day === dayOf(new Date()) && state.at === 0 ? el('p', { class: 'message' }, t('challengeAfterTest')) : null,
        el('ul', { class: 'mine challenge-steps' }, ...linesOf(steps).map(row)),
        toToday, byHand)
        : el('section', { class: 'card challenge-next' }, el('h2', {}, t(isBegun ? 'challengeTestNext' : 'challengeTestFirst')), el('p', {}, t('challengeTestHow-' + unit)),
            el('button', { type: 'button', class: 'plain', onclick: enter }, t('challengeKnown')));

    /** All of the two weeks: the test, the six workouts and the next test, with what was done and what comes now. */
    const line = (isDone, isNow, name, about, at = null) => el('li', { class: isNow ? 'is-now' : isDone ? 'is-done' : null, 'aria-current': isNow ? 'step' : null }, el('span', { class: 'mark', 'aria-hidden': 'true' }, isDone ? '✓' : isNow ? '●' : '○'), el('span', {}, el('strong', {}, name), el('span', { class: 'small muted line' }, about)), at === null ? null : el('button', { type: 'button', class: 'plain', 'aria-label': `${t('challengeLook')}: ${name}`, onclick: () => lookAt(at) }, t(at === shown ? 'challengeShown' : 'challengeLook')));
    const overview = !test || test.count === 0 ? null : el('section', { class: 'card' }, el('h2', {}, t('challengeWeeks')), el('p', { class: 'small muted' }, t('challengeWeeksAbout')),
        el('ul', { class: 'mine challenge-weeks' },
            line(true, false, t('challengeTest'), longText(test.count, unit)),
            ...Array.from({ length: IN_BLOCK }, (_, at) => {
                const sets = stepsOf(id, { ...state, at }).filter(s => s.isMain).map(s => s.amount);
                return line(at < state.at, at === state.at, `${t('challengeWeek', at < 3 ? 1 : 2)} · ${dayName(at)}`, t('challengeInAll', longText(sets.reduce((a, b) => a + b, 0), unit), longText(Math.max(...sets), unit)), at);
            }),
            line(false, state.at >= IN_BLOCK, t('challengeTestAgain'), t('challengeTestOnly'))));
    const why = key => el('details', { class: 'card', open: !isBegun && key.startsWith('Pull') }, el('summary', {}, t('challengeWhy' + key)), el('p', {}, t('challengeBecause' + key)));
    const button = el('button', { type: 'button', class: 'send', onclick: () => sendLink(button, { title: t('challenge-' + id), text: t('challengeSend-' + id), url: `${location.origin}${location.pathname}#${linkTo(id)}` }) }, icon('share'), t('challengeSend'));
    return el('main', { class: 'challenge' },
        note(),
        el('section', { class: 'intro' }, el('h1', {}, t('challenge-' + id)), el('p', {}, t('challengeIntro-' + id))),
        wait, said, progress,
        isBegun ? null : el('section', { class: 'card' }, ...choices),
        next, overview,
        why('Pull-' + id), why('Mix-' + id), why('Super'),
        isBegun ? el('details', { class: 'card' }, el('summary', {}, t('challengeSettings')), ...choices,
            el('div', { class: 'buttons' }, steps ? el('button', { type: 'button', onclick: goTest }, t('challengeTestNow')) : null,
                el('button', { type: 'button', class: 'quiet', onclick: () => { if (confirm(t('challengeDeleteAsk'))) { save('challenge-' + id, ''); show(); scrollTo(0, 0); } } }, t('challengeDelete')))) : null,
        care(),
        el('p', { class: 'small muted' }, t('challengeJudgement')),
        el('div', { class: 'buttons' }, button),
        words === 'goal' || before ? null : toOther(),
        el('div', { class: 'actions' }, el('button', { type: 'button', class: 'main', onclick: steps ? goWorkout : goTest }, t(!steps ? 'challengeTestStart' : isOther ? 'challengeStartThis' : 'start'))));
}

// ---- the clock ----

let now = null; // the workout that runs
export const isCounting = () => now !== null;
export const pauseCounting = () => now?.pause();
export function stopCounting() {
    now?.leave();
    now = null;
}

/** One stretch of time after the other: getting ready, work and rest. over gets how much was done in each step. */
const run = (steps, how) => afterNotice(() => runNow(steps, how));

function runNow(steps, { pace, isQuiet, music, finish, title, over }) {
    wakeSound();
    useBells(true, bringFile);
    count('started');
    keepScreenOn(true);
    document.body.classList.remove('has-menu');
    const voice = number => `${language}/${number}`, says = (...words) => isQuiet || speak(words, bringFile), numbers = `count-${language}`, hasCount = isRecorded(numbers);
    isQuiet || bring([...new Set(steps.map(s => voice(s.exercise)))].concat(voice('rest'), voice('go'), voice('ten'), voice('done'), hasCount ? numbers : []), bringFile);
    const song = el('bdi'), playing = el('p', { class: 'playing', hidden: true }, el('span', {}, '♪ ', song), el('button', { type: 'button', onclick: () => tune?.next() }, t('songNext')));
    const tune = music.length === 0 ? null : playSongs(shuffled(music), bringFile, name => { song.textContent = titleOf(name); playing.hidden = false; });

    const parts = steps.flatMap((step, i) => [{ part: i === 0 ? 'ready' : steps[i - 1].hasPair ? 'pair' : 'rest', seconds: i === 0 ? 10 : steps[i - 1].rest, at: i }, { part: 'work', at: i }]);
    const results = [], isOwn = step => step.unit === 'r' && pace === 'own';
    let index = 0, elapsed = 0, seen = performance.now(), isPaused = false, told = null, frame = 0;

    const [place, phase, name, clock, of, coming, picture, awake, fixed] = ['p', 'p', 'h2', 'p', 'p', 'p', 'div', 'p', 'div'].map(tag => el(tag));
    [place.className, phase.className, clock.className, of.className, coming.className, awake.className, fixed.className] = ['muted', 'phase', 'clock', 'clock-of', 'coming', 'small muted', 'challenge-fix'];
    clock.dir = 'ltr';
    const bars = el('div', { class: 'progress', 'aria-hidden': 'true' }, ...steps.map(() => el('span')));
    const pause = el('button', { type: 'button', onclick: () => isPaused ? resume() : hold() });
    const done = el('button', { type: 'button', class: 'main', onclick: () => advance() });
    const box = el('main', { class: 'player challenge-clock' }, bars, place, phase, clock, of, name, picture, fixed, coming, el('div', { class: 'buttons' }, done, pause), playing, awake,
        el('p', { class: 'stop' }, el('button', { type: 'button', class: 'quiet', onclick: () => { stopCounting(); finish(t('ended')); } }, t('stop'))));
    document.getElementById('app').replaceChildren(box);
    done.focus({ preventScroll: true });
    scrollTo(0, 0);

    const write = (element, text) => { if (element.textContent !== text) element.textContent = text; };
    const step = () => steps[parts[index].at];
    /** How many seconds this part lasts, or Infinity when the person ends it. */
    const long = () => { const { part, seconds } = parts[index], s = step(); return part !== 'work' ? seconds : s.isOpen || isOwn(s) ? Infinity : s.unit === 's' ? s.amount : s.amount * paceOf(s.exercise); };
    /** What was done until now in this step, as well as the page can know: who counts alone did what was asked, and can correct it. */
    const made = () => { const s = step(); return s.unit === 's' ? Math.floor(Math.min(elapsed, long())) : isOwn(s) ? s.amount : Math.min(s.isOpen ? Infinity : s.amount, Math.floor(elapsed / paceOf(s.exercise) + 0.5)); };

    /** "You did 18", with a way to correct it. */
    function fix(i) {
        const { most } = Object.values(CHALLENGES).find(c => c.unit === steps[i].unit), value = el('strong', { dir: 'ltr' }), by = steps[i].unit === 's' ? 5 : 1;
        const add = n => { results[i] = Math.max(0, Math.min(most, results[i] + n)); write(value, amountText(results[i], steps[i].unit)); };
        const button = (n, sign, label) => el('button', { type: 'button', 'aria-label': t(label), onclick: () => add(n) }, sign);
        add(0);
        fixed.replaceChildren(el('span', {}, t('challengeYouDid')), button(-by, '−', 'takeOne'), value, button(by, '+', 'addOne'));
    }

    function enter() {
        elapsed = 0;
        told = null;
        const { part, at } = parts[index], s = steps[at];
        picture.replaceChildren(moving(s.exercise, data.exercises[s.exercise].isHeld && part === 'work'));
        [...bars.children].forEach((bar, i) => { bar.className = i < at ? 'is-done' : i === at ? 'is-now' : ''; });
        const before = part === 'work' ? -1 : [at - 1, at - 2].find(i => steps[i]?.isMain && (i === at - 1 || steps[i].hasPair)) ?? -1; // also after the other one of a pair, because before it there is little time
        before >= 0 ? fix(before) : fixed.replaceChildren();
        [fixed.hidden, coming.hidden] = [before < 0, before >= 0]; // one place for both, so the buttons don't move
        if (part === 'work') {
            play('work');
        } else {
            index > 0 && play('rest');
            index > 0 && part === 'rest' ? says(voice('rest'), voice(s.exercise)) : says(voice(s.exercise));
        }
        announce(`${part === 'work' ? '' : t(part === 'pair' ? 'challengeAtOnce' : part) + ': '}${nameOf(s.exercise)}, ${s.isTest ? t('challengeMost') : longText(s.amount, s.unit)}`);
        draw();
    }
    function advance() {
        if (parts[index].part === 'work') {
            results[parts[index].at] = made();
        }
        if (++index < parts.length) {
            seen = performance.now();
            isPaused && resume();
            enter();
            return;
        }
        last();
    }
    /** After the last step what was done can still be corrected, and then it is kept. */
    function last() {
        cancelAnimationFrame(frame);
        play('end');
        says(voice('done'));
        tune?.stop();
        fixed.hidden = false;
        keepScreenOn(false);
        now.isOver = true;
        const at = steps.length - 1, close = () => { stopCounting(); over(results); };
        if (!steps[at].isMain) {
            close();
            return;
        }
        box.dataset.part = 'rest';
        [place, clock, of, coming, playing, awake, box.querySelector('.stop')].forEach(x => { x.hidden = true; });
        write(phase, t('challengeOver'));
        picture.replaceChildren();
        if (steps[at].isTest && steps[at].unit === 'r') {
            results[at] = Math.max(10, Math.round(elapsed / 2.5)); // a guess to begin from
        }
        fix(at);
        if (steps[at].isTest && steps[at].unit === 'r') {
            const field = el('input', { type: 'number', inputmode: 'numeric', min: 0, max: CHALLENGES.push.most, 'aria-label': t('challengeHowMany'), oninput: () => { results[at] = Math.max(0, Math.min(CHALLENGES.push.most, Math.round(Number(field.value)) || 0)); keepIt.disabled = !field.value; } });
            fixed.replaceChildren(el('label', {}, el('span', {}, t('challengeHowMany')), field));
        }
        const keepIt = el('button', { type: 'button', class: 'main', disabled: !!fixed.querySelector('input'), onclick: close }, t('challengeKeep'));
        box.querySelector('.buttons').replaceChildren(keepIt);
        (fixed.querySelector('input') ?? keepIt).focus();
    }
    const hold = () => { isPaused = true; hush(); tune?.pause(); keepScreenOn(false); draw(); };
    const resume = () => { isPaused = false; seen = performance.now(); wakeSound(); tune?.resume(); keepScreenOn(true); draw(); };

    /** The sounds of this moment, each once. */
    function sound(left) {
        const { part } = parts[index], s = step();
        const say = (key, make) => { if (told !== key) { told = key; make(); } };
        if (part !== 'work') {
            left <= 3 && left > 0 && say('t' + left, () => { hush(); play('tick'); });
        } else if (s.unit === 's') {
            s.isOpen ? elapsed >= 30 && Math.floor(elapsed) % 30 === 0 && say('m' + Math.floor(elapsed), () => play('tick'))
                : left === 10 && s.amount >= 20 ? say('ten', () => says(voice('ten'))) : left <= 3 && left > 0 && say('t' + left, () => play('tick'));
        } else if (!isOwn(s)) { // the number that is on the screen, as each repetition begins
            const nth = Math.floor(elapsed / paceOf(s.exercise));
            nth < (s.isOpen ? Infinity : s.amount) && say('r' + nth, () => hasCount && !isQuiet && nth < SPOKEN ? speak([[numbers, nth * SLOT, SLOT]], bringFile) : play('tick'));
        }
    }
    function draw() {
        const { part, at } = parts[index], s = steps[at], total = long(), left = Math.ceil(total - elapsed), isWork = part === 'work', counted = isWork && s.unit === 'r' && !isOwn(s);
        box.dataset.part = isPaused ? 'paused' : isWork ? s.side === 2 ? 'side2' : 'work' : part === 'ready' ? 'ready' : 'rest';
        write(place, steps.length > 1 ? `${title} · ${t('exerciseCount', at + 1, steps.length)}` : title);
        write(phase, isPaused ? t('paused') : isWork ? s.side ? t('side' + s.side) : s.isOpen ? t('challengeMost') : t('work') : part === 'pair' ? t('challengeAtOnce') : t(part));
        write(clock, !isWork ? String(Math.max(0, left)) : counted ? String(Math.min(s.isOpen ? Infinity : s.amount, Math.floor(elapsed / paceOf(s.exercise)) + 1)) : isOwn(s) && !s.isTest ? String(s.amount) : s.isOpen ? amountClock(Math.floor(elapsed)) : String(Math.max(0, left)));
        write(of, !isWork || !counted && !isOwn(s) && !s.isOpen ? t('challengeSeconds') : s.isTest || s.unit === 's' ? t('challengeTime') : isOwn(s) ? t(s.isOpen ? 'challengeTime' : 'challengeOwn') : s.isOpen ? t('challengeRepetitions') : t('challengeOf', s.amount));
        write(name, isWork ? nameOf(s.exercise) : `${t('next', nameOf(s.exercise))} · ${s.isTest ? t('challengeMost') : longText(s.amount, s.unit)}`);
        const after = steps[at + 1];
        write(coming, !isWork ? s.isTest ? t('challengeTestGo') : s.isOpen ? t('challengeOpen', longText(s.amount, s.unit)) : s.side ? t('side' + s.side) : '\u00a0'
            : s.isTest ? t('challengeStopWhen') : s.isOpen ? `${t('challengeOpen', longText(s.amount, s.unit))}. ${t('challengeStopWhen')}` : after ? t('next', nameOf(after.exercise)) : '\u00a0');
        write(pause, t(isPaused ? 'goOn' : 'pause'));
        write(done, t(isWork ? 'challengeIDid' : 'skip'));
        write(awake, isPaused ? '\u00a0' : t(isScreenKept() ? 'screenStays' : 'screenMayTurnOff'));
        const svg = picture.querySelector('svg');
        if (counted && svg) { // the figure moves with the count, one repetition for each
            const moves = svg.dataset.moves.split(' ').map(Number), sides = data.exercises[s.exercise].side === 'alternate' ? 2 : 1, each = (moves.length - 1) / sides; // down and up are one repetition, and so is each side
            const from = moves[Math.floor(elapsed / paceOf(s.exercise)) % sides * each], to = moves[(Math.floor(elapsed / paceOf(s.exercise)) % sides + 1) * each];
            svg.animationsPaused() || svg.pauseAnimations();
            svg.setCurrentTime(from + (to - from) * (elapsed / paceOf(s.exercise) % 1));
        } else if (svg && svg.animationsPaused() !== isPaused) {
            isPaused ? svg.pauseAnimations() : svg.unpauseAnimations();
        }
    }
    const amountClock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    function turn() {
        frame = requestAnimationFrame(turn);
        if (isPaused) {
            return;
        }
        const time = performance.now();
        elapsed += Math.min(1, (time - seen) / 1000);
        seen = time;
        if (elapsed >= long()) {
            advance();
            return;
        }
        sound(Math.ceil(long() - elapsed));
        draw();
    }
    const hidden = () => document.hidden && !now?.isOver && !isPaused && hold(); // a locked phone makes no sound
    document.addEventListener('visibilitychange', hidden);
    now = { pause: () => now.isOver || isPaused || hold(), leave: () => { cancelAnimationFrame(frame); hush(); tune?.stop(); keepScreenOn(false); document.removeEventListener('visibilitychange', hidden); } };
    enter();
    frame = requestAnimationFrame(turn);
}
