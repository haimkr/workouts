// "Build me a workout": four questions, one at a time, and the workout that fits (builder.js chooses it). Each question has an address
// of its own, so the phone's back button goes to the question before. The answers stay in this browser.
import data from './data.js';
import { body, PARTS } from './body.js';
import { AREAS, build, buildProgram, LENGTHS, missing } from './builder.js';
import { tidyName } from './code.js';
import { announce, el, equipment, load, save, t } from './ui.js';

const KINDS = [...new Set(Object.values(data.exercises).flatMap(e => e.needs))];
const USUAL = { length: '10', gear: [], area: 'whole', part: '', level: '1' };
const QUESTIONS = ['length', 'gear', 'area', 'level'];

/** What was kept, and the usual answer in the place of anything else. */
function read() {
    let kept;
    try {
        kept = JSON.parse(load('build') ?? '{}') ?? {};
    } catch {
        kept = {};
    }
    const oneOf = (name, allowed) => allowed.includes(kept[name]) ? kept[name] : USUAL[name];
    const part = oneOf('part', PARTS);
    return { length: oneOf('length', LENGTHS), gear: Array.isArray(kept.gear) ? KINDS.filter(k => kept.gear.includes(k)) : [], area: part ? '' : oneOf('area', AREAS), part, level: oneOf('level', ['1', '2', '3']) };
}

export function builder({ note, go, show, keepProgram, hero, list, openEditor, keep, minutesOf, levels }) {
    const answers = read();
    let turn = 0; // another workout for the same answers
    let isChanging = false; // one answer of a workout that is already there
    let isBodyOpen = answers.part !== '';

    /** With a large letter: it begins the name of the workout. */
    const areaName = () => (answers.part ? t('part-' + answers.part) : t('area-' + answers.area)).replace(/^./, first => first.toUpperCase());
    const keepAnswers = more => {
        Object.assign(answers, more);
        turn = 0;
        save('build', JSON.stringify(answers));
    };
    const onward = at => {
        go(isChanging || at === QUESTIONS.length ? 'build.done' : 'build.' + (at + 1));
        scrollTo(0, 0);
    };
    const choices = (at, options, isChosen, more) => el('div', { class: 'choices' }, ...options.map(([value, text]) => el('button', {
        type: 'button', 'aria-pressed': String(isChosen(value)), onclick: () => {
            keepAnswers(more(value));
            onward(at);
        },
    }, text)));

    const questions = {
        length: at => [choices(at, LENGTHS.map(l => [l, t('buildMinutes', l)]), l => l === answers.length, length => ({ length }))],
        gear: at => {
            const marked = new Set(answers.gear);
            const text = () => t(marked.size > 0 ? 'buildNext' : 'needs-None');
            const forward = el('button', { type: 'button', class: 'main wide', onclick: () => onward(at) }, text());
            return [
                el('div', { class: 'card' }, equipment(t('buildGearHelp'), KINDS, marked, () => {
                    keepAnswers({ gear: KINDS.filter(k => marked.has(k)) });
                    forward.textContent = text();
                })),
                forward,
            ];
        },
        area: at => {
            const parts = el('section', { class: 'card body-card', hidden: !isBodyOpen });
            const choosePart = part => {
                keepAnswers(part ? { part, area: '' } : { part: '', area: USUAL.area });
                putParts();
            };
            const putParts = () => parts.replaceChildren(el('p', {}, t('buildPartHelp')), body(answers.part, choosePart),
                el('label', { class: 'field' }, el('span', {}, t('bodyNames')), el('select', { id: 'build-part', onchange: e => { choosePart(e.target.value); document.getElementById('build-part').focus(); } },
                    el('option', { value: '' }, '–'), ...PARTS.map(p => el('option', { value: p, selected: p === answers.part }, t('part-' + p))))),
                ...(answers.part ? [el('button', { type: 'button', class: 'main wide', onclick: () => onward(at) }, `${t('part-' + answers.part)}: ${t('buildNext')}`)] : []));
            putParts();
            const open = el('button', {
                type: 'button', class: 'wide', 'aria-expanded': String(isBodyOpen), onclick: () => {
                    isBodyOpen = !isBodyOpen;
                    parts.hidden = !isBodyOpen;
                    open.setAttribute('aria-expanded', String(isBodyOpen));
                },
            }, t('buildPart'));
            return [choices(at, AREAS.map(a => [a, t('area-' + a)]), a => a === answers.area, area => ({ area, part: '' })), open, parts];
        },
        level: at => [choices(at, levels(), l => l === answers.level, level => ({ level }))],
    };

    function question(at) {
        const name = QUESTIONS[at - 1];
        const title = t('build' + name[0].toUpperCase() + name.slice(1));
        return el('main', {},
            el('section', { class: 'intro' },
                el('p', { class: 'label' }, isChanging ? t('build') : `${t('build')} · ${t('buildPlace', at)}`),
                el('h1', {}, title),
                at === 1 && !isChanging ? el('p', {}, t('buildHelp')) : null),
            ...questions[name](at),
            name === 'gear' ? null : el('button', {
                type: 'button', class: 'plain wide', onclick: () => {
                    keepAnswers(name === 'area' ? { area: USUAL.area, part: '' } : { [name]: USUAL[name] });
                    onward(at);
                },
            }, t('buildAny')));
    }

    /** The answers, each a button that asks its question again. */
    const answered = (more = null) => el('section', { class: 'card' },
        el('p', { class: 'label' }, t('buildAnswers')),
        el('div', { class: 'choices is-small' }, ...[
            t('buildMinutes', answers.length), answers.gear.length === 0 ? t('needs-None') : answers.gear.map(k => t('needs-' + k)).join(', '), areaName(), t('level' + answers.level),
        ].map((text, i) => el('button', {
            type: 'button', 'aria-label': `${t('build' + QUESTIONS[i][0].toUpperCase() + QUESTIONS[i].slice(1))} ${text}`, onclick: () => {
                isChanging = true;
                go('build.' + (i + 1));
                scrollTo(0, 0);
            },
        }, text))), more);

    function done() {
        isChanging = false;
        const built = build(answers, data.exercises, turn);
        if (built === null) {
            const needs = missing(answers.part, data.exercises).filter(k => !answers.gear.includes(k));
            return el('main', {},
                el('section', { class: 'card' }, el('h1', {}, t('buildDone')), el('p', { role: 'alert' }, t('buildNone')), needs.length ? el('p', {}, t('buildNoneNeeds', needs.map(k => t('needs-' + k)).join(', '))) : null),
                answered());
        }
        const workout = { ...built.workout, name: tidyName(t('buildName', areaName(), minutesOf(built.workout))) };
        const isTight = built.isFew || built.isShort;
        return el('main', {},
            note(),
            answered(el('button', {
                type: 'button', class: 'wide', id: 'build-other', onclick: () => {
                    turn++;
                    show();
                    document.getElementById('build-other').focus({ preventScroll: true });
                    announce(t('buildOthered'));
                },
            }, t('buildOther'))),
            isTight ? el('p', { class: 'message', role: 'status' }, [built.isFew ? t('buildFew') : null, built.isShort ? t('buildShort', minutesOf(workout)) : null].filter(x => x).join(' ')) : null,
            ...hero(t('buildDone'), workout, null,
                el('button', { type: 'button', class: 'plain wide', onclick: () => keep(workout) }, t('save'))),
            list(workout),
            el('button', { type: 'button', class: 'wide', onclick: () => openEditor(workout) }, t('edit')),
            el('section', { class: 'card' },
                el('p', {}, t('buildToProgramHelp')),
                el('button', {
                    type: 'button', class: 'wide', onclick: () => keepProgram(buildProgram(answers, data.exercises, turn,
                        i => tidyName(i === 0 ? t('buildProgramName', areaName()) : `${areaName()} ${i}`))),
                }, t('buildToProgram'))),
            el('p', { class: 'small muted' }, t('buildJudgement')));
    }

    return code => {
        if (code === 'build.done') {
            return done();
        }
        const at = Number(/^build\.([1-4])$/.exec(code)?.[1] ?? 1);
        if (code === 'build') {
            isChanging = false; // from the start
        }
        return question(at);
    };
}
