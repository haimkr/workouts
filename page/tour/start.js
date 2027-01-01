// The live guide: the site shows by itself how a workout is built. It runs in demo mode (demo-mode.js), on empty data of its own, and what the person saved is never read or written.
// It is in the help. There is no video of it here, because heavy files aren't put on the site. To take it off, delete this folder and the lines that name it in index.html, app.js, Page.cs and tools/check-pages.mjs.
import { STEPS } from './build.js';
import { list, openDemo } from './tour.js';

const TEXTS = {
    en: { title: 'Guide: build your workout', about: 'The site shows it by itself, with a voice, in about a minute. Nothing in it is saved.', now: 'The guide is in English for now.', open: 'Show me', label: 'A demonstration. Nothing here is saved.', close: 'Close', failed: "The guide didn't open. Check the connection, and try again." },
    he: { title: 'הדרכה: איך בונים אימון', about: 'האתר מראה את זה בעצמו, עם קול, בערך דקה. שום דבר בהדרכה לא נשמר.', now: 'כרגע ההדרכה באנגלית.', open: 'להראות לי', label: 'הדגמה. שום דבר כאן לא נשמר.', close: 'סגירה', failed: 'ההדרכה לא נפתחה. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.' },
};

/** The card in the help, or alone on a page of its own (#guide). When the guide fails, where it stopped is counted (tour-failed.html), but not in a browser that isn't counted. */
export function card(el, language, isAlone, isUncounted) {
    const words = TEXTS[language], place = el('p', { role: 'status' });
    return el('section', { class: 'card', id: 'guide' }, el(isAlone ? 'h1' : 'h2', {}, words.title), el('p', {}, words.about), el('p', { class: 'small muted' }, words.now),
        el('button', { type: 'button', class: 'main wide', onclick: () => { place.textContent = ''; openDemo('./?demo&at=en.0.0.0' /* from the first step: a list of one guide would only ask for another press */, { label: words.label, closeLabel: words.close, patience: 20000 /* a slow phone */, onFail: () => { place.textContent = words.failed; }, report: isUncounted() ? null : 'tour/tour-failed.html' }); } }, words.open), place);
}

/** Inside the demonstration. t: the texts of the site, load: what is kept, which here is only in memory. */
export const begin = (t, load) => list([{ id: 'en' /* also the folder of its recordings */, title: { en: 'Build your workout' }, steps: STEPS }], {
    language: 'en', words: t, room: 72, files: './tour/', checks: { saved: () => JSON.parse(load('mine') ?? '[]').length === 1 },
    before: async () => { location.hash = '#'; await new Promise(done => setTimeout(done, 400)); },
});
