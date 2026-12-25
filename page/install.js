// Installing the page as an app. The button is there only where it can be installed and isn't yet.
import { el, t } from './ui.js';

let offer = null; // the browser's own offer, which is good for one use
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIphone = () => 'standalone' in navigator; // only Safari's family has it, and it gives no offer

const button = el('button', { type: 'button', onclick: install });
const text = el('span');
const row = el('section', { class: 'card install', hidden: true }, text, button);

function refresh() {
    row.hidden = isInstalled() || !(offer || isIphone());
}

async function install() {
    if (!offer) {
        alert(t('installIphone'));
        return;
    }
    const mine = offer;
    offer = null;
    refresh();
    await mine.prompt();
}

/** The same row each time, so an offer that comes later reaches the one on the screen. */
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
