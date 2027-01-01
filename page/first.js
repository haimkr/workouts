// The notice before the first workout in this browser: for whom it is, when to stop, and when to ask first.
import { el, load, openBox, save, t } from './ui.js';

/** Goes up only when the meaning of the notice changes, and then everybody sees it once more. A spelling mistake is corrected without it. */
const NOTICE = '1';
let isSeen = false; // for a browser that keeps nothing: once in each visit

/** Goes on at once, or after the notice. The sound of a phone needs a tap, and the tap on the button of the notice is one, so nothing may wait between it and go(). */
export function afterNotice(go) {
    if (isSeen || load('notice') === NOTICE) {
        go();
        return;
    }
    const box = openBox(t('notice'),
        el('p', {}, t('noticeWho')),
        el('p', {}, el('strong', {}, t('noticeChest'))),
        el('p', {}, t('noticeStop')),
        el('p', {}, t('noticeAsk')),
        el('p', {}, t('noticeDoubt')),
        el('p', {}, t('noticeRisk')),
        el('button', {
            type: 'button', class: 'main wide', autofocus: true, onclick: () => {
                isSeen = true;
                save('notice', NOTICE);
                box.close();
                go();
            },
        }, t('noticeStart')),
        el('details', {}, el('summary', {}, t('noticeMore')), el('p', {}, t('safety')), el('p', {}, t('responsibility'))));
    box.classList.add('notice');
    box.scrollTop = 0; // on a small screen the focus on the button scrolls past the first lines
}
