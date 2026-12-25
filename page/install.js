// Installing the page as an app. The buttons are there as long as it isn't opened as one.
import { el, t } from './ui.js';

let offer = null; // the browser's own offer, which is good for one use
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIphone = () => 'standalone' in navigator; // only Safari's family has it, and it gives no offer

const button = el('button', { type: 'button', onclick: install });
const small = el('button', { type: 'button', class: 'plain', hidden: true, onclick: install });
const text = el('span');
const row = el('section', { class: 'card install', hidden: true }, text, button);

function refresh() {
    row.hidden = small.hidden = isInstalled();
}

async function install() {
    if (!offer) {
        alert(t(isIphone() ? 'installIphone' : 'installMenu'));
        return;
    }
    const mine = offer;
    offer = null;
    refresh();
    await mine.prompt();
}

/** At the top of every page. */
export function installButton() {
    small.textContent = t('install');
    refresh();
    return small;
}

/** With a word about why, on the first screen. */
export function installRow() {
    text.textContent = t('installHelp');
    button.textContent = t('install');
    refresh();
    return row;
}

addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    offer = event;
    refresh();
});
addEventListener('appinstalled', () => {
    offer = null;
    refresh();
});

// Keeps the page for use without a connection.
navigator.serviceWorker?.register('./sw.js').catch(error => console.warn(error));
