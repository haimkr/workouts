// Puts a program together from workouts that are kept or ready. Like the editor of a workout it never changes a saved one: what comes out is a new code.
import data from './data.js';
import { tidyName } from './code.js';
import { countOf, fromWeek, MAX, workoutAt, writeProgram } from './program.js';
import { announce, el, needTags, say, t } from './ui.js';

const MORE_SECONDS = [5, 10, 15];
const MORE_ROUNDS = [1, 2];

/**
 * @param {object?} program the one that is changed
 * @param {{own: object[], ready: {goal: string, level: number, workout: object}[]}} from the workouts to choose from
 */
export function programEditor({ program, isNew, from, note, keep, share, minutesOf, needsOf, hasSides, onChange }) {
    const draft = program
        ? { ...program, chosen: program.week.map(at => program.workouts[at - 1]) }
        : { weeks: 4, name: null, seconds: null, rounds: null, chosen: [] };
    const whole = () => {
        const { chosen, weeks, name, seconds, rounds } = draft;
        return chosen.length === 0 ? null : fromWeek(chosen, { weeks, name: name ?? t('programDefault'), seconds, rounds });
    };
    const nameOf = workout => workout.name ?? t('defaultName');

    const select = (id, options, chosen, change) => el('select', { id, onchange: e => change(e.target.value) },
        ...options.map(([value, text]) => el('option', { value: String(value), selected: String(value) === String(chosen) }, text)));
    const field = (label, control) => el('label', { class: 'field' }, el('span', {}, label), control);
    const withCurrent = (values, current) => [...new Set([...values, ...(current ? [current] : [])])].sort((a, b) => a - b);

    const week = el('div');
    const growth = el('div', { class: 'choices' });
    const summary = el('p', { role: 'status' });
    const saveButton = el('button', { type: 'button', class: 'main', onclick: () => keep(whole()) }, t('save'));
    const sharing = el('span', { class: 'only' });

    function changed(focus) {
        const now = whole();
        const code = now && writeProgram(now);
        saveButton.disabled = !code;
        sharing.replaceChildren(...(code ? [share(now)] : []));
        summary.textContent = !now ? t('programNone') : !code ? t('programTooMuch') : t('programTotal', countOf(now));
        week.replaceChildren(...draft.chosen.map((w, i) => row(w, i, code ? now : null)));
        putGrowth();
        onChange(code);
        if (focus) {
            document.getElementById(focus)?.focus();
        }
    }

    /** From the second week on, more seconds, more rounds or both. */
    function putGrowth() {
        const weeks = Array.from({ length: draft.weeks - 1 }, (_, i) => [i + 2, t('fromWeek', i + 2)]);
        const rule = (key, label, amounts, text) => {
            const now = draft[key];
            return [
                field(label, select(`more-${key}`, [['', t('moreNone')], ...withCurrent(amounts, now?.amount).map(a => [a, text(a)])], now?.amount ?? '', value => {
                    draft[key] = value ? { amount: Number(value), from: now?.from ?? Math.min(3, draft.weeks) } : null;
                    changed(`more-${key}`);
                })),
                now ? field(t('programWhen'), select(`from-${key}`, weeks, now.from, value => { draft[key] = { ...now, from: Number(value) }; changed(`from-${key}`); })) : null,
            ];
        };
        growth.replaceChildren(...(weeks.length === 0 ? [] : [
            ...rule('seconds', t('moreSeconds'), MORE_SECONDS, a => t('stepTime', a)), ...rule('rounds', t('moreRounds'), MORE_ROUNDS, a => String(a)),
        ].filter(x => x)));
    }

    function row(workout, i, now) {
        const name = nameOf(workout);
        const move = (to, id) => {
            draft.chosen.splice(i, 1);
            draft.chosen.splice(to, 0, workout);
            changed(`${id}-${to}`);
        };
        const [first, last] = [0, now ? now.weeks - 1 : 0].map(inWeek => now ? minutesOf(workoutAt(now, inWeek * now.week.length + i, hasSides)) : minutesOf(workout));
        return el('div', { class: 'step' },
            el('strong', {}, `${i + 1}. `, el('bdi', {}, name)),
            el('span', { class: 'small muted' }, ' · ', t('doneMinutes', first === last ? first : `${first}–${last}`)),
            el('div', { class: 'buttons' },
                el('button', { type: 'button', id: `up-${i}`, 'aria-label': t('up', name), disabled: i === 0, onclick: () => move(i - 1, 'up') }, '↑'),
                el('button', { type: 'button', id: `down-${i}`, 'aria-label': t('down', name), disabled: i === draft.chosen.length - 1, onclick: () => move(i + 1, 'down') }, '↓'),
                el('button', {
                    type: 'button', id: `remove-${i}`, 'aria-label': t('remove', name), onclick: () => {
                        draft.chosen.splice(i, 1);
                        changed(`remove-${Math.min(i, draft.chosen.length - 1)}`);
                    },
                }, '✕')));
    }

    const name = el('input', {
        id: 'name', type: 'text', maxlength: 60, value: draft.name ?? '', placeholder: t('programDefault'), autocomplete: 'off',
        oninput: () => { draft.name = tidyName(name.value); changed(); },
        onchange: () => { name.value = draft.name ?? ''; },
    });

    const picker = el('div');
    const sources = [...(from.own.length ? [['own', t('mine')]] : []), ...Object.keys(data.goals).map(g => [g, say(data.goals[g])])];
    let source = sources[0][0];
    let level = '';
    const pick = () => {
        const some = source === 'own' ? from.own : from.ready.filter(r => r.goal === source && (!level || String(r.level) === level)).map(r => r.workout);
        levels.hidden = source === 'own';
        picker.replaceChildren(...some.map(workout => el('div', { class: 'pick' },
            el('div', { class: 'card' }, el('strong', {}, el('bdi', {}, nameOf(workout))), el('span', { class: 'small muted amount' }, t('about', minutesOf(workout))), needTags(needsOf(workout))),
            el('button', {
                type: 'button', 'aria-label': t('addName', nameOf(workout)), onclick: () => {
                    if (draft.chosen.length >= MAX.inWeek) {
                        announce(t('programTooMuch'));
                        summary.textContent = t('programTooMuch');
                        return;
                    }
                    draft.chosen.push(workout);
                    changed();
                    announce(t('added', nameOf(workout)));
                },
            }, t('add')))));
        if (some.length === 0) {
            picker.append(el('p', {}, t('foundNone')));
        }
    };
    const levels = field(t('level'), select('level', [['', t('all')], ...[1, 2, 3, 4, 5].map(l => [l, t('level' + l)])], '', value => { level = value; pick(); }));

    const page = el('main', {},
        note,
        el('section', { class: 'card' },
            el('h2', {}, t(isNew ? 'programMake' : 'programEdit')),
            el('p', { class: 'small muted' }, t(isNew ? 'programHelp' : 'programKeeps')),
            field(t('name'), name),
            el('div', { class: 'choices' }, field(t('programWeeks'), select('weeks', Array.from({ length: MAX.weeks }, (_, i) => [i + 1, i + 1]), draft.weeks, value => {
                draft.weeks = Number(value);
                for (const key of ['seconds', 'rounds']) {
                    draft[key] = draft[key] && draft.weeks > 1 ? { ...draft[key], from: Math.min(draft[key].from, draft.weeks) } : null;
                }
                changed('weeks');
            }))),
            el('h3', {}, t('programHarder')), growth),
        el('section', { class: 'card' },
            el('h2', {}, t('programWeek')), week, summary,
            el('div', { class: 'buttons' }, saveButton, sharing, el('a', { href: '#programs', class: 'button' }, t('back')))),
        el('section', {},
            el('h2', {}, t('programChoose')),
            el('div', { class: 'choices' }, field(t('goal'), select('source', sources, source, value => { source = value; pick(); })), levels),
            picker));
    pick();
    changed();
    return page;
}
