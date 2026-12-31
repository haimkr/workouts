// A live tour: the site shows by itself how something is done. It says a sentence, points, and presses its own buttons.
// Copied from the software-demo skill. One file, no dependencies, works under a strict Content-Security-Policy, for sites that change pages without loading again.
// The same steps are a tour for visitors, a test (quick: true) and the source of a video.
//
// A step: { id, say: { en, he }, chapter?, press? | point? | write?, now?, then?, opens?, shows?, check? }
//   press, point, then, shows   a target: a CSS selector, or { text } = the words on a button, a link or a label: a key for options.words, or { en, he }
//   write     { in: target, text }: fills in a field
//   now       press while the sentence is said, and not when it ends
//   then      a target to point at after the press
//   opens     the end of the address after the press, such as "#new". The page must also be drawn again
//   shows     a target that must be there after the press
//   days      the site's clock goes on by so many days before this step, until the tour ends: "two days later"
//   check     the name of a function in options.checks that must give true
//   live      false: only in the test and the video, and not for visitors. The steps after it must work without it

const wait = ms => new Promise(done => setTimeout(done, ms));
const painted = () => Promise.race([new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))), wait(3000)]);
const isSeen = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

const STYLE = `
:host{all:initial;position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.bar,.panel{pointer-events:auto}
.hand{position:fixed;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:#0004;border:2px solid #fff;box-shadow:0 1px 5px #0008;box-sizing:border-box;z-index:2147483647;pointer-events:none;transition:transform .6s ease-in-out}
.hand.is-down{animation:down .5s}
@keyframes down{30%{box-shadow:0 0 0 14px #ff950088}}
.bar{position:fixed;inset:auto 12px calc(12px + var(--room,0px));z-index:2147483647;display:flex;gap:10px;align-items:center;max-width:640px;margin:auto;padding:8px 14px;border-radius:14px;background:#14242bf2;color:#fff;font:18px/1.4 system-ui,sans-serif}
.bar.is-up{inset:12px 12px auto}
.bar p{flex:1;margin:0}
.bar button{min-width:44px;min-height:44px;background:none;color:#fff;border:0;font:inherit;cursor:pointer}
.bar button:focus-visible{outline:2px solid #fff}
.panel{position:fixed;inset:auto 12px calc(12px + var(--room,0px));max-width:520px;max-height:70vh;overflow:auto;margin:auto;padding:18px;border-radius:16px;background:#14242b;color:#fff;font:18px/1.4 system-ui,sans-serif;box-shadow:0 6px 30px #0008;box-sizing:border-box}
.panel h2{margin:0 0 10px;font-size:20px}.panel h3{margin:14px 0 4px;font-size:16px;opacity:.85}
.panel button{display:block;width:100%;min-height:48px;margin:6px 0;padding:8px 14px;border-radius:10px;border:1px solid #fff6;background:none;color:#fff;font:inherit;text-align:start;cursor:pointer}
.panel button.is-main{background:#fff;color:#14242b;border-color:#fff}
.panel button:focus-visible{outline:3px solid #8fd3e6}
@media (prefers-reduced-motion:reduce){.hand{transition:none}}`;

let stopLast = null;

/**
 * Plays the steps and gives the problems it met, an empty list when all is well.
 * language, files (the folder of the recordings: <files><id>.mp3), words(key) (the site's text for a key), checks, root (the part that is drawn again, "main"),
 * room (pixels to keep free at the bottom, for a menu), stopLabel, before() (for example: go to the page where the tour begins),
 * live: leaves out the steps with live: false. By itself for visitors; with quick, it tests what they get.
 * quick (no sound and no pauses: the test), bare (no text bar: for a video, which has captions of its own).
 */
export async function play(steps, { language = 'en', files = '', words = key => key, checks = {}, root = 'main', room = 0, stopLabel = 'Stop the tour', before, quick = false, bare = false, live = !quick && !bare } = {}) {
    stopLast?.();
    if (live) steps = steps.filter(step => step.live !== false);
    const audio = new Audio();
    if (files && !quick && steps[0]) { audio.src = files + steps[0].id + '.mp3'; audio.load(); } // still inside the press: later, an iPhone may refuse the sound
    // A tour presses real buttons, so it runs only where nothing can be kept or sent: in demo mode (demo-mode.js).
    if (!globalThis.demoMode) throw new Error('A tour runs only in demo mode: open the page with ?demo');
    const RealDate = globalThis.Date;
    let days = 0;
    const goOn = more => {
        days += more;
        const now = () => RealDate.now() + days * 864e5;
        globalThis.Date = class extends RealDate { constructor(...all) { if (all.length) super(...all); else super(now()); } static now() { return now(); } };
    };
    await before?.();
    const tell = detail => dispatchEvent(new CustomEvent('tour', { detail }));
    const problems = [], host = document.createElement('div'), shadow = host.attachShadow({ mode: 'open' }), style = new CSSStyleSheet();
    style.replaceSync(STYLE);
    shadow.adoptedStyleSheets = [style];
    const make = (tag, name) => { const e = document.createElement(tag); e.className = name; return e; };
    const hand = make('i', 'hand'), bar = make('div', 'bar'), text = make('p', ''), end = make('button', '');
    hand.style.transform = `translate(${innerWidth / 2}px,${innerHeight * 0.7}px)`;
    text.setAttribute('role', 'status'); end.type = 'button'; end.textContent = '✕'; end.setAttribute('aria-label', stopLabel);
    bar.dir = ['he', 'ar'].includes(language) ? 'rtl' : 'ltr'; bar.style.setProperty('--room', room + 'px');
    bar.append(text, end); shadow.append(hand, ...(bare ? [] : [bar])); host.popover = 'manual'; document.body.append(host);
    const lift = () => { if (host.matches(':popover-open')) host.hidePopover(); host.showPopover(); }; // above a dialog that the site opened
    lift();

    let isOn = true, ended;
    const finished = new Promise(done => { ended = done; });
    const stop = () => {
        if (!isOn) return;
        isOn = false; audio.pause(); host.remove(); removeEventListener('pointerdown', theirs, true); globalThis.Date = RealDate; stopLast = null; ended();
    };
    const theirs = e => { if (e.isTrusted) stop(); }; // a press of the visitor's own ends the tour: the page is theirs
    stopLast = stop; end.onclick = stop;
    setTimeout(() => { if (isOn) addEventListener('pointerdown', theirs, true); });

    const target = what => {
        if (typeof what === 'string') return [...document.querySelectorAll(what)].find(isSeen);
        const wanted = typeof what.text === 'object' && !Array.isArray(what.text) ? what.text[language] : words(...[what.text].flat()), all = [...document.querySelectorAll('button,a,label,summary,[role=button]')].filter(isSeen);
        return all.find(e => e.textContent.trim() === wanted) ?? all.find(e => e.textContent.includes(wanted));
    };
    const until = async test => { for (let i = 0; i < 60 && isOn; i++) { const r = await test(); if (r) return r; await wait(50); } return null; };
    const find = async what => { const e = await until(() => target(what)); if (!e && isOn) throw new Error(`${JSON.stringify(what)} isn't there`); return e; };

    const speak = async step => {
        if (quick) return;
        const line = said(step, language);
        await painted(); // never about a screen that isn't there yet
        const talk = new Promise(done => {
            let isTold = false;
            const heard = () => { if (!isTold) { isTold = true; tell({ type: 'say', id: step.id }); } };
            const silent = () => { heard(); setTimeout(done, 700 + line.length * 70); }; // no recording or no sound: time to read
            if (!files) return silent();
            audio.onplaying = heard; audio.onended = done; audio.onerror = silent;
            const file = new URL(files + step.id + '.mp3', document.baseURI).href;
            if (audio.src !== file) audio.src = file;
            audio.play().catch(() => { if (isOn && !audio.error) silent(); });
        });
        return Promise.race([finished, talk]);
    };
    const goTo = async e => {
        lift();
        let r = e.getBoundingClientRect();
        if (!quick && (r.top < 60 || r.bottom > innerHeight - room - 90) && r.height < innerHeight / 2) {
            e.scrollIntoView({ block: 'center', behavior: 'smooth' }); await wait(500);
            r = e.getBoundingClientRect();
        }
        // The text moves to the top when it would cover the thing it speaks about.
        bar.classList.remove('is-up');
        const b = bar.getBoundingClientRect();
        bar.classList.toggle('is-up', r.height < innerHeight / 2 && r.bottom > b.top - 8 && r.top < b.bottom + 8);
        hand.style.transform = `translate(${r.left + r.width / 2}px,${r.top + Math.min(r.height / 2, innerHeight / 3)}px)`;
        tell({ type: 'look', box: { x: r.x, y: r.y, width: r.width, height: r.height } });
        if (!quick) await wait(700);
    };

    for (const step of steps) {
        if (!isOn) break;
        tell({ type: 'step', id: step.id });
        try {
            if (step.days) goOn(step.days);
            text.textContent = said(step, language);
            const spoken = speak(step), what = step.press ?? step.write?.in ?? step.point;
            if (what) {
                const e = await find(what);
                if (!isOn) break;
                await goTo(e);
                if (!step.now) await spoken;
                if (!isOn) break;
                if (step.press || step.write) {
                    const page = document.querySelector(root), old = page?.innerHTML;
                    hand.classList.remove('is-down'); void hand.offsetWidth; hand.classList.add('is-down');
                    tell({ type: 'press', id: step.id });
                    if (step.write) fill(e, step.write.text[language] ?? step.write.text); else e.click();
                    if (step.opens && !(await until(() => (location.pathname + location.search + location.hash).endsWith(step.opens) && (document.querySelector(root) !== page || page?.innerHTML !== old))) && isOn) throw new Error(`${step.opens} didn't open`);
                }
                if (step.shows) await find(step.shows);
                if (step.check && !(await until(checks[step.check] ?? (() => { throw new Error(`there is no check "${step.check}"`); }))) && isOn) throw new Error(`the check "${step.check}" failed`);
                if (step.then) { const next = await find(step.then); if (isOn) await goTo(next); }
            }
            await spoken;
            if (!quick) await Promise.race([finished, wait(350)]);
        } catch (e) { problems.push(`${step.id}: ${e.message}`); break; }
    }
    const isWhole = isOn;
    stop();
    tell({ type: 'end', isWhole });
    return problems;
}

/**
 * For the site's own page: opens the site again in demo mode, over the page, and closes it without a trace. The visitor's page and data stay as they are.
 * There, the site calls list() by itself. address: the site with ?demo in it.
 * The site is seen only when it says that it is in demo mode. If it doesn't, because something blocked it, onFail runs: open the video there.
 */
export function openDemo(address, { label = 'A demonstration. Nothing here is saved.', closeLabel = 'Close', onFail, patience = 10000 } = {}) {
    const host = document.createElement('div'), shadow = host.attachShadow({ mode: 'open' }), style = new CSSStyleSheet();
    style.replaceSync(`dialog{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#14242b;color:#fff;font:16px/1.3 system-ui,sans-serif}
dialog[open]{display:flex;flex-direction:column}div{display:flex;align-items:center;gap:12px;padding:0 14px}p{flex:1;margin:0}iframe{flex:1;width:100%;border:0;background:#fff}
button{min-width:48px;min-height:48px;border:0;background:none;color:#fff;font:inherit;font-size:20px;cursor:pointer}button:focus-visible{outline:2px solid #fff}`);
    shadow.adoptedStyleSheets = [style];
    const box = document.createElement('dialog'), top = document.createElement('div'), text = document.createElement('p'), end = document.createElement('button'), frame = document.createElement('iframe');
    text.textContent = label; end.type = 'button'; end.textContent = '✕'; end.setAttribute('aria-label', closeLabel); frame.title = label; frame.allow = 'autoplay'; frame.name = 'demo-mode'; frame.style.visibility = 'hidden'; frame.src = address;
    box.dir = getComputedStyle(document.documentElement).direction;
    const hear = e => { if (e.source !== frame.contentWindow || e.origin !== location.origin) return; if (e.data?.demo === 'close') box.close(); if (e.data?.demo === 'ready') { clearTimeout(late); frame.style.visibility = ''; } };
    const late = setTimeout(() => { box.close(); onFail?.(); }, patience);
    addEventListener('message', hear);
    end.onclick = () => box.close();
    box.onclose = () => { clearTimeout(late); removeEventListener('message', hear); host.remove(); };
    top.append(text, end); box.append(top, frame); shadow.append(box); document.body.append(host); box.showModal();
}

/**
 * The list of the tours (TOURS of tours.js), by sections. After each one: the next, the one before, again, or the list.
 * options: as in play(), and files is the folder of all the recordings (<files><tour id>/<step id>.mp3). before also gets the tour.
 */
export function list(tours, options = {}) {
    const language = options.language ?? 'en', word = v => (typeof v === 'object' ? v[language] ?? Object.values(v)[0] : v), isRight = ['he', 'ar'].includes(language);
    const L = isRight ? { all: 'הדרכות', next: 'הבא', back: 'הקודם', again: 'שוב', done: 'סיום' } : { all: 'Guides', next: 'Next', back: 'Previous', again: 'Again', done: 'Close' };
    const start = async at => {
        const tour = tours[at];
        let isWhole = false;
        const hear = e => { if (e.detail.type === 'end') isWhole = e.detail.isWhole; };
        addEventListener('tour', hear);
        const problems = await play(tour.steps, { ...options, files: options.files ? `${options.files}${tour.id}/` : '', before: () => options.before?.(tour) });
        removeEventListener('tour', hear);
        show(isWhole && problems.length === 0 ? at : null);
    };
    const leave = () => parent.postMessage({ demo: 'close' }, location.origin);
    const show = (at = null) => {
        const host = document.createElement('div'), shadow = host.attachShadow({ mode: 'open' }), style = new CSSStyleSheet(), panel = document.createElement('div');
        style.replaceSync(STYLE); shadow.adoptedStyleSheets = [style]; host.popover = 'manual';
        panel.className = 'panel'; panel.dir = isRight ? 'rtl' : 'ltr'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', L.all); panel.style.setProperty('--room', (options.room ?? 0) + 'px');
        const put = (tag, text, press, name = '') => { const e = document.createElement(tag); e.textContent = text; e.className = name; if (press) { e.type = 'button'; e.onclick = () => { host.remove(); press(); }; } panel.append(e); return e; };
        put('h2', at === null ? L.all : `✓ ${word(tours[at].title)}`);
        if (at === null) {
            let section = '';
            tours.forEach((tour, i) => { const name = word(tour.section ?? ''); if (name && name !== section) put('h3', section = name); put('button', `${i + 1}. ${word(tour.title)}`, () => start(i)); });
        } else {
            if (tours[at + 1]) put('button', `${L.next}: ${word(tours[at + 1].title)}`, () => start(at + 1), 'is-main');
            if (tours[at - 1]) put('button', `${L.back}: ${word(tours[at - 1].title)}`, () => start(at - 1));
            put('button', L.again, () => start(at));
            put('button', L.all, () => show());
        }
        put('button', L.done, leave);
        panel.onkeydown = e => { if (e.key === 'Escape') leave(); };
        shadow.append(panel); document.body.append(host); host.showPopover(); panel.querySelector('button').focus();
    };
    show();
    parent.postMessage({ demo: 'ready' }, location.origin);
}

const said = (step, language) => step.say?.[language] ?? (typeof step.say === 'string' ? step.say : '');

// Also for sites that watch their fields, such as React's.
function fill(field, value) {
    field.focus({ preventScroll: true });
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new Event('change', { bubbles: true }));
}
