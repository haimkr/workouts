// A trial: the site shows by itself how a workout is built. It runs in demo mode (demo-mode.js), on empty data of its own, and what the person saved is never read or written.
// Only the address with ?tour shows it, in the help. To take it off: revert its commit, or delete this folder and the lines that name it in index.html, app.js and Page.cs.
import { STEPS } from './build.js';
import { list, openDemo } from './tour.js';

const TEXTS = {
    en: { title: 'Guide: build your workout', about: 'The site shows it by itself, with a voice, in about a minute. Nothing in it is saved.', now: 'The guide is in English for now.', open: 'Show me', label: 'A demonstration. Nothing here is saved.', close: 'Close', failed: "The guide didn't open here, so this is a video of it." },
    he: { title: 'הדרכה: איך בונים אימון', about: 'האתר מראה את זה בעצמו, עם קול, בערך דקה. שום דבר בהדרכה לא נשמר.', now: 'כרגע ההדרכה באנגלית.', open: 'להראות לי', label: 'הדגמה. שום דבר כאן לא נשמר.', close: 'סגירה', failed: 'ההדרכה לא נפתחה כאן, אז הנה סרטון שלה.' },
};

/** The card in the help. */
export function card(el, language) {
    const words = TEXTS[language], place = el('div', {});
    const video = () => place.replaceChildren(el('p', { role: 'status' }, words.failed), el('video', { class: 'wide', controls: true, playsinline: true, preload: 'metadata', src: 'tour/build.mp4', 'aria-label': words.title }));
    return el('section', { class: 'card', id: 'guide' }, el('h2', {}, words.title), el('p', {}, words.about), el('p', { class: 'small muted' }, words.now),
        el('button', { type: 'button', class: 'main wide', onclick: () => openDemo('./?demo', { label: words.label, closeLabel: words.close, onFail: video }) }, words.open), place);
}

/** Inside the demonstration. t: the texts of the site, load: what is kept, which here is only in memory. */
export const begin = (t, load) => list([{ id: 'en' /* also the folder of its recordings */, title: { en: 'Build your workout' }, steps: STEPS }], {
    language: 'en', words: t, room: 72, files: './tour/', checks: { saved: () => JSON.parse(load('mine') ?? '[]').length === 1 },
    before: async () => { location.hash = '#'; await new Promise(done => setTimeout(done, 400)); },
});
