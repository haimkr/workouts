// A person made of soft shapes, worked out here from a short list and not loaded. The surface is built once, standing with the arms away from the body,
// and fitted to the shapes again in each pose, so that knees and hips stay full when they bend.
// The looks are in look3d.js and the movements in moves3d.js. Coordinates: x to the person's left, y up, z ahead. The floor is y = 0. A movement is a function from 0..1 to the frames of the bones.
import { add, clamp, cross, dot, frame, lerp, rad, smooth, sub, unit } from './space3d.js';
import { squat } from './moves3d.js';

// The shapes: a cone with round ends from a to b, or an egg (r is three numbers). Each belongs to a bone. k is how softly it joins the others: small for a muscle that is seen.
export const cone = (bone, a, b, ra, rb, k) => ({ bone, a, b, ra, rb, k }), egg = (bone, a, r, k) => ({ bone, a, r, k }), both = f => [f(1), f(-1)].flat();
const NECK = cone('torso', [0, 37, -1.8], [0, 51.6, -1.5], 5, 4.4);
/** The two muscles from the collarbones to behind the ears. Like the neck, they end at the head, wherever it is. */
const THROAT = both(s => [cone('torso', [1.5 * s, 40.4, 3.1], [3.3 * s, 50, -0.6], 0.85, 0.85, 1.3)]);
/** The skin goes on over the wrist and into the hand, whose own shape begins inside it, so that a bent wrist is one piece like a knee. */
export const wrist = (bone, s, r, by, wide) => [cone(bone, [0, 0, 0], [-0.6 * s, -3 * by, 0], r, by, 1.2), egg(bone, [-0.75 * s * by, -1.3 * by, 0], [1.5 * by, 2.5 * by, wide], 1.2)];
const BODY = [
    egg('torso', [0, 26.5, 0], [12, 14, 7.6]), cone('torso', [-10, 35.8, -0.6], [10, 35.8, -0.6], 4.8, 4.8), egg('torso', [0, 13, 0.6], [10.4, 14, 6.9]), egg('torso', [0, 2, -0.6], [11.6, 8.5, 7.8]),
    ...both(s => [egg('torso', [9.6 * s, 26, -2], [4.2, 10.5, 5], 2.4), cone('torso', [2.9 * s, 8, -4.7], [3.4 * s, 28, -5.2], 2.4, 2.6, 1.8), egg('torso', [5.6 * s, 32, 3.9], [6.2, 5, 3.7], 2.4),
        ...[20.6, 16, 11.4].map(y => egg('torso', [2.4 * s, y, 5.5], [2.4, 2.4, 1.75], 1.7))]), NECK, ...THROAT,
    ...['L', 'R'].flatMap((n, i) => { const s = i ? -1 : 1; return [
        cone('torso', [1.5 * s, 43.4, -1.6], [11.5 * s, 39, -1], 3.7, 3.2), egg('torso', [5.8 * s, -1.5, -5], [6.4, 7.2, 6.4]),
        egg('arm' + n, [0.5 * s, -4.2, 0], [5, 7, 5.3], 2), cone('arm' + n, [0, -2.8, 0], [0, -20, 0], 3.4, 3), egg('arm' + n, [0, -11.6, 1.9], [3.2, 5.8, 3.2], 1.1), egg('arm' + n, [0.3 * s, -10.4, -1.9], [3.5, 6.8, 3.1], 1.1),
        cone('fore' + n, [0, 0, 0], [0, -20, 0], 3, 2.1), egg('fore' + n, [0.9 * s, -4.4, 0.9], [2.9, 6.4, 3.2], 1.2), egg('fore' + n, [-0.8 * s, -5.6, -0.8], [2.9, 6.6, 3], 1.2),
        ...wrist('hand' + n, s, 2.1, 1, 3.1), cone('thigh' + n, [0, 0, 0], [0, -32, 0], 7.2, 4.1), egg('thigh' + n, [2.8 * s, -15, 1.4], [4.6, 12.5, 5.6], 1.8), egg('thigh' + n, [0, -14, 3.9], [4, 12.5, 4.1], 1.6), egg('thigh' + n, [-2.7 * s, -23.4, 2], [2.9, 5.6, 3.7], 1.2),
        egg('thigh' + n, [0, -15, -3.2], [5.3, 12, 4.4], 2), egg('thigh' + n, [0, -3, -3], [6.2, 8, 6]),
        cone('shin' + n, [0, 0, 0], [0, -32, 0], 4.1, 2.6), egg('shin' + n, [-1.8 * s, -9.4, -2.4], [3, 7.8, 3.6], 1.1), egg('shin' + n, [1.8 * s, -8.4, -2.2], [2.9, 7.2, 3.4], 1.1), egg('shin' + n, [0.9 * s, -10, 0.9], [2.7, 9, 2.7], 1.6), egg('shin' + n, [0, 0.4, 2.1], [2.5, 2.9, 2.9], 1.1), cone('shin' + n, [0, -3, 3], [0, -7, 2.3], 1, 1.1, 1.2),
    ]; }),
];
// The left hand, hanging: the palm is to the body (x below 0), the thumb is ahead. Each finger has three parts and bends a little more in each.
const WRIST = cone('', [0, -0.9, 0], [0, -2, 0], 1.8, 1.8, 1.6); // inside the skin of the wrist
const PALM = [egg('', [0, -4.2, 0], [1.4, 4.9, 3]), cone('', [0, -7.4, -2.2], [0, -7.7, 2.2], 0.95, 1, 1), egg('', [-0.5, -3.6, 1.8], [1.15, 2.7, 1.5], 1), WRIST];
/** The same hand round a bar that lies along z, 2.3 before the palm and 6.6 from the wrist. */
const FIST = [...PALM, ...[-2.4, -0.82, 0.8, 2.4].flatMap((z, i) => [[0, -7.6], [-1.5, -9.6], [-3.9, -8.9], [-4.3, -6.7], [-3.3, -5.3]].map(([x, y]) => [x, y, z * 1.02]).flatMap((p, q, all) => q ? [cone('', all[q - 1], p, [0.76, 0.86, 0.88, 0.8][i], [0.74, 0.84, 0.86, 0.78][i], q > 1 ? 0.12 : 0.4)] : [])),
    cone('', [-0.5, -2.6, 2.3], [-2.3, -4.1, 4.1], 1.1, 0.95, 0.9), cone('', [-2.3, -4.1, 4.1], [-4.5, -6.3, 3.6], 0.92, 0.72, 0.15)];
/** How far the palm and the fingers are under the middle of the wrist, which is 2.6 over the floor. */
const UNDER = 2.4;
/**
 * The left hand, open and almost flat, so that it lies on a floor or a wall from its heel to the fingertips. heel and knuckles are half of its width there, palm is how far the knuckles are,
 * fingers are the length and the thickness from the little one to the first, and thumb is its thickness; thick is half of the thickness at the knuckles. The palm is flat and the thumb goes out to the side; a round palm
 * that is higher in the middle looks like a foot. A finger is thinner between its joints and toward its tip: one that is even looks like a sausage. chains are the joints of each finger, for marked.
 */
const openHand = ({ heel, knuckles, palm, thick: deep, fingers, thumb }) => {
    const roots = [-0.86, -0.29, 0.29, 0.86].map((side, i) => [deep - UNDER, -palm + [0.9, 0.2, 0, 0.25][i], side * knuckles]), splay = [-11, -3, 3, 9];
    const chains = fingers.map(([long, thick], i) => { const list = [[thick - UNDER, ...roots[i].slice(1)]], a = rad(splay[i]); let bend = 0; [0.46, 0.29, 0.25].forEach((part, q) => { const b = rad(bend += [1, 3, 3][q]); list.push(add(list[q], [-Math.sin(b), -Math.cos(b) * Math.cos(a), Math.cos(b) * Math.sin(a)], long * part)); }); return { points: list, thick }; });
    const first = { points: [[-0.95, -1.9, 0.6 * heel], [-1.3, -4.3, knuckles + 1.05], [-1.4, -6.1, knuckles + 2.1], [-1.4, -7.6, knuckles + 2.6]], thick: thumb, back: unit([0.85, 0.1, 0.5]) };
    const shapes = [WRIST, ...roots.map(p => cone('', [1.1 - UNDER + 0.3, -1.8, p[2] * heel / knuckles], p, 1.1, deep * 0.94, 1.3)), egg('', [-1.05, -3.1, 0.62 * heel], [1.15, 2.6, 1.5], 1), egg('', [-0.95, -3.2, -0.66 * heel], [1.15, 2.7, 1.3], 1),
        ...chains.flatMap(({ points: p, thick: w }, i) => [egg('', add(roots[i], [deep * 0.3, 0.1, 0]), [deep * 0.84, 0.8, 0.66 * w / 0.8], 0.7), ...finger(p[0], p[1], w, 0.86 * w, 0.97 * w, 0.5), ...finger(p[1], p[2], 0.95 * w, 0.8 * w, 0.86 * w, 0.16), cone('', p[2], p[3], 0.84 * w, 0.68 * w, 0.16)]),
        cone('', first.points[0], first.points[1], 1.25 * thumb, 0.98 * thumb, 1.1), ...finger(first.points[1], first.points[2], 0.96 * thumb, 0.84 * thumb, 0.97 * thumb, 0.2), cone('', first.points[2], first.points[3], 0.95 * thumb, 0.74 * thumb, 0.16)];
    return { shapes, chains: [...chains, first] };
};
/** One part of a finger, thinner in its middle than at the joints. */
const finger = (a, b, from, middle, to, k) => { const m = a.map((v, i) => (v + b[i]) / 2); return [cone('', a, m, from, middle, k), cone('', m, b, middle, to, 0.3)]; };
/** What the shader needs to draw the skin of a hand: how far along its finger each point is (0 the knuckle, 1 and 2 the joints, 3 near the tip), how far across it, and how much it looks to the back of the hand. */
function marked(g, chains) {
    const out = new Float32Array(g.points.length), at = [0, 0, 0];
    for (let i = 0; i < out.length; i += 3) {
        for (let q = 0; q < 3; q++) at[q] = g.points[i + q];
        let best = 1e9;
        for (const { points, thick, back, steps = [0, 1, 2, 3] } of chains) for (let q = 1; q < points.length; q++) {
            const d = sub(points[q], points[q - 1]), long = Math.sqrt(dot(d, d)), way = unit(d), from = sub(at, points[q - 1]), t = dot(from, way) / long, k = clamp(t, q === 1 ? -9 : 0, q === points.length - 1 ? 9 : 1), off = add(from, d, -clamp(k, 0, 1)), far = Math.sqrt(dot(off, off)) - thick;
            if (far >= best) continue;
            best = far; const up = unit(back ? add(back, way, -dot(back, way)) : [-way[1], way[0], 0]), side = cross(way, up);
            out[i] = steps[q - 1] + k * (steps[q] - steps[q - 1]); out[i + 1] = dot(from, side) / thick; out[i + 2] = g.normals[i] * up[0] + g.normals[i + 1] * up[1] + g.normals[i + 2] * up[2];
        }
    }
    return { ...g, made: out };
}
/** The same for the closed hand. */
const CLOSED = [-2.4, -0.82, 0.8, 2.4].map((z, i) => ({ points: [[0, -7.6], [-1.5, -9.6], [-3.9, -8.9], [-4.3, -6.7], [-3.3, -5.3]].map(([x, y]) => [x, y, z * 1.02]), thick: [0.76, 0.86, 0.88, 0.8][i], steps: [0, 1, 1.5, 2, 3] })).concat({ points: [[-0.5, -2.6, 2.3], [-2.3, -4.1, 4.1], [-4.5, -6.3, 3.6]], thick: 0.92, back: unit([0.3, -0.6, 0.75]), steps: [0, 1.6, 3] });
// The left shoe: x goes outward, and the big toe is on the inner side.
const SHOE = [egg('', [0, -2.8, -2.4], [3, 4.6, 3.5]), cone('', [0, -2, 0.6], [-0.2, -4, 7.5], 3, 2.8), egg('', [-0.4, -4.7, 10.2], [3.6, 2.6, 5]), cone('', [0, -1, -1], [0, 2, -1], 3.1, 3.2, 1.6), cone('', [0, 1.1, 2.3], [-0.2, -1.5, 6], 1.3, 1.3, 1)];
const SOLE = [cone('', [0, -5.8, -2.6], [0.1, -5.8, 2.5], 3.6, 3.2), cone('', [0.1, -5.8, 2.5], [-0.3, -5.8, 9], 3.2, 4), egg('', [-0.5, -5.8, 10.8], [3.9, 3.6, 5.2])];
const SOCK = [cone('', [0, 0, -0.5], [0, 4.4, 0.9], 3.2, 3.2)];
/** The part of the sock that goes with the leg when the knee goes forward: in the frame of the shin, whose ankle is at y = -32. */
const CUFF = [cone('', [0, -32.4, 0], [0, -26, 0], 3.25, 3.25), cone('', [0, -27.9, 0], [0, -27.5, 0], 3.45, 3.45, 0.4)];
/** Laces, lying on the shoe. */
const laces = () => { const S = place(SHOE, null), top = (x, z) => { let y = 3; while (y > -6 && SHOE.reduce((d, q, i) => join(d, distance(S, i * SIZE, x, y, z), q.k ?? 1.6), 1e3) > 0) y -= 0.04; return [x, y + 0.08, z]; };
    return [2.9, 4.2, 5.5, 6.8].flatMap((z, i) => [-1, -0.33, 0.33].map(u => { const w = 1.7 + 0.1 * i, side = i % 2 ? 0.5 : -0.5; return cone('', top(u * w, z + side * u), top((u + 0.667) * w, z + side * (u + 0.667)), 0.27, 0.27); })); };
const cut = s => ({ ...s, cut: true }), EYE = [2.55, 0.35, 5.15];
const HEAD = [egg('', [0, 3, -1.2], [6.7, 7.8, 8.2]), egg('', [0, -4.6, 4.4], [3.1, 2.7, 2.6], 3), egg('', [0, -1.6, 2.2], [5.2, 6, 5]), egg('', [0, -7.5, 4.7], [2.05, 1.5, 1.75], 2.4), cone('', [0, 1.5, 6.4], [0, -2, 8], 0.6, 0.8, 1), egg('', [0, -2.15, 8.2], [0.92, 0.78, 0.92], 0.6),
    ...both(s => [cone('', [3.55 * s, -5.6, -0.2], [1.4 * s, -7.5, 4.2], 1.35, 1.4, 3), cone('', [4.35 * s, -1.4, -0.9], [3.55 * s, -5.6, -0.2], 1.3, 1.35, 3), egg('', [3.1 * s, -2.3, 3.8], [2.1, 2.1, 2.1], 3), cone('', [0.9 * s, 2.1, 6.35], [4.1 * s, 2.2, 4.7], 0.75, 0.7, 1.1), egg('', [1.08 * s, -2.6, 7.1], [0.6, 0.66, 0.95], 0.4),
        cut(egg('', [2.55 * s, 0.35, 7], [1.9, 1.05, 1.5], 1.2)), cut(egg('', [0.62 * s, -3.05, 7.85], [0.35, 0.55, 0.62], 0.15))]), cone('', [0, -2.85, 7], [0, -2.72, 8.3], 0.28, 0.3, 0.3)];
/** How far inside the hair a point of the head is (below 0: skin). The line goes over the forehead, down a sideburn, round the ear and to the neck. */
function hairAt(x, y, z) {
    const low = z => 5.9 + 0.35 * smooth(5.4, 4, z) - 2 * smooth(4.2, 2.7, z) - 3.9 * smooth(2.7, 2, z) + 1.9 * smooth(0.9, 0.2, z) - 4.2 * smooth(-1.9, -3, z) - 2.6 * smooth(-3, -6.5, z);
    const slope = (low(z + 0.1) - low(z - 0.1)) / 0.2; const over = y - low(z); return Math.max(over / Math.sqrt(1 + slope * slope), over - 3.5);
}
/** Short at the sides, longer above and a little up at the front; under the skin where there is no hair. */
const hairThick = (x, y, z) => { const h = hairAt(x, y, z), top = smooth(3, 8, y); return -0.1 + smooth(0, 0.5, h) * 0.16 + smooth(0.1, 2.2, h) * (top * (0.8 + 0.45 * smooth(0, 6, z)) + top * 0.13 * Math.sin(2.7 * x + 1.4 * Math.sin(0.8 * z + 1))); };
/** The locks above the forehead: up, ahead and over to one side, each a little different, and one that fell down. */
const LOCKS = [[-3.7, 0, 0], [-2.2, 0.7, 0.4], [-0.6, 1.1, 0.7], [1, 0.9, 0.6], [2.6, 0.3, 0.2]].flatMap(([x, up, out]) => { const a = [x - 0.3, 9.2 + up * 0.3, 2.6], m = [x + 0.3, 9.1 + up * 0.6, 4.7 + out * 0.5], e = [x + 1.1, 8.8 + up * 0.6, 5.9 + out * 0.5], t = [x + 1.8, 8 + up * 0.6, 6.3 + out * 0.5]; return [cone('', a, m, 1.35, 1.15, 1.6), cone('', m, e, 1.15, 0.8, 0.5), cone('', e, t, 0.8, 0.22, 0.3)]; })
    .concat([cone('', [-1.4, 8.6, 5.6], [-2.4, 7.3, 6.45], 0.7, 0.45, 0.6), cone('', [-2.4, 7.3, 6.45], [-2.9, 5.7, 6.45], 0.45, 0.12, 0.3)]);
const locksAt = LOCKS => { const S = place(LOCKS, null); return (d, x, y, z) => { if (z > -1.5) LOCKS.forEach((q, i) => { d = join(d, distance(S, i * SIZE, x, y, z), q.k); }); return d; }; };
/** The left ear: a plate, a hollow, the rim round it, the inner fold, the small flap in front and the lobe. */
const EAR = (() => {
    const at = (a, ry, rz, x) => { const y = ry * Math.sin(a), z = -1 - rz * Math.cos(a); return [x, y - 0.05, z - 0.16 * y]; }, arc = (from, to, n, f, r, k) => Array.from({ length: n }, (_, i) => cone('', f(lerp(from, to, i / n)), f(lerp(from, to, (i + 1) / n)), r, r, k));
    return [egg('', [6.45, -0.1, -0.95], [0.6, 2.15, 1.35], 0.4), egg('', [6.75, -2.25, -0.35], [0.36, 0.7, 0.62], 0.5), cut(egg('', [7.25, -0.45, -0.65], [0.75, 1.15, 0.8], 0.35)),
        ...arc(2.75, -0.95, 12, a => at(a, 2.3, 1.45, 6.75 + 0.35 * Math.cos(a / 1.6)), 0.31, 0.03), ...arc(1.15, -0.9, 6, a => at(a, 1.4, 0.7, 6.8), 0.27, 0.14), egg('', [6.75, -0.55, 0.3], [0.38, 0.5, 0.36], 0.3)];
})();
const EYES = both(s => [egg('', [EYE[0] * s, EYE[1], EYE[2]], [1.2, 1.2, 1.2])]), LIDS = both(s => [egg('', [EYE[0] * s, EYE[1], EYE[2]], [1.36, 1.36, 1.36])]);
/** How high the edge of the upper (1) or the lower (-1) lid is; the outer corner is a little higher. */
const lid = (x, side, open = 1) => { const u = (x - EYE[0]) / 1.2; return EYE[1] - 0.08 + 0.08 * u + (side > 0 ? 0.5 * open : -0.4) * Math.max(0, 1 - u * u); };
/** The skin over the eye, open like an almond. */
const almond = open => (d, x, y, z) => { return z > EYE[2] ? Math.max(d, Math.min(lid(Math.abs(x), 1, open) - y, y - lid(Math.abs(x), -1))) : d; };

/**
 * What makes one figure: the shoulders from the middle, the shapes of the body and the head (neck and throat are those that end at the head, wherever it is), the hair, the lips and the clothes.
 * hand is the size of a closed hand, and flat is the shape of an open one: that of a man is wider, with thicker fingers.
 * shirt: its lower edge, the height and the size of the neckline, the middle (x, y) and the size (x, y) of the armhole, and how far to the side it goes at the chest. pec is the height and the size of the marked muscle of the chest. shorts gives how far inside them a point is.
 */
export const MAN = {
    name: 'man', shoulders: 14, body: BODY, neck: NECK, throat: THROAT, head: HEAD, hairAt, hairThick, locks: LOCKS, hand: 1, flat: { heel: 2.6, knuckles: 3.15, palm: 6.9, thick: 1.15, fingers: [[4.5, 0.68], [5.7, 0.77], [6.2, 0.8], [5.5, 0.79]], thumb: 0.92 }, foot: 1, more: () => [],
    pec: [31.8, 6], upper: [[0, -4.88], [0.5, -4.78], [1.2, -4.92], [2.2, -5.02]], lower: [[0, -5.66], [0.8, -5.6], [1.5, -5.38], [2.2, -5.06]], lash: 0.09, open: 1,
    shirt: [1.6, 45.3, 6.4, 15, 35, 5.4, 10.5, 14.6], shorts: (torso, thigh) => Math.min(3.5 - torso[1], thigh[1] + 20), cloth: thigh => lerp(0.7, 1.5, smooth(-6, -20, thigh[1])),
};
/** How far inside the shirt a point of the standing body is. The same is in view3d.js, for a sharp edge. */
const shirtAt = (S, [x, y, z]) => Math.min(y - S[0], Math.hypot(x, 0.8 * Math.min(0, y - S[1] + clamp(z, -3, 0)), (z - 1.6) * 0.2) - S[2], (Math.hypot((Math.abs(x) - S[3]) / S[5], (y - S[4]) / S[6]) - 1) * S[5], S[7] - Math.abs(x) + Math.max(0, 22 - y));

const HERE = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const toWorld = (f, p) => add(add(add(f.o, f.x, p[0]), f.y, p[1]), f.z, p[2]), inBone = (f, p) => { const d = sub(p, f.o); return [dot(d, f.x), dot(d, f.y), dot(d, f.z)]; };

// 18 numbers for each shape where it is now. A cone: 0, a, b - a, 1 / length squared, ra, rb - ra. An egg: 1, middle, three axes divided by their radii, the radii. The one before the last is k.
/** The back bends in three parts: the pelvis (torso), the waist and the chest. Each shape goes with the part at its height, and a movement without them has a straight back. */
const partAt = y => y < 8 ? 'torso' : y < 20 ? 'waist' : 'chest';
export const spine = shapes => { for (const s of shapes) if (s.bone === 'torso') { s.bone = partAt(s.a[1]); if (s.b) s.to = partAt(s.b[1]); } return shapes; };
const frameOf = (bones, name) => bones[name] ?? bones.torso;
const SIZE = 18, K = 3.2, KEYS = 15;
function place(shapes, bones, out = new Float64Array(shapes.length * SIZE)) {
    shapes.forEach((s, i) => {
        const f = s.bone ? frameOf(bones, s.bone) : HERE, a = toWorld(f, s.a); let n = i * SIZE;
        if (s.r) { out[n++] = 1; for (const v of [a, f.x.map(v => v / s.r[0]), f.y.map(v => v / s.r[1]), f.z.map(v => v / s.r[2]), s.r]) for (const x of v) out[n++] = x; }
        else { const d = sub(toWorld(s.to ? frameOf(bones, s.to) : f, s.b), a); for (const x of [0, ...a, ...d, 1 / dot(d, d), s.ra, s.rb - s.ra]) out[n++] = x; }
        out[i * SIZE + 16] = s.k ?? K;
    });
    return out;
}
let gx = 0, gy = 0, gz = 0; // the direction away from the shape, of the last distance
function distance(S, n, x, y, z) {
    const px = x - S[n + 1], py = y - S[n + 2], pz = z - S[n + 3];
    if (S[n] === 0) {
        const bx = S[n + 4], by = S[n + 5], bz = S[n + 6], q = (px * bx + py * by + pz * bz) * S[n + 7], h = q < 0 ? 0 : q > 1 ? 1 : q;
        const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, w = q > 0 && q < 1 ? S[n + 9] * S[n + 7] : 0;
        gx = dx / l - bx * w; gy = dy / l - by * w; gz = dz / l - bz * w;
        return l - S[n + 8] - S[n + 9] * h;
    }
    const u = px * S[n + 4] + py * S[n + 5] + pz * S[n + 6], v = px * S[n + 7] + py * S[n + 8] + pz * S[n + 9], w = px * S[n + 10] + py * S[n + 11] + pz * S[n + 12];
    const k = Math.sqrt(u * u + v * v + w * w), a = u / S[n + 13], b = v / S[n + 14], c = w / S[n + 15], l = Math.sqrt(a * a + b * b + c * c) || 1e-6;
    const ex = S[n + 4] * u + S[n + 7] * v + S[n + 10] * w, ey = S[n + 5] * u + S[n + 8] * v + S[n + 11] * w, ez = S[n + 6] * u + S[n + 9] * v + S[n + 12] * w;
    gx = ex / l; gy = ey / l; gz = ez / l;
    return k < 1e-4 ? -Math.min(S[n + 13], S[n + 14], S[n + 15]) : k * (k - 1) / l;
}
const join = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };

/** The surface where the shapes, joined softly, are zero ("surface nets": one point in each cell that the surface goes through). Each shape is counted only near it. */
function surface(shapes, bones, k, cell, min, max, change) {
    const [nx, ny, nz] = min.map((m, i) => Math.ceil((max[i] - m) / cell) + 1), layer = nx * ny, values = new Float32Array(layer * nz).fill(1e3), S = place(shapes, bones), margin = k + 2 * cell + 1;
    shapes.forEach((s, q) => {
        const f = s.bone ? frameOf(bones, s.bone) : HERE, a = toWorld(f, s.a), b = s.b ? toWorld(s.to ? frameOf(bones, s.to) : f, s.b) : a, soft = s.k ?? k;
        const [lo, hi] = [-1, 1].map(side => min.map((m, i) => { const r = s.r ? Math.hypot(f.x[i] * s.r[0], f.y[i] * s.r[1], f.z[i] * s.r[2]) : Math.max(s.ra, s.rb), end = side < 0 ? Math.min(a[i], b[i]) - r - margin : Math.max(a[i], b[i]) + r + margin; return clamp(Math.round((end - m) / cell), 0, [nx, ny, nz][i] - 1); }));
        for (let c = lo[2]; c <= hi[2]; c++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0], n = i + nx * (j + ny * c); i <= hi[0]; i++, n++) { const d = distance(S, q * SIZE, min[0] + i * cell, min[1] + j * cell, min[2] + c * cell); values[n] = s.cut ? -join(-values[n], d, soft) : join(values[n], d, soft); }
    });
    if (change) for (let c = 0, n = 0; c < nz; c++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) values[n] = change(values[n], min[0] + i * cell, min[1] + j * cell, min[2] + c * cell);
    const ids = new Int32Array(layer * nz).fill(-1), points = [], index = [], step = [1, nx, layer];
    for (let c = 0; c < nz - 1; c++) for (let j = 0; j < ny - 1; j++) for (let i = 0, n = nx * (j + ny * c); i < nx - 1; i++, n++) {
        const first = values[n] < 0;
        if ((values[n + 1] < 0) === first && (values[n + nx] < 0) === first && (values[n + nx + 1] < 0) === first && (values[n + layer] < 0) === first && (values[n + layer + 1] < 0) === first && (values[n + layer + nx] < 0) === first && (values[n + layer + nx + 1] < 0) === first) continue;
        let count = 0; const s = [0, 0, 0];
        for (let axis = 0; axis < 3; axis++) for (let e = 0; e < 4; e++) {
            const p = (axis + 1) % 3, q = (axis + 2) % 3, u = e & 1, v = e >> 1, from = n + u * step[p] + v * step[q], a = values[from], b = values[from + step[axis]];
            if ((a < 0) !== (b < 0)) { s[axis] += a / (a - b); s[p] += u; s[q] += v; count++; }
        }
        ids[n] = points.length / 3; points.push(min[0] + (i + s[0] / count) * cell, min[1] + (j + s[1] / count) * cell, min[2] + (c + s[2] / count) * cell);
    }
    for (let c = 1; c < nz - 1; c++) for (let j = 1; j < ny - 1; j++) for (let i = 1, n = 1 + nx * (j + ny * c); i < nx - 1; i++, n++) for (let axis = 0; axis < 3; axis++) {
        const a = values[n] < 0; if (a === values[n + step[axis]] < 0) continue;
        const u = step[(axis + 1) % 3], v = step[(axis + 2) % 3], p = ids[n - u - v], q = ids[n - v], r = ids[n], t = ids[n - u];
        a ? index.push(p, q, r, p, r, t) : index.push(p, r, q, p, t, r);
    }
    return { points: new Float32Array(points), index: new Uint16Array(index) };
}

/** How far ahead the skin of the face is here, so that the lips lie on it. */
function onFace(HEAD, x, y, into) {
    const S = place(HEAD, null), field = z => HEAD.reduce((d, s, q) => { const e = distance(S, q * SIZE, x, y, z), k = s.k ?? 2; return s.cut ? -join(-d, e, k) : join(d, e, k); }, 1e3);
    let z = 10; while (z > 0 && field(z) > 0) z -= 0.1; for (let i = 0, step = 0.05; i < 7; i++, step /= 2) z += field(z) > 0 ? -step : step; return [x, y, z - into];
}
const line = (head, s, points, ra, rb, into) => points.slice(1).map((p, i) => cone('', onFace(head, points[i][0] * s, points[i][1], into), onFace(head, p[0] * s, p[1], into), lerp(ra, rb, i / (points.length - 1)), lerp(ra, rb, (i + 1) / (points.length - 1))));
const lips = who => both(s => [...line(who.head, s, who.upper, 0.32, 0.16, 0.08), ...line(who.head, s, who.lower, 0.4, 0.16, 0.14)]);
const along = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** A dark line along the upper lid. */
const lashes = (thick, open) => both(s => { const p = along(8, t => { const x = EYE[0] + lerp(-1.12, 1.15, t), y = lid(x, 1, open), r = 1.33; return [x * s, y, EYE[2] + Math.sqrt(Math.max(0, r * r - (x - EYE[0]) ** 2 - (y - EYE[1]) ** 2))]; }); return p.slice(1).map((q, i) => cone('', p[i], q, thick, thick)); });

/** A part that doesn't bend, in the frame of its bone. The normals are those of the triangles round each point. */
export function solid(shapes, k, cell, min, max, change) {
    const { points, index } = surface(shapes, null, k, cell, min, max, change), normals = new Float32Array(points.length), at = i => points.subarray(3 * i, 3 * i + 3);
    for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i], index[i + 1], index[i + 2]], n = cross(sub(at(b), at(a)), sub(at(c), at(a))); for (const p of [a, b, c]) for (let q = 0; q < 3; q++) normals[3 * p + q] += n[q]; }
    for (let i = 0; i < normals.length; i += 3) normals.set(unit(normals.subarray(i, i + 3)), i);
    return { points, normals, index };
}
const sized = (g, by) => by === 1 ? g : { ...g, points: g.points.map(v => v * by) };
const mirrored = g => ({ ...g, points: g.points.map((v, i) => i % 3 ? v : -v), normals: g.normals.map((v, i) => i % 3 ? v : -v), index: g.index.slice().reverse() });

/** The parts that don't bend: bone, look and shape. */
export function parts(who = MAN) {
    const { head: HEAD, hairAt, hairThick } = who, narrow = q => q === WRIST && who.wrist ? { ...q, ra: who.wrist, rb: who.wrist } : q, { shapes, chains } = openHand(who.flat), fist = sized(marked(solid(FIST.map(narrow), 0.9, 0.24, [-6, -16.5, -4.5], [3, 4.5, 6.5]), CLOSED), who.hand), hand = marked(solid(shapes.map(narrow), 0.9, 0.2, [-5, -16, -6.5], [3, 3, 9]), chains), shoe = [
        ['shoe', solid(SHOE, 1.6, 0.4, [-5, -7.5, -7.5], [5, 3.5, 17], (d, x, y, z) => Math.max(d, -6 - y, y - 1.1 - 0.9 * smooth(-1, -4, z) - 1.2 * smooth(1, 3, z)))],
        ['sole', solid(SOLE, 1.5, 0.35, [-5.5, -8, -8], [5.5, -3.5, 17.5], (d, x, y, z) => Math.max(d, -7 + 0.9 * smooth(10.5, 16.5, z) - y, y + 5.1 - 0.7 * smooth(4, -4, z) - 0.6 * smooth(11, 16, z)))],
        ['sock', solid(SOCK, 0.5, 0.4, [-4, -1, -5], [4, 5, 5.5], (d, x, y) => Math.max(d, y - 1.9))], ['sock', solid(laces(), 0.1, 0.17, [-3, -5, 1.5], [3, 3, 8.5])]].map(([look, g]) => [look, sized(g, who.foot)]);
    const locks = locksAt(who.locks), ear = solid(EAR, 0.3, 0.15, [5.4, -3.6, -3.4], [8, 3, 1.4]), face = solid(HEAD, 2, 0.28, [-9.5, -11.5, -11], [9.5, 12, 10.5]);
    face.made = face.points.map((_, i, p) => i % 3 ? 0 : hairAt(p[i], p[i + 1], p[i + 2]));
    const cuff = solid(CUFF, 0.4, 0.3, [-4.5, -37, -4.5], [4.5, -25, 4.5], (d, x, y) => Math.max(d, y + 27.2));
    return [['shinL', 'sock', cuff], ['shinR', 'sock', cuff], ['head', 'face', face], ['head', 'skin', solid(LIDS, 0.01, 0.13, [-4.3, -1.3, 4.8], [4.3, 2, 7.1], almond(who.open))], ['head', 'eye', solid(EYES, 0.01, 0.2, [-4.2, -1.2, 4.2], [4.2, 1.9, 7])],
        ['head', 'hair', solid(HEAD, 2, 0.28, [-9, -7, -11.5], [9, 15, 11], (d, x, y, z) => locks(d - hairThick(x, y, z), x, y, z))], ['head', 'skin', ear], ['head', 'skin', mirrored(ear)],
        ['head', 'lash', solid(lashes(who.lash, who.open), 0.05, 0.09, [-4.2, 0, 4.8], [4.2, 1.3, 6.9])], ['head', 'mouth', solid(lips(who), 0.12, 0.1, [-3.2, -6.9, 4], [3.2, -3.6, 8.6])],
        ['handL', 'hand', hand], ['handR', 'hand', mirrored(hand)], ['fistL', 'fist', fist], ['fistR', 'fist', mirrored(fist)], ...shoe.flatMap(([look, g]) => [['footL', look, g], ['footR', look, mirrored(g)]]), ...who.more()];
}

/**
 * Where each muscle is, by the names of Muscles.cs: from 0 to 1 at a point of the standing body. at gives the point in the frames of the torso (t), the arm (a), the forearm (f),
 * the thigh (l) and the shin (c) of its side, how far it is to the side (wide) and whose it is (of). The fronts of the thighs, the buttocks, the belly and its sides are drawn finer, in view3d.js.
 */
const oval = (a, b) => smooth(1.05, 0.7, Math.hypot(a, b));
const REGIONS = {
    chest: ({ t, wide, of }, { pec: [high, size] }) => of === 'fore' ? 0 : smooth(0.5, 3, t[2]) * oval((wide - 5.8) / 6.6, (t[1] - high) / size),
    shoulders: ({ a, of }) => of === 'arm' ? smooth(-10.5, -7, a[1]) : 0,
    backarm: ({ a, of }) => of === 'arm' ? smooth(0.6, -1, a[2]) * smooth(-4, -7.5, a[1]) * smooth(-19.5, -16, a[1]) : 0,
    frontarm: ({ a, of }) => of === 'arm' ? smooth(-0.4, 1.2, a[2]) * smooth(-5, -8.5, a[1]) * smooth(-18.5, -15.5, a[1]) : 0,
    forearm: ({ f, of }) => of === 'fore' ? smooth(-1, -3, f[1]) * smooth(-14, -9, f[1]) : 0,
    upperback: ({ t, wide, of }) => of === 'torso' ? smooth(-0.5, -3, t[2]) * smooth(17, 22, t[1]) * smooth(41, 37, t[1]) * smooth(14, 11, wide) : 0,
    lowerback: ({ t, wide, of }) => of === 'torso' ? smooth(-1, -3.5, t[2]) * smooth(3.5, 6, t[1]) * smooth(18, 14, t[1]) * smooth(6.5, 4.5, wide) : 0,
    thighback: ({ l, of }) => of === 'thigh' ? smooth(-0.5, -3, l[2]) * smooth(-9, -12, l[1]) * smooth(-29, -25, l[1]) : 0,
    innerthigh: ({ l, of, s }) => of === 'thigh' ? smooth(-1.5, -4, l[0] * s) * smooth(-4, -7, l[1]) * smooth(-24, -19, l[1]) : 0,
    hipside: ({ t, wide, of }) => of === 'torso' || of === 'thigh' ? smooth(8.5, 10.5, wide) * oval((t[1] + 0.5) / 7, (t[2] + 1) / 6) : 0,
    hipfront: ({ t, wide }) => smooth(2, 4.5, t[2]) * oval((wide - 6.5) / 4.5, (t[1] + 2) / 5),
    calves: ({ c, of }) => of === 'shin' ? smooth(-0.3, -2.2, c[2]) * smooth(-2, -5, c[1]) * smooth(-19, -14.5, c[1]) : 0,
};

/** The soft body: its points in rest and what each is made of. It is the same for every movement. */
export class Body {
    constructor(who = MAN) {
        this.who = who;
        const BODY = spine(who.body), rest = this.neck(squat(0, who.shoulders, true)), { points, index } = surface(BODY, rest, K, 1.1, [-56, 4, -17], [56, 129, 17]), count = this.count = points.length / 3;
        const names = this.names = [...new Set(BODY.map(p => p.bone))], S = place(BODY, rest), ds = new Float64Array(BODY.length), owner = BODY.map(b => names.indexOf(b.bone)), nears = [], pulls = [];
        this.index = index; this.where = []; this.fibre = new Float32Array(3 * count); this.made = new Float32Array(3 * count); this.place = new Float32Array(4 * count); this.thick = new Float32Array(count); this.nearAt = new Uint32Array(count + 1); this.pullAt = new Uint32Array(count + 1);
        for (let i = 0; i < count; i++) {
            const p = [points[3 * i], points[3 * i + 1], points[3 * i + 2]], torso = inBone(rest.torso, p), free = smooth(6, 0, torso[1]), least = new Array(names.length).fill(1e3);
            for (let j = 0; j < BODY.length; j++) {
                const d = ds[j] = distance(S, j * SIZE, ...p); least[owner[j]] = Math.min(least[owner[j]], d);
                if (d < 11) { const far = 14 * smooth(4, 11, d) + (BODY[j].bone.startsWith('thigh') ? 14 * (1 - free) : 0); if (far < 14) nears.push(j * SIZE, far); }
            }
            const w = least.map((d, j) => (names[j].startsWith('thigh') ? free : 1) * Math.exp(-0.9 * d)), sum = w.reduce((a, b) => a + b);
            w.forEach((x, j) => { if (x / sum > 0.01) pulls.push(j, x / sum, ...inBone(frameOf(rest, names[j]), p)); });
            this.nearAt[i + 1] = nears.length; this.pullAt[i + 1] = pulls.length;
            const side = p[0] > 0 ? 'L' : 'R', thigh = inBone(rest['thigh' + side], p);
            const wide = Math.abs(torso[0]), shirt = shirtAt(who.shirt, torso), shorts = who.shorts(torso, thigh, inBone(rest['shin' + side], p));
            this.thick[i] = lerp(0.35, 1.1, smooth(11, 4, torso[1])) * smooth(-1.4, 1.4, shirt) + smooth(0, 0.9, shorts) * who.cloth(thigh) * lerp(0.25, 1, smooth(3.5, -5, torso[1]));
            const front = smooth(-1, 4, thigh[2]) * smooth(-29, -22, thigh[1]) * smooth(1, -7, thigh[1]), seat = smooth(-3, -7, torso[2]) * smooth(-11, -6, torso[1]) * smooth(6, 1, torso[1]) * smooth(0, 2.5, Math.abs(p[0]));
            const of = names[least.indexOf(Math.min(...least))].replace(/[LR]$/, '').replace(/waist|chest/, 'torso'), arm = inBone(rest['arm' + side], p), fore = inBone(rest['fore' + side], p);
            this.where.push({ t: torso, a: arm, f: fore, l: thigh, c: inBone(rest['shin' + side], p), wide, of, s: p[0] > 0 ? 1 : -1 });
            // Where it is on the standing body, and how much it is in the fold of the armpit. A hand is as low as the hem of the shirt, and is not part of it.
            this.place.set([torso[0], of === 'hand' || of === 'fore' ? Math.max(12, torso[1]) : torso[1], torso[2], smooth(2.8, 0, Math.abs(least[names.indexOf('arm' + side)] - Math.min(...['torso', 'waist', 'chest'].map(n => least[names.indexOf(n)])))) * smooth(-2.5, -6, arm[1])], 4 * i);
            // Across and along the fibres of the muscle, and how far to the side in the belly.
            this.fibre.set(shirt > -0.5 ? [Math.atan2(torso[0], torso[2]) * 9, torso[1], torso[0]] : of === 'arm' || of === 'fore' ? [Math.atan2(arm[0], arm[2]) * 3.4, (of === 'arm' ? arm : fore)[1], 0] : seat > front ? [torso[1] * 0.75 + wide * 0.65, wide * 0.75 - torso[1] * 0.65, 0] : [Math.atan2(thigh[0], thigh[2]) * 6.5, thigh[1], 0], 3 * i);
            // For the muscles that are marked: in the shirt how far ahead the point is, and elsewhere the front of the thigh above 0 and the buttocks below it.
            this.made.set([shirt, shorts, shirt > -0.5 ? torso[2] : front - seat], 3 * i);
        }
        this.nears = new Float64Array(nears); this.pulls = new Float64Array(pulls); this.S = S;
    }
    /** How much each point is of the muscles with these names. */
    marks(names) { const regions = names.map(n => REGIONS[n]).filter(r => r); return Float32Array.from(this.where, at => Math.min(1, regions.reduce((most, r) => Math.max(most, r(at, this.who)), 0))); }

    neck(bones) {
        const at = p => inBone(frameOf(bones, 'chest'), toWorld(bones.head, p));
        this.who.neck.b = at([0, -4, -0.6]); this.who.throat.forEach((m, i) => { m.b = at([i ? -3.4 : 3.4, -3.6, -1.6]); });
        return bones;
    }

    /** The points and the normals in this pose: pulled by the bones, and then moved to the surface of the shapes. */
    fit(bones) {
        const { nears, nearAt, pulls, pullAt, thick, count } = this, S = place(this.who.body, this.neck(bones), this.S), F = this.names.map(n => { const f = frameOf(bones, n); return [...f.o, ...f.x, ...f.y, ...f.z]; }), at = new Float32Array(3 * count), normals = new Float32Array(3 * count);
        for (let i = 0; i < count; i++) {
            let x = 0, y = 0, z = 0, X = 0, Y = 0, Z = 0;
            for (let q = pullAt[i]; q < pullAt[i + 1]; q += 5) {
                const f = F[pulls[q]], w = pulls[q + 1], a = pulls[q + 2], b = pulls[q + 3], c = pulls[q + 4];
                x += w * (f[0] + f[3] * a + f[6] * b + f[9] * c); y += w * (f[1] + f[4] * a + f[7] * b + f[10] * c); z += w * (f[2] + f[5] * a + f[8] * b + f[11] * c);
            }
            for (let step = 0; step < 4; step++) {
                let d = 1e3; X = Y = Z = 0;
                for (let q = nearAt[i]; q < nearAt[i + 1]; q += 2) {
                    const k = S[nears[q] + 16], e = distance(S, nears[q], x, y, z) + nears[q + 1], h = Math.max(k - Math.abs(d - e), 0) / k, own = e < d ? 1 - h / 2 : h / 2;
                    d = Math.min(d, e) - h * h * k / 4; X += (gx - X) * own; Y += (gy - Y) * own; Z += (gz - Z) * own;
                }
                const g = Math.sqrt(X * X + Y * Y + Z * Z) || 1; X /= g; Y /= g; Z /= g;
                if (step === 3) break;
                const move = clamp((d - thick[i]) / Math.max(0.5, g), -3, 3); x -= X * move; y -= Y * move; z -= Z * move;
            }
            at[3 * i] = x; at[3 * i + 1] = y; at[3 * i + 2] = z; normals[3 * i] = X; normals[3 * i + 1] = Y; normals[3 * i + 2] = Z;
        }
        return { at, normals };
    }
}

/** A body in one movement. Each of its poses is worked out when it is first needed. */
export class Figure {
    constructor(movement, body = new Body()) { this.movement = movement; this.count = movement.keys ?? KEYS; this.body = body; this.keys = []; this.points = new Float32Array(3 * body.count); this.normals = new Float32Array(3 * body.count); }
    key(i) { return this.keys[i] ??= this.body.fit(this.movement(i / (this.count - 1), this.body.who.shoulders)); }
    /** Works out one more pose; false when all are ready. */
    prepare() { for (let i = 0; i < this.count; i++) if (!this.keys[i]) { this.key(i); return true; } return false; }
    pose(t) {
        t = clamp(t, 0, 1); const s = t * (this.count - 1), i = Math.min(this.count - 2, Math.floor(s)), k = s - i, a = this.key(i), b = this.key(i + 1), { points, normals } = this;
        for (let j = 0; j < points.length; j++) { points[j] = a.at[j] + (b.at[j] - a.at[j]) * k; normals[j] = a.normals[j] + (b.normals[j] - a.normals[j]) * k; }
        this.bones = this.movement(t, this.body.who.shoulders);
    }
}
