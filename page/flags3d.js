// A shirt for a while: half the flag of the United States, half that of Israel, a handshake across both and two lines of words (FLAGS in gift.js turns it on and off).
// Loaded only with it. Drawn in centimetres of the standing body, the front and the back beside each other in one picture.
export const WIDE = 32, HIGH = 48, LOW = -1;
const RED = '#b22234', BLUE = '#3c3b6e', WHITE = '#f4f1ea', ISRAEL = '#0038b8', INK = '#1d2433';

function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI * i / 5, q = i % 2 ? r * 0.382 : r; g.lineTo(x + q * Math.sin(a), y + q * Math.cos(a)); } g.fill(); }
/** 13 stripes, red first and last, and 50 stars in 9 rows; left is the edge a viewer sees on the left. */
function usa(g, left, right, low, top, from, to) {
    const h = (top - low) / 13;
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? WHITE : RED; g.fillRect(left, i === 12 ? LOW : top - h * (i + 1), right - left, i === 12 ? top - 12 * h - LOW : h + 0.02); }
    g.fillStyle = RED; g.fillRect(left, top, right - left, 5);
    g.fillStyle = BLUE; g.fillRect(Math.min(left, from), top - 7 * h, to - Math.min(left, from), 7 * h + 5);
    g.fillStyle = WHITE;
    const a = Math.max(left, from), dx = (to - a) / 12, dy = 7 * h / 10;
    for (let r = 1; r <= 9; r++) for (let c = r % 2 ? 1 : 2; c <= 11; c += 2) star(g, a + dx * c, top - dy * r, Math.min(dx, dy) * 0.62);
}
/** White, two blue stripes and the star of David between them. */
function israel(g, left, right, x, y, r, stripes) {
    g.fillStyle = WHITE; g.fillRect(left, LOW, right - left, HIGH);
    g.fillStyle = ISRAEL; for (const s of stripes) g.fillRect(left, s, right - left, 3.4);
    g.strokeStyle = ISRAEL; g.lineWidth = r * 0.17; g.lineJoin = 'miter';
    for (const s of [1, -1]) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = 2 * Math.PI * i / 3; g.lineTo(x + r * Math.sin(a), y + s * r * Math.cos(a)); } g.closePath(); g.stroke(); }
}
/** Two right hands, seen from the side: the one from the left is nearer, and the fingers and the thumb of the other close round it. 240 wide, y down. */
function hands(g) {
    const NEAR = '#f0c9a0', FAR = '#c98f62';
    g.lineCap = g.lineJoin = 'round';
    const shape = (d, fill, wide = 5) => { const p = new Path2D(d); g.strokeStyle = INK; g.lineWidth = wide; g.stroke(p); g.fillStyle = fill; g.fill(p); };
    const limb = (d, fill, wide) => { const p = new Path2D(d); g.strokeStyle = INK; g.lineWidth = wide + 5; g.stroke(p); g.strokeStyle = fill; g.lineWidth = wide; g.stroke(p); };
    shape('M212 34 L176 34 C160 24 140 20 122 26 L104 50 L112 92 L150 98 C164 96 172 88 180 82 L212 82 Z', FAR); // the far hand
    limb('M70 40 C88 24 104 20 122 24', NEAR, 15); // the near thumb
    shape('M28 36 L66 36 C80 28 98 28 112 34 L130 42 L126 90 L100 96 C86 96 76 88 66 84 L28 84 Z', NEAR);
    limb('M120 84 L143 93', NEAR, 11); limb('M121 73 L154 84', NEAR, 12); limb('M122 61 L161 72', NEAR, 12.5); limb('M122 48 L160 58', NEAR, 12.5); // its fingers
    g.fillStyle = NEAR; g.beginPath(); g.moveTo(96, 40); g.lineTo(125, 42.5); g.lineTo(122, 88); g.lineTo(96, 92); g.fill();
    limb('M112 103 L103 88', FAR, 10.5); limb('M100 103 L90 86', FAR, 11); limb('M88 100 L78 83', FAR, 11); limb('M76 94 L68 80', FAR, 10); // the fingers of the other
    limb('M150 30 C136 30 124 36 110 48', FAR, 15); // and its thumb
    shape('M4 30 L32 30 L32 90 L4 90 Z', BLUE); g.fillStyle = WHITE; g.fillRect(25, 32.5, 5, 55); g.fillStyle = RED; g.fillRect(18, 32.5, 5, 55);
    shape('M208 28 L236 28 L236 88 L208 88 Z', WHITE); g.fillStyle = ISRAEL; g.fillRect(213, 30.5, 6, 55);
}
function outlined(size) { // the hands with a light edge round all of them, so that they are seen on every colour
    const c = document.createElement('canvas'); [c.width, c.height] = [256 * size, 136 * size];
    const g = c.getContext('2d'); g.scale(size, size); g.translate(8, 8); hands(g);
    const e = document.createElement('canvas'); [e.width, e.height] = [c.width, c.height]; const h = e.getContext('2d');
    for (let i = 0; i < 32; i++) h.drawImage(c, 5 * size * Math.cos(i * Math.PI / 16), 5 * size * Math.sin(i * Math.PI / 16));
    h.globalCompositeOperation = 'source-in'; h.fillStyle = WHITE; h.fillRect(0, 0, e.width, e.height); h.globalCompositeOperation = 'source-over'; h.drawImage(c, 0, 0);
    return e;
}
/** Lines of words under the hands, each as large as it fits, with the same light edge. */
function words(g, lines, W, middle, high) {
    const each = high / lines.length;
    g.save(); g.translate(0, middle); g.scale(1, -1); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.strokeStyle = WHITE; g.fillStyle = INK;
    const put = lines.map((line, i) => { g.font = '800 10px Arial, sans-serif'; const m = g.measureText(line), size = Math.min(each * 0.86 / (m.actualBoundingBoxAscent / 10), W * 1.36 / (m.width / 10)); return [line, size, -high / 2 + each * (i + 0.5) + size * m.actualBoundingBoxAscent / 20]; });
    for (const isEdge of [true, false]) for (const [line, size, y] of put) { g.font = `800 ${size}px Arial, sans-serif`; g.direction = /[\u05D0-\u05EA]/.test(line) ? 'rtl' : 'ltr'; g.lineWidth = 1.5; if (isEdge) g.strokeText(line, 0, y); else g.fillText(line, 0, y); }
    g.restore();
}
/** The whole shirt of a figure as one picture. */
export function flags(shirt, lines) {
    const W = shirt[7], at = 20.5 + 0.14 * W, c = document.createElement('canvas'), g = c.getContext('2d'); [c.width, c.height] = [1536, 1024];
    const side = (i, draw) => { g.save(); g.beginPath(); g.rect(768 * i, 0, 768, 1024); g.clip(); g.translate(768 * i + 384, 1024); g.scale(768 / WIDE, -1024 / HIGH); g.translate(0, -LOW); draw(); g.restore(); };
    const top = shirt[1] - 2.3, k = W / 14.6, art = outlined(4), stripes = [4.6, top - 6], y = (top - 6 + at + 6.3) / 2 - .2;
    const shake = () => { const w = W * 1.62, h = w * 136 / 256; g.save(); g.translate(0, at); g.scale(1, -1); g.drawImage(art, -w / 2, -h / 2, w, h); g.restore(); };
    side(0, () => { usa(g, -16, 0, 1.6, top, -W * .86, -W * .27); israel(g, 0, 16, 5.9 * k, y, 3.9 * k, stripes); shake(); words(g, lines, W, 10.6, 10); });
    side(1, () => { israel(g, -16, 0, -6.6 * k, y, 3.9 * k, stripes); usa(g, 0, 16, 1.6, top, 0, W * .62); shake(); words(g, lines, W, 10.6, 10); });
    return c;
}
