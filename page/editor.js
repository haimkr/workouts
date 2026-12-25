// Puts a workout together. It never changes a saved one: what comes out is a new code.
import data from './data.js';
import { tidyName, writeCode } from './code.js';
import { announce, el, exerciseCard, nameOf, say, t } from './ui.js';

const SECONDS = [10, 15, 20, 30, 40, 45, 60, 75, 90, 120, 180, 300];
const RESTS = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120];
const ROUNDS = [1, 2, 3, 4, 5, 6, 8, 10];

const empty = () => ({ kind: 'c', name: null, unit: 's', amount: 30, rest: 20, rounds: 1, steps: [] });

export function editor({ workout, note, care, start, keep, send, minutesOf, onChange }) {
    // In the draft a step without its own amount or rest has null, and follows the workout when that changes.
    const w = workout ?? empty();
    const draft = {
        ...w, steps: w.steps.map(s => ({
            exercise: s.exercise, revision: s.revision,
            own: s.unit === w.unit && s.amount === w.amount ? null : { unit: s.unit, amount: s.amount }, rest: s.rest === w.rest ? null : s.rest,
        })),
    };
    const whole = () => ({
        ...draft, steps: draft.steps.map(s => ({
            exercise: s.exercise, revision: s.revision, unit: s.own?.unit ?? draft.unit, amount: s.own?.amount ?? draft.amount, rest: s.rest ?? draft.rest,
        })),
    });

    const amountText = (unit, amount) => t(unit === 's' ? 'stepTime' : 'stepRepetitions', amount);
    const withCurrent = (values, current) => [...new Set([...values, current])].sort((a, b) => a - b);
    const select = (attributes, options, chosen, change) => el('select', { ...attributes, onchange: e => change(e.target.value) },
        ...options.map(([value, text]) => el('option', { value, selected: value === chosen }, text)));
    const field = (label, control) => el('label', { class: 'field' }, el('span', {}, label), control);

    /** An amount as the value of an option: s30, r10. */
    const key = (unit, amount) => unit + amount;
    const fromKey = value => ({ unit: value[0], amount: Number(value.slice(1)) });
    const amounts = (unit, amount) => {
        const seconds = withCurrent(SECONDS, unit === 's' ? amount : SECONDS[0]).map(s => ['s' + s, amountText('s', s)]);
        return unit === 'r' ? [...seconds, [key(unit, amount), amountText(unit, amount)]] : seconds;
    };

    const chosen = el('div');
    const summary = el('p', { role: 'status' });
    const buttons = {
        start: el('button', { type: 'button', class: 'main', onclick: () => start(whole()) }, t('start')),
        save: el('button', { type: 'button', onclick: () => keep(whole()) }, t('save')),
        send: el('button', { type: 'button', onclick: e => send(e.currentTarget, writeCode(whole())) }, t('send')),
    };

    function changed(focus) {
        const now = whole();
        const code = writeCode(now);
        const isTimed = now.steps.every(s => s.unit === 's');
        buttons.start.disabled = !code || !isTimed;
        buttons.save.disabled = buttons.send.disabled = !code;
        buttons.send.textContent = t('send');
        summary.textContent = now.steps.length === 0 ? t('chosenNone') : !code ? t('tooMuch') : !isTimed ? t('repetitions')
            : now.rounds === 1 ? t('roundsOne', minutesOf(now)) : t('roundsMany', now.rounds, minutesOf(now));
        chosen.replaceChildren(...draft.steps.map(row));
        onChange(code);
        if (focus) {
            document.getElementById(focus)?.focus();
        }
    }

    function row(step, i) {
        const name = nameOf(step.exercise);
        const move = (to, id) => {
            draft.steps.splice(i, 1);
            draft.steps.splice(to, 0, step);
            changed(`${id}-${to}`);
        };
        const { unit, amount } = step.own ?? draft;
        return el('div', { class: 'step' },
            el('strong', {}, `${i + 1}. ${name}`),
            el('div', { class: 'choices' },
                field(t('workFor'), select({ id: `amount-${i}` }, [['', t('likeAll', amountText(draft.unit, draft.amount))], ...amounts(unit, amount)],
                    step.own ? key(unit, amount) : '', value => { step.own = value ? fromKey(value) : null; changed(`amount-${i}`); })),
                field(t('restFor'), select({ id: `rest-${i}` }, [['', t('likeAll', amountText('s', draft.rest))], ...withCurrent(RESTS, step.rest ?? 0).map(r => [String(r), amountText('s', r)])],
                    step.rest === null ? '' : String(step.rest), value => { step.rest = value === '' ? null : Number(value); changed(`rest-${i}`); }))),
            el('div', { class: 'buttons' },
                el('button', { type: 'button', id: `up-${i}`, 'aria-label': t('up', name), disabled: i === 0, onclick: () => move(i - 1, 'up') }, '↑'),
                el('button', { type: 'button', id: `down-${i}`, 'aria-label': t('down', name), disabled: i === draft.steps.length - 1, onclick: () => move(i + 1, 'down') }, '↓'),
                el('button', {
                    type: 'button', id: `remove-${i}`, 'aria-label': t('remove', name), onclick: () => {
                        draft.steps.splice(i, 1);
                        changed(`remove-${Math.min(i, draft.steps.length - 1)}`);
                    },
                }, '✕')));
    }

    const name = el('input', {
        id: 'name', type: 'text', maxlength: 60, value: draft.name ?? '', placeholder: t('defaultName'), autocomplete: 'off',
        oninput: () => { draft.name = tidyName(name.value); changed(); },
        onchange: () => { name.value = draft.name ?? ''; },
    });

    const picker = el('div');
    const groups = Object.keys(data.groups);
    const pick = group => picker.replaceChildren(...Object.keys(data.exercises).map(Number)
        .filter(number => data.exercises[number].group === group && !data.exercises[number].notRecommended)
        .map(number => el('div', { class: 'pick' },
            exerciseCard(number, nameOf(number)),
            el('button', {
                type: 'button', 'aria-label': t('addName', nameOf(number)), onclick: () => {
                    draft.steps.push({ exercise: number, revision: data.exercises[number].revision, own: null, rest: null });
                    changed();
                    announce(t('added', nameOf(number)));
                },
            }, t('add')))));
    const firstGroup = groups.includes('Core') ? 'Core' : groups[0];

    const page = el('main', {},
        note,
        el('section', { class: 'card' },
            el('h2', {}, t(workout ? 'edit' : 'make')),
            workout ? el('p', { class: 'small muted' }, t('editKeeps')) : null,
            field(t('name'), name),
            el('div', { class: 'choices' },
                field(t('kind'), select({ id: 'kind' }, [...Object.entries(data.kinds).map(([letter, text]) => [letter, say(text)]), ...(data.kinds[draft.kind] ? [] : [[draft.kind, draft.kind]])],
                    draft.kind, value => { draft.kind = value; changed(); })),
                field(t('workFor'), select({ id: 'amount' }, amounts(draft.unit, draft.amount), key(draft.unit, draft.amount), value => { Object.assign(draft, fromKey(value)); changed(); })),
                field(t('restFor'), select({ id: 'rest' }, withCurrent(RESTS, draft.rest).map(r => [String(r), amountText('s', r)]), String(draft.rest), value => { draft.rest = Number(value); changed(); })),
                field(t('rounds'), select({ id: 'rounds' }, withCurrent(ROUNDS, draft.rounds).map(r => [String(r), String(r)]), String(draft.rounds), value => { draft.rounds = Number(value); changed(); })))),
        el('section', { class: 'card' },
            el('h2', {}, t('chosen')), chosen, summary,
            el('div', { class: 'buttons' }, buttons.start, buttons.save, buttons.send, el('a', { href: '#', class: 'button' }, t('back')))),
        el('section', {},
            el('h2', {}, t('choose')),
            select({ id: 'group', 'aria-label': t('choose') }, groups.map(g => [g, say(data.groups[g])]), firstGroup, pick),
            picker),
        care);
    pick(firstGroup);
    changed();
    return page;
}
