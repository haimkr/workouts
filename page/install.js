// Installing the page as an app. The buttons are there as long as it isn't opened as one.
import { el, icon, t } from './ui.js';

let offer = null; // the browser's own offer, which is good for one use
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIphone = () => 'standalone' in navigator; // only Safari's family has it, and it gives no offer

const button = el('button', { type: 'button', onclick: install });
const small = el('button', { type: 'button', class: 'plain', hidden: true, onclick: explain });
const text = el('span');
const row = el('section', { class: 'card install', hidden: true }, text, button);

function refresh() {
    row.hidden = small.hidden = isInstalled();
}

/** What it is, before anything is asked: a word like "install" alone sounds like a file to download. */
function explain() {
    const close = () => sheet.close();
    const add = async () => {
        close();
        await install();
    };
    const sheet = el('dialog', { class: 'sheet', 'aria-labelledby': 'install-title', onclick: e => e.target === sheet && close(), onclose: () => sheet.remove() },
        el('div', { class: 'sheet-inside' },
            el('div', { class: 'sheet-top' }, el('h2', { id: 'install-title' }, t('installTitle')), el('button', { type: 'button', class: 'plain', 'aria-label': t('close'), onclick: close }, icon('close'))),
            el('ul', {}, ...['installWhere', 'installOffline', 'installFree'].map(key => el('li', {}, t(key)))),
            offer ? el('button', { type: 'button', class: 'main wide', onclick: add }, t('installAdd')) : el('p', {}, t(isIphone() ? 'installIphone' : 'installMenu'))));
    document.body.append(sheet);
    sheet.showModal();
}

async function install() {
    if (!offer) {
        explain();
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
    button.textContent = t('installAdd');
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
