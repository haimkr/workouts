// The live guides: the site shows by itself how something is done. They run in demo mode (demo-mode.js), on empty data of their own, and what the person saved is never read or written.
// They are in the help. There is no video of them here, because heavy files aren't put on the site. To take them off, delete this folder and the lines that name it in index.html, app.js, Page.cs and tools/check-pages.mjs.
import { STEPS } from './build.js';
import { STEPS as PUSH_UPS } from './push-ups.js';
import { list, openDemo } from './tour.js';

/** id: also the folder of its recordings. from: the page where it begins. */
const GUIDES = [
    { id: 'en', title: { en: 'Build your workout', he: 'איך בונים אימון' }, about: { en: 'A few short questions, and a workout that fits you.', he: 'כמה שאלות קצרות, ואימון שמתאים לכם.' }, from: '#', steps: STEPS },
    { id: 'push-ups', title: { en: 'The push-up challenge', he: 'אתגר שכיבות סמיכה' }, about: { en: 'A test, a plan for two weeks, and the first workout two days later.', he: 'מבחן, תוכנית לשבועיים, והאימון הראשון כעבור יומיים.' }, from: '#programs', steps: PUSH_UPS },
];

const TEXTS = {
    en: { title: 'Guides', about: 'The site shows each one by itself, with a voice, in about a minute. Nothing in them is saved.', now: 'The voice and its text are in English for now.', label: 'The site presses by itself. Nothing is saved.', badge: 'Demo', pressed: 'A demo: taps do nothing. Close it to use the site.', close: 'Close', failed: "The guide didn't open. Check the connection, and try again." },
    he: { title: 'הדרכות', about: 'האתר מראה כל אחת מהן בעצמו, עם קול, בערך דקה. שום דבר בהדרכות לא נשמר.', now: 'כרגע הקול והכיתוב שלו באנגלית.', label: 'האתר לוחץ בעצמו. שום דבר לא נשמר.', badge: 'הדגמה', pressed: 'זו הדגמה, ולחיצות לא פועלות בה. כדי להשתמש באתר, סוגרים אותה.', close: 'סגירה', failed: 'ההדרכה לא נפתחה. כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.' },
};

/** The card in the help, or alone on a page of its own (#guide). When a guide fails, where it stopped is counted (tour-failed.html), but not in a browser that isn't counted. */
export function card(el, language, isAlone, isUncounted) {
    const words = TEXTS[language], place = el('p', { role: 'status' });
    const open = ({ id, title }) => { place.textContent = ''; openDemo(`./?demo&around=${language}&at=${id}.0.0.0` /* from its first step: the list is here */, { label: words.label, badge: words.badge, title: title[language], pressed: words.pressed, closeLabel: words.close, patience: 20000 /* a slow phone */, onFail: () => { place.textContent = words.failed; }, report: isUncounted() ? null : 'tour/tour-failed.html' }); };
    return el('section', { class: 'card', id: 'guide' }, el(isAlone ? 'h1' : 'h2', {}, words.title), el('p', {}, words.about), el('p', { class: 'small muted' }, words.now),
        ...GUIDES.flatMap((guide, i) => [el('button', { type: 'button', class: 'main wide', onclick: () => open(guide) }, `${i + 1}. ${guide.title[language]}`), el('p', { class: 'small' }, guide.about[language])]), place);
}

/** Inside the demonstration. t: the texts of the site, load: what is kept, which here is only in memory. */
export const begin = (t, load) => list(GUIDES, {
    language: 'en', around: new URLSearchParams(location.search).get('around') === 'he' ? 'he' : 'en', words: t, room: 72, files: './tour/',
    checks: { saved: () => JSON.parse(load('mine') ?? '[]').length === 1, planned: () => JSON.parse(load('challenge-push') || '{}').tests?.length === 1 },
    before: async guide => { location.hash = guide.from; await new Promise(done => setTimeout(done, 400)); },
});
