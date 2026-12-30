// The woman: only what differs from the man. The movements, the light and the muscles are shared. Loaded only by whoever chooses her.
import { cone, egg, both, solid } from './body3d.js';
import { smooth } from './space3d.js';

/** A smooth curve through six points, as round shapes; w is how thick it is at each of them. */
const curve = (p, w, n, k) => {
    const at = (list, u) => {
        const j = Math.min(4, Math.floor(u)), t = u - j, [a, b, c, d] = [-1, 0, 1, 2].map(q => list[Math.max(0, Math.min(5, j + q))]);
        const f = (a, b, c, d) => b + t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))) / 2;
        return Array.isArray(a) ? a.map((_, q) => f(a[q], b[q], c[q], d[q])) : f(a, b, c, d);
    };
    return Array.from({ length: n }, (_, j) => cone('', at(p, 5 * j / n), at(p, 5 * (j + 1) / n), at(w, 5 * j / n), at(w, 5 * (j + 1) / n), k));
};
const NECK = cone('torso', [0, 37, -1.8], [0, 50, 0.6], 3.5, 3.1), THROAT = both(s => [cone('torso', [1.2 * s, 40, 1.8], [2.7 * s, 50, -0.6], 0.5, 0.5, 1.4)]);
const BODY = [
    egg('torso', [0, 27, 0], [9.1, 13, 6.2]), cone('torso', [-7.6, 36, -0.6], [7.6, 36, -0.6], 3.4, 3.4), egg('torso', [0, 13.5, 0.3], [7.5, 12.5, 5.5]), egg('torso', [0, 6.5, -0.2], [9.7, 8, 6.4], 5), egg('torso', [0, -0.6, -0.6], [12.9, 10.4, 7.5], 5),
    ...both(s => [egg('torso', [6.5 * s, 27, -1.5], [2.7, 8.5, 4], 2.4), cone('torso', [2.4 * s, 8, -3.7], [2.8 * s, 28, -4], 1.9, 2.1, 2), egg('torso', [4.3 * s, 28.6, 4.2], [4.7, 5, 5], 2.4),
        ...[20.6, 16, 11.4].map(y => egg('torso', [2 * s, y, 3.9], [2, 2.4, 1.2], 2.8))]), NECK, ...THROAT,
    ...['L', 'R'].flatMap((n, i) => { const s = i ? -1 : 1; return [
        cone('torso', [1.5 * s, 42.8, -1.6], [9.2 * s, 38.4, -1], 2.4, 2.3), egg('torso', [6 * s, -1.9, -5.9], [6.7, 7.4, 7.3]),
        egg('arm' + n, [0, -3.4, 0], [3.2, 5.6, 3.5], 2), cone('arm' + n, [0, -2.4, 0], [0, -20, 0], 2.45, 2.1), egg('arm' + n, [0, -11.4, 0.8], [2.3, 5.6, 2.3], 1.1), egg('arm' + n, [0.1 * s, -10.4, -0.9], [2.4, 6.4, 2.3], 1.1),
        cone('fore' + n, [0, 0, 0], [0, -20, 0], 2.15, 1.55), egg('fore' + n, [0.4 * s, -4.4, 0.4], [2.1, 6.2, 2.25], 1.2), egg('fore' + n, [-0.4 * s, -5.6, -0.4], [2.1, 6.4, 2.2], 1.2),
        cone('thigh' + n, [-0.1 * s, 0, 0], [0, -32, 0], 5.6, 3.6), egg('thigh' + n, [0.9 * s, -12, 0.4], [4.7, 12.5, 5.2], 1.8), egg('thigh' + n, [-0.4 * s, -14, 2.9], [3.8, 12.5, 3.7], 1.6), egg('thigh' + n, [-2.5 * s, -23.4, 1.8], [2.7, 5.6, 3.4], 1.4),
        egg('thigh' + n, [-0.3 * s, -15, -3], [4.7, 12, 4.1], 2), egg('thigh' + n, [0, -3, -3.6], [5.7, 8, 6.2]),
        cone('shin' + n, [0, 0, 0], [0, -32, 0], 3.6, 2.2), egg('shin' + n, [-1.6 * s, -9.4, -2.2], [2.5, 7.6, 3], 1.4), egg('shin' + n, [1.6 * s, -8.4, -2], [2.4, 7, 2.9], 1.4), egg('shin' + n, [0.8 * s, -10, 0.7], [2.3, 9, 2.3], 1.8), egg('shin' + n, [0, 0.4, 1.8], [2.3, 2.7, 2.6], 1.3),
    ]; }),
];
const cut = s => ({ ...s, cut: true });
const HEAD = [egg('', [0, 3, -1.2], [6.6, 7.6, 8]), egg('', [0, -4.4, 4.4], [2.9, 2.6, 2.5], 3), egg('', [0, -2, 1.4], [4.9, 6.4, 5.7]), egg('', [0, -7.25, 4.9], [1.5, 1.3, 1.6], 2.6), cone('', [0, 1.3, 6.2], [0, -1.9, 7.6], 0.5, 0.62, 1), egg('', [0, -2.1, 7.8], [0.74, 0.64, 0.8], 0.6),
    ...both(s => [cone('', [3 * s, -4, 0.2], [0.7 * s, -7.1, 4.5], 1.4, 1.1, 3.8), egg('', [3.2 * s, -2.1, 3.9], [2.1, 1.9, 2.1], 2.6), cone('', [0.9 * s, 2.3, 5.95], [4.1 * s, 2.4, 4.4], 0.6, 0.55, 1.4), egg('', [0.92 * s, -2.55, 6.85], [0.5, 0.55, 0.85], 0.4),
        cut(egg('', [2.55 * s, 0.35, 7], [1.95, 1.1, 1.5], 1.2)), cut(egg('', [0.55 * s, -2.95, 7.55], [0.28, 0.45, 0.55], 0.15))]), cone('', [0, -2.8, 6.8], [0, -2.65, 7.9], 0.24, 0.26, 0.3)];
/** Combed back: over the forehead, down to the ear, behind it and to the neck. */
function hairAt(x, y, z) {
    const low = z => 6.7 - 1.2 * smooth(5.4, 3.6, z) - 4.2 * smooth(3.7, 1.9, z) + 1.4 * smooth(1.2, 0.2, z) - 4.2 * smooth(-2, -4, z) - 1.5 * smooth(-4, -7, z), slope = (low(z + 0.1) - low(z - 0.1)) / 0.2, over = y - low(z);
    return Math.max(over / Math.sqrt(1 + slope * slope), over - 3.5);
}
const hairThick = (x, y, z) => { const h = hairAt(x, y, z); return -0.1 + smooth(0, 0.5, h) * 0.16 + smooth(0.1, 2, h) * (0.4 + 0.45 * smooth(3, 9, y) - 0.16 * Math.exp(-(((x - 1.6) / 0.35) ** 2)) * smooth(-2, 1, z)); }; // a parting
/** From the parting over the forehead to each side of the face. */
const LOCKS = [curve([[1.6, 9.9, 3.8], [-1.6, 8.8, 5.6], [-4.4, 6.5, 5.3], [-6.1, 2.8, 4], [-6.5, -1, 3], [-5.9, -4.8, 3.2]], [0.7, 1, 0.95, 0.75, 0.5, 0.14], 14, 0.7), curve([[1.6, 9.9, 3.8], [3.3, 8.7, 5.2], [5, 6.4, 4.9], [6.2, 2.9, 3.8], [6.5, -0.8, 2.9], [5.9, -4.4, 3.1]], [0.7, 0.95, 0.9, 0.7, 0.5, 0.14], 14, 0.7)].flat();
/** A ponytail. It hangs from the tie, between the head and the back. */
const TIE = [0, 6.4, -9.6], TAIL = [[0, 0, 1.2], [0.9, 0.6, 0.85], [-0.9, -0.5, 0.85]].flatMap(([x, z, r], i) => {
    const p = [[x * 0.4, 6.6, -9.4], [x * 0.9, 7, -12 + z * 0.4], [x * 1.3, 3, -14.2 + z], [x * 1.35, -3.6, -13.8 + z], [x * 0.9 + 0.3, -10, -12.2 + z * 0.7], [x * 0.3 + 0.5, -15 - i * 0.7, -11.4 + z * 0.3]], w = [0.85, 1.2, 1.45, 1.35, 0.95, 0.2];
    return curve(p, w.map(v => v * r), 16, 0.5);
});

export const WOMAN = {
    name: 'woman', shoulders: 11.2, body: BODY, neck: NECK, throat: THROAT, head: HEAD, hairAt, hairThick, locks: LOCKS, hand: 0.9, foot: 0.94, tie: TIE,
    upper: [[0, -4.74], [0.55, -4.62], [1.35, -4.7], [2.3, -4.72]], lower: [[0, -5.74], [0.85, -5.64], [1.6, -5.3], [2.3, -4.76]], lash: 0.14, open: 1.2,
    more: () => [['mane', 'hair', solid(TAIL, 0.6, 0.3, [-5, -19, -18], [5, 10, -7])], ['mane', 'tie', solid([egg('', [0, 6.6, -10.3], [1.7, 1.7, 0.75])], 0.5, 0.3, [-3, 4, -13], [3, 10, -8])]],
    shirt: [3.5, 44.8, 5.8, 12.8, 37.3, 3.8, 7.5, 11.4], shorts: (torso, thigh, shin) => Math.min(3.5 - torso[1], shin[1] + 27.5), cloth: () => 0.25,
};
