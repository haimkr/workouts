// Installing the page as an app. The button is there only where it can be installed and isn't yet.
import { el, t } from './ui.js';

let offer = null; // the browser's own offer, which is good for one use
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIphone = () => 'standalone' in navigator; // only Safari's family has it, and it gives no offer

const button = el('button', { type: 'button', class: 'main', hidden: true, onclick: install });

function refresh() {
    button.hidden = isInstalled() || !(offer || isIphone());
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

/** The same button each time, so an offer that comes later reaches the one on the screen. */
export function installButton() {
    button.textContent = t('install');
    refresh();
    return button;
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
