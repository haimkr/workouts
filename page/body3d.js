// A person made of soft shapes, worked out here from a short list and not loaded. The surface is built once, standing with the arms away from the body,
// and fitted to the shapes again in each pose, so that knees and hips stay full when they bend.
// Coordinates: x to the person's left, y up, z ahead. The floor is y = 0. A movement is a function from 0..1 to the frames of the bones.
const rad = d => d * Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const THIGH = 32, SHIN = 32, TORSO = 40, ARM = 20, FORE = 20;

function joint(a, b, first, second, toward) {
    const d = sub(b, a), length = clamp(Math.sqrt(dot(d, d)), 1, first + second), u = unit(d), along = (first * first - second * second + length * length) / (2 * length);
    return add(add(a, u, along), unit(add(toward, u, -dot(toward, u))), Math.sqrt(Math.max(0, first * first - along * along)));
}
/** A frame whose y goes from the lower end of a bone to its upper end, and whose x stays as near as it can to the hinge. */
function frame(o, up, hinge) { const y = unit(up), x = unit(add(hinge, y, -dot(hinge, y))); return { o, x, y, z: cross(x, y) }; }

/** The same numbers as the squat of the drawing (Drawing.cs, SquatInSpace); rest is the pose the body is built in. */
export function squat(t, rest = false) {
    const lean = rad(rest ? 0 : lerp(2, 30, t)), middle = [0, lerp(70, 35, rest ? 0 : t), rest ? 0 : lerp(0, -15.5, t)], up = [0, Math.cos(lean), Math.sin(lean)], chest = add(middle, up, TORSO), X = [1, 0, 0];
    const bones = { torso: frame(middle, up, X), head: frame(add(chest, [0, 17.3 * Math.cos(lean * 0.6), 17.3 * Math.sin(lean * 0.78) + 1.2]), [0, Math.cos(lean * 0.5), Math.sin(lean * 0.5)], X) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const hip = add(middle, [8 * s, 0, 0]), ankle = [12 * s, 7, 0], ahead = [Math.sin(rad(18)) * s, 0, Math.cos(rad(18))]; // where the knee points, and the toes with it
        const knee = joint(hip, ankle, THIGH, SHIN, ahead), hinge = cross([0, 1, 0], ahead);
        bones['thigh' + n] = frame(hip, sub(hip, knee), hinge); bones['shin' + n] = frame(knee, sub(knee, ankle), hinge); bones['foot' + n] = frame(ankle, [0, 1, 0], hinge);
        const shoulder = add(chest, [14 * s, 0, 0]), a = rad(lerp(5, 88, t)), out = lerp(8, 0, smooth(0.1, 0.7, t)), long = Math.sqrt(39.5 * 39.5 - out * out); // standing, the hands are beside the shorts and not in them
        const hand = add(shoulder, rest ? [29 * s, -27, 0] : [out * s, -long * Math.cos(a), long * Math.sin(a)]);
        const elbow = joint(shoulder, hand, ARM, FORE, [0.5 * s, -0.5, -0.5]);
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), X); bones['fore' + n] = frame(elbow, sub(elbow, hand), X); bones['hand' + n] = frame(hand, sub(elbow, hand), X);
    }
    return bones;
}

/** From a point that is held, a point at this height and this far away; way is 1 toward the head and -1 toward the feet. */
const reach = (from, y, far, way) => [0, y, from[2] + way * Math.sqrt(far * far - (y - from[1]) ** 2)];
const MAT = { o: [0, 0, 0], x: [0.62, 0, 0], y: [0, 1, 0], z: [0, 0, 1.55] };

/** On the forearms, the face to the floor and the head ahead: from a low pelvis (0) to one line (1). On the toes, or on the knees. */
const prone = onKnees => t => {
    const X = [1, 0, 0], held = onKnees ? [0, 5.2, -26] : [0, 16.2, -66], line = lerp(held[1], 24, (onKnees ? THIGH : THIGH + SHIN) / (TORSO + (onKnees ? THIGH : THIGH + SHIN)));
    const middle = reach(held, lerp(line - (onKnees ? 4.5 : 8), line, t), onKnees ? THIGH : THIGH + SHIN - 0.1, 1), chest = reach(middle, 24, TORSO, 1), up = unit(sub(chest, middle));
    const ahead = unit(add(up, [0, 0.12, 0])), bones = { floor: MAT, torso: frame(middle, up, X), head: frame(add(add(chest, up, 17), [0, 1, 0]), ahead, X) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const at = (p, x) => [x * s, p[1], p[2]], hip = at(middle, 8), knee = onKnees ? at(held, 8.5) : at(add(middle, sub(held, middle), 0.5), 7.6), ankle = onKnees ? [8 * s, 9, held[2] - 31.7] : at(held, 7);
        const tilt = rad(onKnees ? 72 : -14), toes = [0, -Math.cos(tilt), -Math.sin(tilt)]; // on the toes the heel is up; on the knees the foot lies on its upper side
        bones['thigh' + n] = frame(hip, sub(hip, knee), X); bones['shin' + n] = frame(knee, sub(knee, ankle), X); bones['foot' + n] = { o: ankle, x: X, y: cross(toes, X), z: toes };
        const shoulder = at(chest, 14), elbow = [14 * s, 3.8, 0], hand = [11.5 * s, 2.6, 0]; elbow[2] = chest[2] + 0.5; hand[2] = elbow[2] + 19.8;
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), X); bones['fore' + n] = frame(elbow, sub(elbow, hand), X); bones['hand' + n] = frame(hand, [0, 0, -1], [0, s, 0]);
    }
    return bones;
};

/** On the left forearm, the other arm straight up: from a low pelvis (0) to one line (1). On the side of the foot, or on the knee. */
const sideways = onKnees => t => {
    const down = [0, -1, 0], long = onKnees ? THIGH : THIGH + SHIN, held = [0, onKnees ? 10 : 8.8, onKnees ? -26 : -64], line = lerp(held[1], 38, long / (TORSO + long));
    const middle = reach(held, lerp(line - (onKnees ? 9 : 13), line, t), long - 0.4, 1), chest = reach(middle, 38, TORSO, 1), up = unit(sub(chest, middle)), torso = frame(middle, up, down);
    const bones = { floor: MAT, torso, head: frame(add(chest, up, 17.5), unit(add(up, [0, 0.1, 0])), down) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const hip = add(middle, torso.x, 8 * s), foot = [0, held[1] - 4.3 * s, held[2]], way = unit(sub(foot, hip)), knee = add(hip, way, THIGH), back = unit([0.8, 0.02, -0.6]);
        const ankle = add(knee, onKnees ? back : way, SHIN), shin = frame(knee, sub(knee, ankle), down);
        bones['thigh' + n] = frame(hip, sub(hip, knee), down); bones['shin' + n] = shin; bones['foot' + n] = { ...shin, o: ankle };
        const shoulder = add(chest, torso.x, 14 * s), elbow = s > 0 ? [shoulder[0], 3.8, shoulder[2]] : add(shoulder, unit([0.03, 1, 0.05]), ARM), hand = s > 0 ? [elbow[0] - 19.8, 2.6, elbow[2] + 1] : add(elbow, unit([-0.05, 1, 0.05]), FORE), Z = [0, 0, s];
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), Z); bones['fore' + n] = frame(elbow, sub(elbow, hand), Z); bones['hand' + n] = frame(hand, sub(elbow, hand), s > 0 ? [0, 1, 0] : Z);
    }
    return bones;
};
export const plank = prone(false), kneePlank = prone(true), sidePlank = sideways(false), kneeSidePlank = sideways(true);

// The shapes: a cone with round ends from a to b, or an egg (r is three numbers). Each belongs to a bone. k is how softly it joins the others: small for a muscle that is seen.
const cone = (bone, a, b, ra, rb, k) => ({ bone, a, b, ra, rb, k }), egg = (bone, a, r, k) => ({ bone, a, r, k }), both = f => [f(1), f(-1)].flat();
const NECK = cone('torso', [0, 37, -1.8], [0, 50, 0.6], 5.3, 4.5);
/** The two muscles from the collarbones to behind the ears. Like the neck, they end at the head, wherever it is. */
const THROAT = both(s => [cone('torso', [1.6 * s, 39, 2.9], [3.3 * s, 50, -0.6], 0.9, 0.8, 2)]);
const BODY = [
    egg('torso', [0, 26.5, 0], [12, 14, 7.6]), cone('torso', [-10, 35.8, -0.6], [10, 35.8, -0.6], 4.8, 4.8), egg('torso', [0, 13, 0.6], [10.4, 14, 6.9]), egg('torso', [0, 2, -0.6], [11.6, 8.5, 7.8]),
    ...both(s => [egg('torso', [9.6 * s, 26, -2], [4.2, 10.5, 5], 2.4), cone('torso', [2.9 * s, 8, -4.7], [3.4 * s, 28, -5.2], 2.4, 2.6, 1.8), egg('torso', [5.6 * s, 32, 3.9], [6.2, 5, 3.7], 2.4),
        ...[20.6, 16, 11.4].map(y => egg('torso', [2.4 * s, y, 5.5], [2.4, 2.4, 1.75], 1.7))]), NECK, ...THROAT,
    ...['L', 'R'].flatMap((n, i) => { const s = i ? -1 : 1; return [
        cone('torso', [1.5 * s, 43.4, -1.6], [11.5 * s, 39, -1], 3.7, 3.2), egg('torso', [5.8 * s, -1.5, -5], [6.4, 7.2, 6.4]),
        egg('arm' + n, [0.5 * s, -4.2, 0], [5, 7, 5.3], 2), cone('arm' + n, [0, -2.8, 0], [0, -20, 0], 3.4, 3), egg('arm' + n, [0, -11.6, 1.9], [3.2, 5.8, 3.2], 1.1), egg('arm' + n, [0.3 * s, -10.4, -1.9], [3.5, 6.8, 3.1], 1.1),
        cone('fore' + n, [0, 0, 0], [0, -20, 0], 3, 2.1), egg('fore' + n, [0.9 * s, -4.4, 0.9], [2.9, 6.4, 3.2], 1.2), egg('fore' + n, [-0.8 * s, -5.6, -0.8], [2.9, 6.6, 3], 1.2),
        cone('thigh' + n, [0, 0, 0], [0, -32, 0], 7.2, 4.1), egg('thigh' + n, [2.8 * s, -15, 1.4], [4.6, 12.5, 5.6], 1.8), egg('thigh' + n, [0, -14, 3.9], [4, 12.5, 4.1], 1.6), egg('thigh' + n, [-2.7 * s, -23.4, 2], [2.9, 5.6, 3.7], 1.2),
        egg('thigh' + n, [0, -15, -3.2], [5.3, 12, 4.4], 2), egg('thigh' + n, [0, -3, -3], [6.2, 8, 6]),
        cone('shin' + n, [0, 0, 0], [0, -32, 0], 4.1, 2.6), egg('shin' + n, [-1.8 * s, -9.4, -2.4], [3, 7.8, 3.6], 1.1), egg('shin' + n, [1.8 * s, -8.4, -2.2], [2.9, 7.2, 3.4], 1.1), egg('shin' + n, [0.9 * s, -10, 0.9], [2.7, 9, 2.7], 1.6), egg('shin' + n, [0, 0.4, 2.1], [2.5, 2.9, 2.9], 1.1), cone('shin' + n, [0, -3, 3], [0, -7, 2.3], 1, 1.1, 1.2),
    ]; }),
];
// The left hand, hanging: the palm is to the body (x below 0), the thumb is ahead. Each finger has three parts and bends a little more in each.
const HAND = [egg('', [0, -4.2, 0], [1.4, 4.9, 3]), cone('', [0, -7.4, -2.2], [0, -7.7, 2.2], 0.95, 1, 1), egg('', [-0.5, -3.6, 1.8], [1.15, 2.7, 1.5], 1), cone('', [0, 2, 0], [0, -2, 0], 2.1, 1.9, 1.6),
    ...[[-2.4, 5.4, 0.74], [-0.82, 6.7, 0.84], [0.8, 7.3, 0.88], [2.4, 6.5, 0.86]].flatMap(([z, long, r], i) => { let p = [0, -7.6 - (i === 0 ? -0.4 : 0), z], bend = 6 + 3 * (3 - i);
        return [0.46, 0.3, 0.24].map((part, q) => { const from = p; bend += [0, 14, 12][q]; p = add(p, [-Math.sin(rad(bend)), -Math.cos(rad(bend)), z * 0.012], long * part); return cone('', from, p, r * (1 - 0.1 * q), r * (0.9 - 0.1 * q), q ? 0.12 : 0.4); }); }),
    cone('', [-0.5, -2.6, 2.3], [-1.1, -5.6, 4.2], 1.1, 0.92, 0.9), cone('', [-1.1, -5.6, 4.2], [-1.7, -8, 4.7], 0.9, 0.68, 0.15)];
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
const HEAD = [egg('', [0, 3, -1.2], [6.7, 7.8, 8.2]), egg('', [0, -4.6, 4.4], [3.1, 2.7, 2.6], 3), egg('', [0, -2.4, 1.4], [5.3, 7, 5.9]), egg('', [0, -7.7, 4.8], [2.3, 1.6, 1.9], 2.4), cone('', [0, 1.5, 6.4], [0, -2, 8], 0.6, 0.8, 1), egg('', [0, -2.15, 8.2], [0.92, 0.78, 0.92], 0.6),
    ...both(s => [cone('', [3.85 * s, -4.4, 0], [1.3 * s, -7.7, 4.3], 1.6, 1.5, 3.2), egg('', [3.1 * s, -2.3, 3.8], [2.1, 2.1, 2.1], 3), cone('', [0.9 * s, 2.1, 6.35], [4.1 * s, 2.2, 4.7], 0.75, 0.7, 1.1), egg('', [1.08 * s, -2.6, 7.1], [0.6, 0.66, 0.95], 0.4),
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
const LOCKS_AT = () => { const S = place(LOCKS, null); return (d, x, y, z) => { if (z > -1.5 && y > 4.5) LOCKS.forEach((q, i) => { d = join(d, distance(S, i * SIZE, x, y, z), q.k); }); return d; }; };
/** The left ear: a plate, a hollow, the rim round it, the inner fold, the small flap in front and the lobe. */
const EAR = (() => {
    const at = (a, ry, rz, x) => { const y = ry * Math.sin(a), z = -1 - rz * Math.cos(a); return [x, y - 0.05, z - 0.16 * y]; }, arc = (from, to, n, f, r, k) => Array.from({ length: n }, (_, i) => cone('', f(lerp(from, to, i / n)), f(lerp(from, to, (i + 1) / n)), r, r, k));
    return [egg('', [6.45, -0.1, -0.95], [0.6, 2.15, 1.35], 0.4), egg('', [6.75, -2.25, -0.35], [0.36, 0.7, 0.62], 0.5), cut(egg('', [7.25, -0.45, -0.65], [0.75, 1.15, 0.8], 0.35)),
        ...arc(2.75, -0.95, 12, a => at(a, 2.3, 1.45, 6.75 + 0.35 * Math.cos(a / 1.6)), 0.31, 0.03), ...arc(1.15, -0.9, 6, a => at(a, 1.4, 0.7, 6.8), 0.27, 0.14), egg('', [6.75, -0.55, 0.3], [0.38, 0.5, 0.36], 0.3)];
})();
const EYES = both(s => [egg('', [EYE[0] * s, EYE[1], EYE[2]], [1.2, 1.2, 1.2])]), LIDS = both(s => [egg('', [EYE[0] * s, EYE[1], EYE[2]], [1.36, 1.36, 1.36])]);
/** How high the edge of the upper (1) or the lower (-1) lid is; the outer corner is a little higher. */
const lid = (x, side) => { const u = (x - EYE[0]) / 1.2; return EYE[1] - 0.08 + 0.08 * u + (side > 0 ? 0.5 : -0.4) * Math.max(0, 1 - u * u); };
/** The skin over the eye, open like an almond. */
const almond = (d, x, y, z) => { return z > EYE[2] ? Math.max(d, Math.min(lid(Math.abs(x), 1) - y, y - lid(Math.abs(x), -1))) : d; };

const HERE = { o: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const toWorld = (f, p) => add(add(add(f.o, f.x, p[0]), f.y, p[1]), f.z, p[2]), inBone = (f, p) => { const d = sub(p, f.o); return [dot(d, f.x), dot(d, f.y), dot(d, f.z)]; };

// 18 numbers for each shape where it is now. A cone: 0, a, b - a, 1 / length squared, ra, rb - ra. An egg: 1, middle, three axes divided by their radii, the radii. The one before the last is k.
const SIZE = 18, K = 3.2, KEYS = 15;
function place(shapes, bones, out = new Float64Array(shapes.length * SIZE)) {
    shapes.forEach((s, i) => {
        const f = s.bone ? bones[s.bone] : HERE, a = toWorld(f, s.a); let n = i * SIZE;
        if (s.r) { out[n++] = 1; for (const v of [a, f.x.map(v => v / s.r[0]), f.y.map(v => v / s.r[1]), f.z.map(v => v / s.r[2]), s.r]) for (const x of v) out[n++] = x; }
        else { const d = sub(toWorld(f, s.b), a); for (const x of [0, ...a, ...d, 1 / dot(d, d), s.ra, s.rb - s.ra]) out[n++] = x; }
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
        const f = s.bone ? bones[s.bone] : HERE, a = toWorld(f, s.a), b = s.b ? toWorld(f, s.b) : a, soft = s.k ?? k;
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
function onFace(x, y, into) {
    const S = place(HEAD, null), field = z => HEAD.reduce((d, s, q) => { const e = distance(S, q * SIZE, x, y, z), k = s.k ?? 2; return s.cut ? -join(-d, e, k) : join(d, e, k); }, 1e3);
    let z = 10; while (z > 0 && field(z) > 0) z -= 0.1; for (let i = 0, step = 0.05; i < 7; i++, step /= 2) z += field(z) > 0 ? -step : step; return [x, y, z - into];
}
const line = (s, points, ra, rb, into) => points.slice(1).map((p, i) => cone('', onFace(points[i][0] * s, points[i][1], into), onFace(p[0] * s, p[1], into), lerp(ra, rb, i / (points.length - 1)), lerp(ra, rb, (i + 1) / (points.length - 1))));
const lips = () => both(s => [...line(s, [[0, -4.88], [0.5, -4.78], [1.2, -4.92], [2.2, -5.02]], 0.32, 0.16, 0.08), ...line(s, [[0, -5.66], [0.8, -5.6], [1.5, -5.38], [2.2, -5.06]], 0.4, 0.16, 0.14)]);
const along = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** A dark line along the upper lid. */
const lashes = () => both(s => { const p = along(8, t => { const x = EYE[0] + lerp(-1.12, 1.15, t), y = lid(x, 1), r = 1.33; return [x * s, y, EYE[2] + Math.sqrt(Math.max(0, r * r - (x - EYE[0]) ** 2 - (y - EYE[1]) ** 2))]; }); return p.slice(1).map((q, i) => cone('', p[i], q, 0.09, 0.09)); });

/** A part that doesn't bend, in the frame of its bone. The normals are those of the triangles round each point. */
function solid(shapes, k, cell, min, max, change) {
    const { points, index } = surface(shapes, null, k, cell, min, max, change), normals = new Float32Array(points.length), at = i => points.subarray(3 * i, 3 * i + 3);
    for (let i = 0; i < index.length; i += 3) { const [a, b, c] = [index[i], index[i + 1], index[i + 2]], n = cross(sub(at(b), at(a)), sub(at(c), at(a))); for (const p of [a, b, c]) for (let q = 0; q < 3; q++) normals[3 * p + q] += n[q]; }
    for (let i = 0; i < normals.length; i += 3) normals.set(unit(normals.subarray(i, i + 3)), i);
    return { points, normals, index };
}
const mirrored = g => ({ points: g.points.map((v, i) => i % 3 ? v : -v), normals: g.normals.map((v, i) => i % 3 ? v : -v), index: g.index.slice().reverse() });

export function parts() {
    const hand = solid(HAND, 0.9, 0.24, [-6, -16.5, -4.5], [3, 4.5, 6.5]), shoe = [
        ['shoe', solid(SHOE, 1.6, 0.4, [-5, -7.5, -7.5], [5, 3.5, 17], (d, x, y, z) => Math.max(d, -6 - y, y - 1.1 - 0.9 * smooth(-1, -4, z) - 1.2 * smooth(1, 3, z)))],
        ['sole', solid(SOLE, 1.5, 0.35, [-5.5, -8, -8], [5.5, -3.5, 17.5], (d, x, y, z) => Math.max(d, -7 + 0.9 * smooth(10.5, 16.5, z) - y, y + 5.1 - 0.7 * smooth(4, -4, z) - 0.6 * smooth(11, 16, z)))],
        ['sock', solid(SOCK, 0.5, 0.4, [-4, -1, -5], [4, 5, 5.5], (d, x, y) => Math.max(d, y - 1.9))], ['sock', solid(laces(), 0.1, 0.17, [-3, -5, 1.5], [3, 3, 8.5])]];
    const locks = LOCKS_AT(), ear = solid(EAR, 0.3, 0.15, [5.4, -3.6, -3.4], [8, 3, 1.4]), face = solid(HEAD, 2, 0.28, [-9.5, -11.5, -11], [9.5, 12, 10.5]);
    face.made = face.points.map((_, i, p) => i % 3 ? 0 : hairAt(p[i], p[i + 1], p[i + 2]));
    const cuff = solid(CUFF, 0.4, 0.3, [-4.5, -37, -4.5], [4.5, -25, 4.5], (d, x, y) => Math.max(d, y + 27.2));
    return [['shinL', 'sock', cuff], ['shinR', 'sock', cuff], ['head', 'face', face], ['head', 'skin', solid(LIDS, 0.01, 0.13, [-4.3, -1.3, 4.8], [4.3, 2, 7.1], almond)], ['head', 'eye', solid(EYES, 0.01, 0.2, [-4.2, -1.2, 4.2], [4.2, 1.9, 7])],
        ['head', 'hair', solid(HEAD, 2, 0.28, [-9, -7, -11.5], [9, 15, 11], (d, x, y, z) => locks(d - hairThick(x, y, z), x, y, z))], ['head', 'skin', ear], ['head', 'skin', mirrored(ear)],
        ['head', 'lash', solid(lashes(), 0.05, 0.09, [-4.2, 0, 4.8], [4.2, 1.3, 6.9])], ['head', 'mouth', solid(lips(), 0.12, 0.1, [-2.8, -6.6, 4.5], [2.8, -4.1, 8.4])],
        ['handL', 'skin', hand], ['handR', 'skin', mirrored(hand)], ...shoe.flatMap(([look, g]) => [['footL', look, g], ['footR', look, mirrored(g)]])];
}

/** The soft body: its points in rest and what each is made of. It is the same for every movement. */
export class Body {
    constructor() {
        const rest = this.neck(squat(0, true)), { points, index } = surface(BODY, rest, K, 1.1, [-46, 4, -17], [46, 129, 17]), count = this.count = points.length / 3;
        const names = this.names = [...new Set(BODY.map(p => p.bone))], S = place(BODY, rest), ds = new Float64Array(BODY.length), owner = BODY.map(b => names.indexOf(b.bone)), nears = [], pulls = [];
        this.index = index; this.fibre = new Float32Array(3 * count); this.made = new Float32Array(3 * count); this.thick = new Float32Array(count); this.nearAt = new Uint32Array(count + 1); this.pullAt = new Uint32Array(count + 1);
        for (let i = 0; i < count; i++) {
            const p = [points[3 * i], points[3 * i + 1], points[3 * i + 2]], torso = inBone(rest.torso, p), free = smooth(6, 0, torso[1]), least = new Array(names.length).fill(1e3);
            for (let j = 0; j < BODY.length; j++) {
                const d = ds[j] = distance(S, j * SIZE, ...p); least[owner[j]] = Math.min(least[owner[j]], d);
                if (d < 11) { const far = 14 * smooth(4, 11, d) + (BODY[j].bone.startsWith('thigh') ? 14 * (1 - free) : 0); if (far < 14) nears.push(j * SIZE, far); }
            }
            const w = least.map((d, j) => (names[j].startsWith('thigh') ? free : 1) * Math.exp(-0.9 * d)), sum = w.reduce((a, b) => a + b);
            w.forEach((x, j) => { if (x / sum > 0.01) pulls.push(j, x / sum, ...inBone(rest[names[j]], p)); });
            this.nearAt[i + 1] = nears.length; this.pullAt[i + 1] = pulls.length;
            const side = p[0] > 0 ? 'L' : 'R', thigh = inBone(rest['thigh' + side], p), collar = Math.hypot(torso[0], Math.min(0, torso[1] - 44.2), torso[2] - 1.6) - 7.6;
            const wide = Math.abs(torso[0]), hole = (Math.hypot((wide - 15) / 5.4, (torso[1] - 35) / 10.5) - 1) * 5.4;
            const shirt = Math.min(torso[1] - 3.5, collar, hole, 14.6 - wide), shorts = Math.min(3.5 - torso[1], thigh[1] + 20);
            this.thick[i] = lerp(0.35, 1.1, smooth(9, 4, torso[1])) * smooth(0, 0.9, shirt) + smooth(0, 0.9, shorts) * lerp(0.7, 1.5, smooth(-6, -20, thigh[1]));
            const front = smooth(-1, 4, thigh[2]) * smooth(-29, -22, thigh[1]) * smooth(1, -7, thigh[1]), seat = smooth(-3, -7, torso[2]) * smooth(-11, -6, torso[1]) * smooth(6, 1, torso[1]) * smooth(0, 2.5, Math.abs(p[0]));
            // Across and along the fibres of the muscle, and how far to the side in the belly.
            this.fibre.set(shirt > -0.5 ? [Math.atan2(torso[0], torso[2]) * 9, torso[1], torso[0]] : seat > front ? [torso[1] * 0.75 + wide * 0.65, wide * 0.75 - torso[1] * 0.65, 0] : [Math.atan2(thigh[0], thigh[2]) * 6.5, thigh[1], 0], 3 * i);
            // For the muscles that are marked: in the shirt how far ahead the point is, and elsewhere the front of the thigh above 0 and the buttocks below it.
            this.made.set([shirt, shorts, shirt > -0.5 ? torso[2] : front - seat], 3 * i);
        }
        this.nears = new Float64Array(nears); this.pulls = new Float64Array(pulls); this.S = S;
    }
    neck(bones) {
        const at = p => inBone(bones.torso, toWorld(bones.head, p));
        NECK.b = at([0, -4, -0.6]); THROAT.forEach((m, i) => { m.b = at([i ? -3.4 : 3.4, -3.6, -1.6]); });
        return bones;
    }

    /** The points and the normals in this pose: pulled by the bones, and then moved to the surface of the shapes. */
    fit(bones) {
        const { nears, nearAt, pulls, pullAt, thick, count } = this, S = place(BODY, this.neck(bones), this.S), F = this.names.map(n => { const f = bones[n]; return [...f.o, ...f.x, ...f.y, ...f.z]; }), at = new Float32Array(3 * count), normals = new Float32Array(3 * count);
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
    constructor(movement, body = new Body()) { this.movement = movement; this.body = body; this.keys = []; this.points = new Float32Array(3 * body.count); this.normals = new Float32Array(3 * body.count); }
    key(i) { return this.keys[i] ??= this.body.fit(this.movement(i / (KEYS - 1))); }
    /** Works out one more pose; false when all are ready. */
    prepare() { for (let i = 0; i < KEYS; i++) if (!this.keys[i]) { this.key(i); return true; } return false; }
    pose(t) {
        t = clamp(t, 0, 1); const s = t * (KEYS - 1), i = Math.min(KEYS - 2, Math.floor(s)), k = s - i, a = this.key(i), b = this.key(i + 1), { points, normals } = this;
        for (let j = 0; j < points.length; j++) { points[j] = a.at[j] + (b.at[j] - a.at[j]) * k; normals[j] = a.normals[j] + (b.normals[j] - a.normals[j]) * k; }
        this.bones = this.movement(t);
    }
}

const ease = x => x * x * (3 - 2 * x);
/** Where the movement is after so many seconds: down slowly, a moment, up, a moment (as in the drawing). */
export function squatAt(seconds) { const s = seconds % 4.9; return s < 2.6 ? ease(s / 2.6) : s < 3.1 ? 1 : s < 4.4 ? 1 - ease((s - 3.1) / 1.3) : 0; }
/** Up once, slowly, and held from then on: a figure that goes up and down again and again would look like a movement to do. */
export function holdAt(seconds) { return seconds < 2.4 ? ease(seconds / 2.4) : 1; }
