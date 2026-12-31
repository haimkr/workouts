// Puts a workout together. It never changes a saved one: what comes out is a new code.
import data from './data.js';
import { tidyName, writeCode } from './code.js';
import { fits } from './search.js';
import { announce, el, equipment, exerciseCard, language, load, nameOf, save, say, searchBox, t } from './ui.js';

const SECONDS = [10, 15, 20, 30, 40, 45, 60, 75, 90, 120, 180, 300];
const RESTS = [0, 5, 10, 15, 20, 30, 45, 60, 90, 120];
const ROUNDS = [1, 2, 3, 4, 5, 6, 8, 10];

const empty = () => ({ kind: 'c', name: null, unit: 's', amount: 30, rest: 20, rounds: 1, steps: [] });

export function editor({ workout, isNew, note, care, start, voice, keep, share, minutesOf, onChange }) {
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
        start: el('button', { type: 'button', onclick: () => start(whole()) }, t('bellsOnly')),
        save: el('button', { type: 'button', onclick: () => keep(whole()) }, t('save')),
    };
    const sharing = el('span', { class: 'only' });
    const spoken = el('span', { class: 'only' }), said = el('div');

    function changed(focus) {
        const now = whole();
        const code = writeCode(now);
        const isTimed = now.steps.every(s => s.unit === 's');
        buttons.start.disabled = !code || !isTimed;
        // Made again at each change, so a sound that is being prepared for what it was before doesn't start.
        const withVoice = code && isTimed ? voice(now, () => changed()) : null;
        spoken.replaceChildren(...(withVoice ? [withVoice.button] : []));
        said.replaceChildren(...(withVoice ? [withVoice.status] : []));
        buttons.start.classList.toggle('main', !withVoice);
        buttons.save.disabled = !code;
        sharing.replaceChildren(...(code ? [share(now)] : []));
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

    // What the person has at home. The exercises that need something else are not offered.
    const kinds = [...new Set(Object.values(data.exercises).flatMap(e => e.needs))];
    const have = new Set((load('gear') ?? '').split(',').filter(n => kinds.includes(n)));
    const gear = equipment(t('gear'), kinds, have, () => {
        save('gear', [...have].join(','));
        pick(shownGroup);
    });

    const byLevel = (a, b) => data.exercises[a].level - data.exercises[b].level || a - b;
    const orders = { easy: byLevel, hard: (a, b) => -byLevel(a, b), name: (a, b) => nameOf(a).localeCompare(nameOf(b), language) };
    let order = Object.hasOwn(orders, load('sort') ?? '') ? load('sort') : 'easy';
    const picker = el('div');
    const groups = Object.keys(data.groups);
    let shownGroup = null;
    let shownLevel = '';
    let written = '';
    /** Who writes a name knows what to look for, so then all the exercises are searched, also with equipment that wasn't marked. */
    const isShown = (number, e) => !e.notRecommended && (written.trim() ? fits(number, e.name, written)
        : e.group === shownGroup && (!shownLevel || String(e.level) === shownLevel) && e.needs.every(n => have.has(n)));
    const pick = group => {
        shownGroup = group;
        const some = Object.keys(data.exercises).map(Number).filter(number => isShown(number, data.exercises[number])).sort(orders[order]);
        choices.hidden = written.trim() !== '';
        found.textContent = some.length === 0 ? t('exercisesNone') : some.length === 1 ? t('exercisesOne') : t('exercisesMany', some.length);
        picker.replaceChildren(...some
        .map(number => el('div', { class: 'pick' },
            exerciseCard(number, nameOf(number)),
            el('button', {
                type: 'button', 'aria-label': t('addName', nameOf(number)), onclick: () => {
                    draft.steps.push({ exercise: number, revision: data.exercises[number].revision, own: null, rest: null });
                    changed();
                    announce(t('added', nameOf(number)));
                },
            }, t('add')))));
    };
    const found = el('p', { class: 'facts', role: 'status' });
    const levels = [['', t('all')], ...[1, 2, 3, 4, 5].map(l => [String(l), t('level' + l)])];
    const firstGroup = groups.includes('Core') ? 'Core' : groups[0];

    const choices = el('div', {},
        gear,
        el('p', { class: 'small muted' }, t('gearHelp')),
        el('div', { class: 'choices' },
            field(t('group'), select({ id: 'group' }, groups.map(g => [g, say(data.groups[g])]), firstGroup, pick)),
            field(t('level'), select({ id: 'level' }, levels, '', value => { shownLevel = value; pick(shownGroup); })),
            field(t('sort'), select({ id: 'sort' }, Object.keys(orders).map(o => [o, t('sort-' + o)]), order, value => { save('sort', order = value); pick(shownGroup); }))));

    const page = el('main', {},
        note,
        el('section', { class: 'card' },
            el('h2', {}, t(isNew ? 'make' : 'edit')),
            isNew ? null : el('p', { class: 'small muted' }, t('editKeeps')),
            field(t('name'), name),
            el('div', { class: 'choices' },
                field(t('kind'), select({ id: 'kind' }, [...Object.entries(data.kinds).map(([letter, text]) => [letter, say(text)]), ...(data.kinds[draft.kind] ? [] : [[draft.kind, draft.kind]])],
                    draft.kind, value => { draft.kind = value; changed(); })),
                field(t('workFor'), select({ id: 'amount' }, amounts(draft.unit, draft.amount), key(draft.unit, draft.amount), value => { Object.assign(draft, fromKey(value)); changed(); })),
                field(t('restFor'), select({ id: 'rest' }, withCurrent(RESTS, draft.rest).map(r => [String(r), amountText('s', r)]), String(draft.rest), value => { draft.rest = Number(value); changed(); })),
                field(t('rounds'), select({ id: 'rounds' }, withCurrent(ROUNDS, draft.rounds).map(r => [String(r), String(r)]), String(draft.rounds), value => { draft.rounds = Number(value); changed(); })))),
        el('section', { class: 'card' },
            el('h2', {}, t('chosen')), chosen, summary, care,
            el('div', { class: 'buttons' }, spoken, buttons.start, buttons.save, sharing, el('a', { href: '#mine', class: 'button' }, t('back'))), said),
        el('section', {},
            el('h2', {}, t('choose')),
            searchBox('', text => { written = text; pick(shownGroup); }, 'searchExercises'),
            choices, found, picker));
    pick(firstGroup);
    changed();
    return page;
}
