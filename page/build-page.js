// "Build me a workout": a few questions, one at a time, and the workout that fits (builder.js chooses it). Each question has an address
// of its own, so the phone's back button goes to the question before. The answers stay in this browser.
import data from './data.js';
import { body, PARTS } from './body.js';
import { AREAS, BEAT_AREAS, BEAT_LENGTHS, build, buildProgram, LENGTHS, missing, STYLES } from './builder.js';
import { tidyName } from './code.js';
import { announce, el, equipment, load, save, t } from './ui.js';

const KINDS = [...new Set(Object.values(data.exercises).flatMap(e => e.needs))];
const USUAL = { style: 'usual', length: '10', gear: [], area: 'whole', part: '', level: '2' };
/** A rhythm routine has no equipment, so it isn't asked about. */
const QUESTIONS = { usual: ['style', 'length', 'gear', 'area', 'level'], beat: ['style', 'length', 'area', 'level'] };

/** The same answers, and for a rhythm routine the usual one in the place of what it can't have. */
const fitting = answers => answers.style !== 'beat' ? answers : {
    ...answers, part: '', length: BEAT_LENGTHS.includes(answers.length) ? answers.length : USUAL.length, area: BEAT_AREAS.includes(answers.area) ? answers.area : USUAL.area,
};

/** What was kept, and the usual answer in the place of anything else. */
function read() {
    let kept;
    try {
        kept = JSON.parse(load('build5') ?? '{}') ?? {};
    } catch {
        kept = {};
    }
    const oneOf = (name, allowed) => allowed.includes(kept[name]) ? kept[name] : USUAL[name];
    const part = oneOf('part', PARTS);
    return fitting({ style: oneOf('style', STYLES), length: oneOf('length', [...LENGTHS, ...BEAT_LENGTHS]), gear: Array.isArray(kept.gear) ? KINDS.filter(k => kept.gear.includes(k)) : [], area: part ? '' : oneOf('area', AREAS), part, level: oneOf('level', ['1', '2', '3', '4', '5']) });
}

export function builder({ note, go, show, keepProgram, hero, list, openEditor, keep, minutesOf, levels }) {
    const answers = read();
    const isBeat = () => answers.style === 'beat';
    const asked = () => QUESTIONS[answers.style];
    let turn = 0; // another workout for the same answers
    let isChanging = false; // one answer of a workout that is already there
    let isBodyOpen = answers.part !== '';

    /** With a large letter: it begins the name of the workout. */
    const areaName = () => (answers.part ? t('part-' + answers.part) : t('area-' + answers.area)).replace(/^./, first => first.toUpperCase());
    const keepAnswers = more => {
        Object.assign(answers, fitting({ ...answers, ...more }));
        if (!isBeat() && !LENGTHS.includes(answers.length)) {
            answers.length = USUAL.length; // it was of a routine
        }
        turn = 0;
        save('build5', JSON.stringify(answers));
    };
    const onward = at => {
        go(isChanging || at === asked().length ? 'build.done' : 'build.' + (at + 1));
        scrollTo(0, 0);
    };
    const choices = (at, options, isChosen, more) => el('div', { class: 'choices' }, ...options.map(([value, text]) => el('button', {
        type: 'button', 'aria-pressed': String(isChosen(value)), onclick: () => {
            keepAnswers(more(value));
            onward(at);
        },
    }, text)));

    const questions = {
        style: at => [choices(at, STYLES.map(s => [s, t('style-' + s)]), s => s === answers.style, style => ({ style })), el('p', { class: 'small muted' }, t('buildStyleHelp'))],
        length: at => [choices(at, (isBeat() ? BEAT_LENGTHS : LENGTHS).map(l => [l, t('buildMinutes', l)]), l => l === answers.length, length => ({ length }))],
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
            if (isBeat()) {
                return [choices(at, BEAT_AREAS.map(a => [a, t('area-' + a)]), a => a === answers.area, area => ({ area, part: '' }))];
            }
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
        const name = asked()[at - 1];
        const title = t('build' + name[0].toUpperCase() + name.slice(1));
        return el('main', {},
            el('section', { class: 'intro' },
                el('p', { class: 'label' }, isChanging ? t('build') : `${t('build')} · ${t('buildPlace', at, asked().length)}`),
                el('h1', {}, title),
                at === 1 && !isChanging ? el('p', {}, t('buildHelp')) : null),
            ...questions[name](at),
            name === 'gear' || name === 'style' ? null : el('button', {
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
            t('style-' + answers.style), t('buildMinutes', answers.length), ...(isBeat() ? [] : [answers.gear.length === 0 ? t('needs-None') : answers.gear.map(k => t('needs-' + k)).join(', ')]), areaName(), t('level' + answers.level),
        ].map((text, i) => el('button', {
            type: 'button', 'aria-label': `${t('build' + asked()[i][0].toUpperCase() + asked()[i].slice(1))} ${text}`, onclick: () => {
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
        const workout = { ...built.workout, name: tidyName(t(isBeat() ? 'buildBeatName' : 'buildName', areaName(), minutesOf(built.workout))) };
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
            isBeat() ? el('p', { class: 'small' }, t('beatHelp')) : null,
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
        const at = Math.min(asked().length, Number(/^build\.([1-5])$/.exec(code)?.[1] ?? 1));
        if (code === 'build') {
            isChanging = false; // from the start
        }
        return question(at);
    };
}
