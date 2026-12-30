// A link to the ready workouts that fit what was chosen: ready?sport=skate&level=1. It comes from a stranger, so only what the page itself offers is taken from it.
const KEPT = 'ready?', LONGEST = 60;
export const isFound = code => code.startsWith(KEPT);

/** The address of this list: the filters that are on, and the equipment that was marked. */
export function writeFound(filters, gear) {
    const chosen = new URLSearchParams(Object.entries(filters).map(([name, value]) => [name, value.trim().slice(0, LONGEST)]).filter(([, value]) => value));
    gear.size > 0 && chosen.set('gear', [...gear].join('.'));
    return KEPT + chosen;
}

/**
 * The filters of such an address, all of them, and what isn't offered is left out.
 * @param {Object<string, string[]>} offered the values of each filter; text is free, and gear is a list
 */
export function readFound(code, offered) {
    const chosen = new URLSearchParams(code.slice(KEPT.length)), { gear, ...others } = offered;
    const filters = Object.fromEntries(Object.entries(others).map(([name, values]) => [name, values.includes(chosen.get(name)) ? chosen.get(name) : '']));
    return { filters: { ...filters, text: (chosen.get('text') ?? '').slice(0, LONGEST) }, gear: new Set((chosen.get('gear') ?? '').split('.').filter(kind => gear.includes(kind))) };
}
