// A link to the workouts, programs or exercises that fit what was chosen: ready?sport=skate&level=1. It comes from a stranger, so only what the page itself offers is taken from it.
const LONGEST = 60;
/** The list that such a link opens, or null. */
export const listOf = code => /^(ready|programs|exercises)\?/.exec(code)?.[1] ?? null;

/** The address of this list: the filters that are on, and the equipment that was marked. */
export function writeFound(list, filters, gear) {
    const chosen = new URLSearchParams(Object.entries(filters).map(([name, value]) => [name, value.trim().slice(0, LONGEST)]).filter(([, value]) => value));
    gear.size > 0 && chosen.set('gear', [...gear].join('.'));
    return `${list}?${chosen}`;
}

/**
 * The filters of such an address, all of them, and what isn't offered is left out.
 * @param {Object<string, string[]>} offered the values of each filter; text is free, and gear is a list
 */
export function readFound(code, offered) {
    const chosen = new URLSearchParams(code.slice(code.indexOf('?') + 1)), { gear, ...others } = offered;
    const filters = Object.fromEntries(Object.entries(others).map(([name, values]) => [name, values.includes(chosen.get(name)) ? chosen.get(name) : '']));
    return { filters: { ...filters, text: (chosen.get('text') ?? '').slice(0, LONGEST) }, gear: new Set((chosen.get('gear') ?? '').split('.').filter(kind => gear.includes(kind))) };
}
