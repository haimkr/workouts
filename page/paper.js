// A workout on paper: pages drawn on a canvas, with every position of each exercise, and the PDF made of them. All of it
// happens in the phone. A page is a picture, because then Hebrew looks as it does on the screen, without a font in the file.
import { pdf } from './pdf.js';
import { qr } from './qr.js';

const WIDE = 794, HIGH = 1123, EDGE = 44, INSIDE = WIDE - 2 * EDGE; // A4, 96 to an inch
const SCALE = 150 / 96; // sharp enough for a printer at home, and about 100 KB for a page
const QUALITY = 0.65;
const INK = '#18262b', MUTED = '#52636a', ACCENT = '#0b6a83', LINE = '#d5dadb', STAGE = '#dfeef1';
const PICTURES = 296, GAP = 10, BETWEEN = 22;
const FOOT = 126;
const MOST = 4; // positions of one exercise

// ---- a drawing, stopped at a moment ----

const animated = (element, name) => [...element.children].find(c => c.localName.startsWith('animate') && c.getAttribute('attributeName') === name);
const numbers = text => text.split(';').map(Number);

function valueAt(element, name, time) {
    const animation = animated(element, name);
    if (!animation) {
        return element.getAttribute(name);
    }
    const times = numbers(animation.getAttribute('keyTimes'));
    const at = times.reduce((best, value, i) => Math.abs(value - time) < Math.abs(times[best] - time) ? i : best, 0);
    const value = animation.getAttribute('values').split(';')[at];
    return name === 'transform' ? `${animation.getAttribute('type')}(${value})` : value;
}

/** The moments at which a movement begins or ends, each position once: two for most exercises, and more when the sides take turns. */
export function positions(svg) {
    const words = svg.querySelector('text animate[attributeName=opacity]');
    const moving = [...svg.querySelectorAll('.ex-move animate, .ex-move animateTransform')].filter(a => a.getAttribute('attributeName') !== 'opacity' && !a.closest('.ex-view-front')).map(a => a.parentNode);
    const seen = new Set();
    const found = [...(words ? numbers(words.getAttribute('keyTimes')) : [0]), 1].filter(time => {
        const look = moving.map(e => [...e.children].filter(c => c.localName.startsWith('animate')).map(c => valueAt(e, c.getAttribute('attributeName'), time)).join()).join('|');
        return !seen.has(look) && seen.add(look);
    });
    return found.slice(0, MOST); // of a rope that is one whole turn
}

function shade(colour, light) {
    const [r, g, b, a = 1] = colour.match(/[\d.]+/g).map(Number);
    return `rgba(${[r, g, b].map(c => Math.min(255, Math.round(c * light))).join()},${a})`;
}

function turn(context, transform) {
    for (const [, kind, values] of (transform ?? '').matchAll(/(\w+)\(([^)]*)\)/g)) {
        const [a, b, c] = values.trim().split(/[\s,]+/).map(Number);
        if (kind === 'translate') {
            context.translate(a, b || 0);
        } else if (kind === 'scale') {
            context.scale(a, b ?? a);
        } else if (kind === 'rotate') {
            context.translate(b || 0, c || 0);
            context.rotate(a * Math.PI / 180);
            context.translate(-b || 0, -c || 0);
        }
    }
}

/** Our drawings use a few shapes only, so they are drawn here and not as a picture of an SVG, which some browsers don't let out of a canvas. */
function paint(context, element, time, light = 1) {
    if (element.localName.startsWith('animate') || element.localName === 'text' || element.classList.contains('ex-still') || element.classList.contains('ex-view-front')) { // on paper only from the side
        return;
    }
    const style = getComputedStyle(element);
    light *= Number(/brightness\(([\d.]+)\)/.exec(style.filter)?.[1] ?? 1);
    context.save();
    turn(context, valueAt(element, 'transform', time));
    const get = name => Number(valueAt(element, name, time) ?? 0);
    let shape = null;
    if (element.localName === 'path') {
        shape = new Path2D(valueAt(element, 'd', time));
    } else if (element.localName === 'polyline') {
        shape = new Path2D('M' + valueAt(element, 'points', time));
    } else if (element.localName === 'line') {
        shape = new Path2D(`M${get('x1')} ${get('y1')}L${get('x2')} ${get('y2')}`);
    } else if (element.localName === 'ellipse') {
        shape = new Path2D();
        shape.ellipse(get('cx'), get('cy'), get('rx'), get('ry'), 0, 0, 2 * Math.PI);
    } else if (element.localName === 'rect') {
        shape = new Path2D();
        shape.roundRect(get('x'), get('y'), get('width'), get('height'), get('rx'));
    }
    if (shape) {
        context.globalAlpha *= Number(style.opacity);
        if (style.fill !== 'none' && element.localName !== 'line') {
            context.fillStyle = shade(style.fill, light);
            context.fill(shape);
        }
        if (style.stroke !== 'none') {
            context.strokeStyle = shade(style.stroke, light);
            context.lineWidth = parseFloat(style.strokeWidth);
            context.lineCap = style.strokeLinecap;
            context.lineJoin = style.strokeLinejoin;
            context.stroke(shape);
        }
    }
    [...element.children].forEach(child => paint(context, child, time, light));
    context.restore();
}

// ---- the pages ----

/**
 * @param {{title: string, facts: string, notes: string[], url: string, scan: string, date: string, pageOf: (page: number, pages: number) => string,
 *   language: 'he'|'en', steps: {title: string, amount: string, how: string[], watch: [string, string], drawing: Element}[]}} sheet
 *   a drawing is in the document, so its styles are known
 * @returns {{canvas: HTMLCanvasElement, links: object[]}[]}
 */
export function pagesOf(sheet) {
    const isHebrew = sheet.language === 'he';
    const family = getComputedStyle(document.body).fontFamily;
    const code = qr(sheet.url);
    const pages = [];
    let context;
    let y;

    const font = (size, weight = 400) => { context.font = `${weight} ${size}px ${family}`; };
    /** Where something begins, counted from the side from which the language is read. */
    const from = (start, width = 0) => isHebrew ? WIDE - start - width : start;
    const write = (text, start, top, colour = INK) => {
        context.fillStyle = colour;
        context.fillText(text, from(start), top);
    };
    const lines = (text, width, taken = 0) => {
        const rows = [''];
        for (const word of text.split(' ')) {
            const longer = rows.at(-1) ? `${rows.at(-1)} ${word}` : word;
            if (rows.at(-1) && context.measureText(longer).width > width - (rows.length === 1 ? taken : 0)) {
                rows.push(word);
            } else {
                rows[rows.length - 1] = longer;
            }
        }
        return rows;
    };
    const newPage = () => {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(WIDE * SCALE);
        canvas.height = Math.round(HIGH * SCALE);
        context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.scale(SCALE, SCALE);
        context.direction = isHebrew ? 'rtl' : 'ltr';
        context.textAlign = isHebrew ? 'right' : 'left';
        context.textBaseline = 'top';
        pages.push({ canvas, context, links: [] });
        y = EDGE;
    };

    /** The pictures of an exercise: beside each other, in two rows when there are more than two. */
    const picturesOf = drawing => {
        const box = drawing.viewBox.baseVal;
        const times = positions(drawing);
        const columns = times.length === 1 || box.width > 200 ? 1 : 2;
        const width = (PICTURES - GAP * (columns - 1)) / columns;
        const height = Math.min(Math.max(width * box.height / box.width, 80), 168);
        const rows = Math.ceil(times.length / columns);
        const draw = top => times.forEach((time, i) => {
            const x = from(EDGE + (i % columns) * (width + GAP), width);
            const at = top + Math.floor(i / columns) * (height + GAP);
            context.save();
            context.beginPath();
            context.roundRect(x, at, width, height, 9);
            context.fillStyle = STAGE;
            context.fill();
            context.clip();
            const size = Math.min(width / box.width, height / box.height);
            context.translate(x + (width - box.width * size) / 2, at + (height - box.height * size) / 2);
            context.scale(size, size);
            context.translate(-box.x, -box.y);
            [...drawing.children].forEach(child => paint(context, child, time));
            context.restore();
            if (i % columns > 0) { // from the picture before it to this one
                const [middle, side] = [from(EDGE + (i % columns) * (width + GAP) - GAP / 2), isHebrew ? -1 : 1];
                context.beginPath();
                context.arc(middle, at + height / 2, 9, 0, 2 * Math.PI);
                context.fillStyle = '#fff';
                context.fill();
                context.beginPath();
                context.moveTo(middle - 2.5 * side, at + height / 2 - 4.5);
                context.lineTo(middle + 2.5 * side, at + height / 2);
                context.lineTo(middle - 2.5 * side, at + height / 2 + 4.5);
                context.strokeStyle = ACCENT;
                context.lineWidth = 2;
                context.lineCap = context.lineJoin = 'round';
                context.stroke();
            }
        });
        return { draw, height: rows * height + (rows - 1) * GAP };
    };

    /** The words of an exercise. Without isDrawn it only says how high they are. */
    const wordsOf = (step, top, isDrawn) => {
        const start = EDGE + PICTURES + BETWEEN;
        const width = INSIDE - PICTURES - BETWEEN;
        const line = (text, by, size, high, colour) => {
            isDrawn && write(text, start + by, top, colour);
            top += high;
        };
        font(18, 700);
        lines(step.title, width).forEach(row => line(row, 0, 18, 24));
        font(14, 600);
        line(step.amount, 0, 14, 24, ACCENT);
        font(14);
        step.how.forEach((text, i) => {
            isDrawn && write(`${i + 1}.`, start, top, MUTED);
            lines(text, width - 20).forEach(row => line(row, 20, 14, 20));
        });
        top += 5;
        const [label, text] = step.watch;
        font(14, 700);
        isDrawn && write(label, start, top);
        const taken = context.measureText(label + ' ').width;
        font(14);
        lines(text, width, taken).forEach((row, i) => line(row, i === 0 ? taken : 0, 14, 20));
        return top;
    };

    newPage();
    font(26, 700);
    lines(sheet.title, INSIDE).forEach(row => { write(row, EDGE, y); y += 34; });
    font(15, 600);
    write(sheet.facts, EDGE, y, ACCENT);
    y += 26;
    font(12);
    sheet.notes.forEach(text => lines(text, INSIDE).forEach(row => { write(row, EDGE, y, MUTED); y += 17; }));
    y += 6;
    for (const step of sheet.steps) {
        const pictures = picturesOf(step.drawing);
        const height = Math.max(pictures.height, wordsOf(step, 0, false));
        if (y + height + 24 > HIGH - EDGE / 2 - FOOT) {
            newPage();
        } else {
            context.fillStyle = LINE;
            context.fillRect(EDGE, y + 4, INSIDE, 1);
            y += 16;
        }
        pictures.draw(y);
        wordsOf(step, y, true);
        y += height + 8;
    }

    pages.forEach((page, i) => {
        ({ context } = page);
        const top = HIGH - EDGE / 2 - FOOT + 12;
        const size = FOOT - 12;
        context.fillStyle = LINE;
        context.fillRect(EDGE, top - 4, INSIDE, 1);
        let start = EDGE;
        if (code) {
            const square = Math.floor(size * SCALE / (code.length + 1)) / SCALE; // whole dots, so its edges are sharp; the page around it is white
            const left = Math.round(from(EDGE, square * code.length) * SCALE) / SCALE;
            const above = Math.round((top + (size - square * code.length) / 2) * SCALE) / SCALE;
            context.fillStyle = '#000';
            code.forEach((row, r) => row.forEach((isDark, c) => isDark && context.fillRect(left + c * square, above + r * square, square, square)));
            start += square * (code.length + 4);
        }
        font(15, 700);
        write(sheet.scan, start, top + 24, ACCENT);
        font(12);
        write(sheet.date, start, top + 50, MUTED);
        write(sheet.pageOf(i + 1, pages.length), start, top + 70, MUTED);
        page.links.push({ x: EDGE / WIDE, y: top / HIGH, width: INSIDE / WIDE, height: size / HIGH, url: sheet.url });
    });
    return pages;
}

/** The file itself. */
export async function fileOf(pages, title, language) {
    const pictures = await Promise.all(pages.map(async ({ canvas, links }) => {
        const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', QUALITY));
        return { jpeg: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, links };
    }));
    return pdf({ title, language, pages: pictures });
}
