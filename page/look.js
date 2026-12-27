// Light, dark, or as the phone is. The dark colours are written once, in style.css under prefers-color-scheme, and a choice of the person turns that part on or off.
import { load, save } from './ui.js';

export const LOOKS = ['auto', 'light', 'dark'];
const DARK = '(prefers-color-scheme: dark)';
const MEDIA = { auto: DARK, light: 'not all', dark: 'all' };

const rules = [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]).filter(rule => rule instanceof CSSMediaRule && rule.media.mediaText === DARK);

export const look = () => LOOKS.includes(load('look')) ? load('look') : 'auto';

export function wear(chosen) {
    save('look', chosen);
    apply(chosen);
}

function apply(chosen) {
    rules.forEach(rule => { rule.media.mediaText = MEDIA[chosen]; });
    document.documentElement.style.colorScheme = chosen === 'auto' ? '' : chosen; // the browser's own parts, such as a list that opens
}

apply(look());
