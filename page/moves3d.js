// The exercises that are seen in three dimensions: where the body is, how fast it moves and from where it is seen. The body itself is in body3d.js.
// To add one: write its pose with person(), add it to MOVES, and its number to IN_3D in ui.js. The muscles come from Muscles.cs by themselves,
// and tests/js/moves.test.mjs checks that the limbs reach, that nothing goes through the floor and that nothing jumps.
import { ARM, FORE, SHIN, THIGH, TORSO, add, cross, dot, frame, joint, lerp, rad, smooth, sub, unit } from './space3d.js';

const MAT = { o: [0, 0, 0], x: [0.62, 0, 0], y: [0, 1, 0], z: [0, 0, 1.55] };
/** Points under the shoe, from the ankle: the heel, the ball of the foot and the toes. */
export const SOLE = [[0, -7, -6], [0, -7, 9], [-0.5, -6.1, 15.8]];

/** The hips from the middle, and how wide the feet are against the man's: narrower shoulders have both nearer, the hips less so. */
const hipsOf = shoulders => 8 - 0.4 * (14 - shoulders), wideOf = shoulders => shoulders / 14;

/**
 * A person from a few points. shoulders is how far they are from the middle: a movement gets it from the figure. middle is between the hips and chest between the shoulders; head and look are where the head is and its way up.
 * leg(s) and arm(s) give each side (1 left, -1 right): ball is under the ball of the foot and its y is how high the shoe is over the floor, out turns the toes outward
 * and pitch lifts the heel (degrees); knee and elbow are where they point. hand is the wrist, fingers the way they point and palm the way from the palm to the back
 * of a left hand (both only when the hand doesn't simply go on from the arm). side is across the arm, for one that goes out to the side; turn turns the chest to the right (degrees).
 */
export function person({ shoulders, middle, chest, head, look, leg, arm, floor, turn = 0 }) {
    const X = [Math.cos(rad(turn)), 0, -Math.sin(rad(turn))], up = unit(sub(chest, middle)), bones = { torso: frame(middle, up, X), head: frame(head ?? add(chest, up, 17.3), look ?? up, [Math.cos(rad(turn / 2)), 0, -Math.sin(rad(turn / 2))]) };
    if (floor) bones.floor = floor;
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const { ball, out = 0, pitch = 0, knee } = leg(s), [o, p] = [rad(out) * s, rad(pitch)], toes = [Math.sin(o) * Math.cos(p), -Math.sin(p), Math.cos(o) * Math.cos(p)], side = [Math.cos(o), 0, -Math.sin(o)], top = cross(toes, side);
        const turned = q => add(add([q[0] * side[0], q[0] * side[1], q[0] * side[2]], top, q[1]), toes, q[2]), from = turned(SOLE[1]), low = Math.min(...SOLE.map(q => turned(q)[1]));
        const hip = add(middle, X, hipsOf(shoulders) * s), ankle = [ball[0] - from[0], ball[1] - low, ball[2] - from[2]], k = joint(hip, ankle, THIGH, SHIN, knee), hinge = unit(cross(sub(hip, ankle), knee));
        bones['thigh' + n] = frame(hip, sub(hip, k), hinge); bones['shin' + n] = frame(k, sub(k, ankle), hinge); bones['foot' + n] = { o: ankle, x: side, y: top, z: toes };
        const { hand, elbow, fingers, palm, side: across = X } = arm(s), shoulder = add(chest, X, shoulders * s), e = joint(shoulder, hand, ARM, FORE, elbow);
        bones['arm' + n] = frame(shoulder, sub(shoulder, e), across); bones['fore' + n] = frame(e, sub(e, hand), across); bones['hand' + n] = frame(hand, fingers ? [-fingers[0], -fingers[1], -fingers[2]] : sub(e, hand), palm ?? across);
    }
    return bones;
}

/** The same numbers as the squat of the drawing (Drawing.cs, SquatInSpace); rest is the pose the body is built in. */
export function squat(t, shoulders = 14, rest = false) {
    const lean = rad(rest ? 0 : lerp(2, 30, t)), middle = [0, lerp(70, 35, rest ? 0 : t), rest ? 0 : lerp(0, -15.5, t)], up = [0, Math.cos(lean), Math.sin(lean)], chest = add(middle, up, TORSO), X = [1, 0, 0];
    const bones = { torso: frame(middle, up, X), head: frame(add(chest, [0, 17.3 * Math.cos(lean * 0.6), 17.3 * Math.sin(lean * 0.78) + 1.2]), [0, Math.cos(lean * 0.5), Math.sin(lean * 0.5)], X) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const hip = add(middle, [hipsOf(shoulders) * s, 0, 0]), ankle = [(rest ? 12 : 12 * wideOf(shoulders)) * s, 7, 0], ahead = [Math.sin(rad(18)) * s, 0, Math.cos(rad(18))]; // where the knee points, and the toes with it
        const knee = joint(hip, ankle, THIGH, SHIN, ahead), hinge = cross([0, 1, 0], ahead);
        bones['thigh' + n] = frame(hip, sub(hip, knee), hinge); bones['shin' + n] = frame(knee, sub(knee, ankle), hinge); bones['foot' + n] = frame(ankle, [0, 1, 0], hinge);
        const shoulder = add(chest, [shoulders * s, 0, 0]), a = rad(lerp(5, 88, t)), out = lerp(8, 0, smooth(0.1, 0.7, t)), long = Math.sqrt(39.5 * 39.5 - out * out); // standing, the hands are beside the shorts and not in them
        const hand = add(shoulder, rest ? [29 * s, -27, 0] : [out * s, -long * Math.cos(a), long * Math.sin(a)]);
        const elbow = joint(shoulder, hand, ARM, FORE, [0.5 * s, -0.5, -0.5]);
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), X); bones['fore' + n] = frame(elbow, sub(elbow, hand), X); bones['hand' + n] = frame(hand, sub(elbow, hand), X);
    }
    return bones;
}

/** From a point that is held, a point at this height and this far away; way is 1 toward the head and -1 toward the feet. */
const reach = (from, y, far, way) => [0, y, from[2] + way * Math.sqrt(far * far - (y - from[1]) ** 2)];

/** On the forearms, the face to the floor and the head ahead: from a low pelvis (0) to one line (1). On the toes, or on the knees. */
const prone = onKnees => (t, shoulders = 14) => {
    const X = [1, 0, 0], held = onKnees ? [0, 5.2, -26] : [0, 16.2, -66], line = lerp(held[1], 24, (onKnees ? THIGH : THIGH + SHIN) / (TORSO + (onKnees ? THIGH : THIGH + SHIN)));
    const middle = reach(held, lerp(line - (onKnees ? 2.4 : 8), line, t), onKnees ? THIGH : THIGH + SHIN - 0.1, 1), chest = reach(middle, 24, TORSO, 1), up = unit(sub(chest, middle));
    const ahead = unit(add(up, [0, 0.12, 0])), bones = { floor: MAT, torso: frame(middle, up, X), head: frame(add(add(chest, up, 17), [0, 1, 0]), ahead, X) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const at = (p, x) => [x * s, p[1], p[2]], wide = wideOf(shoulders), hip = at(middle, hipsOf(shoulders)), knee = onKnees ? at(held, 8.5 * wide) : at(add(middle, sub(held, middle), 0.5), 7.6 * wide), ankle = onKnees ? [8 * wide * s, 9, held[2] - 31.7] : at(held, 7 * wide);
        const tilt = rad(onKnees ? 72 : -14), toes = [0, -Math.cos(tilt), -Math.sin(tilt)]; // on the toes the heel is up; on the knees the foot lies on its upper side
        bones['thigh' + n] = frame(hip, sub(hip, knee), X); bones['shin' + n] = frame(knee, sub(knee, ankle), X); bones['foot' + n] = { o: ankle, x: X, y: cross(toes, X), z: toes };
        const shoulder = at(chest, shoulders), elbow = [shoulders * s, 3.8, 0], hand = [(shoulders - 2.5) * s, 2.6, 0]; elbow[2] = chest[2] + 0.5; hand[2] = elbow[2] + 19.8;
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), X); bones['fore' + n] = frame(elbow, sub(elbow, hand), X); bones['hand' + n] = frame(hand, [0, 0, -1], [0, s, 0]);
    }
    return bones;
};

/** On the left forearm, the other arm straight up: from a low pelvis (0) to one line (1). On the side of the foot, or on the knee. */
const sideways = onKnees => (t, shoulders = 14) => {
    const down = [0, -1, 0], long = onKnees ? THIGH : THIGH + SHIN, held = [0, onKnees ? 10 : 8.8, onKnees ? -26 : -64];
    let high = 37, middle, chest, up, torso; // so high that the upper arm on the floor side keeps its length
    for (let i = 0; i < 5; i++) {
        const line = lerp(held[1], high, long / (TORSO + long));
        middle = reach(held, lerp(line - (onKnees ? 5.4 : 9.5), line, t), long - 0.4, 1); chest = reach(middle, high, TORSO, 1); up = unit(sub(chest, middle)); torso = frame(middle, up, down); high = 3.8 + ARM - shoulders * torso.x[1];
    }
    const bones = { floor: MAT, torso, head: frame(add(chest, up, 17.5), unit(add(up, [0, 0.1, 0])), down) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const hip = add(middle, torso.x, hipsOf(shoulders) * s), foot = [0, held[1] - 4.3 * s, held[2]], way = unit(sub(foot, hip)), knee = add(hip, way, THIGH), back = unit([0.8, 0.02, -0.6]);
        const ankle = add(knee, onKnees ? back : way, SHIN), shin = frame(knee, sub(knee, ankle), down);
        bones['thigh' + n] = frame(hip, sub(hip, knee), down); bones['shin' + n] = shin; bones['foot' + n] = { ...shin, o: ankle };
        const shoulder = add(chest, torso.x, shoulders * s), elbow = s > 0 ? [shoulder[0], 3.8, shoulder[2]] : add(shoulder, unit([0.03, 1, 0.05]), ARM), hand = s > 0 ? [elbow[0] - 19.8, 2.6, elbow[2] + 1] : add(elbow, unit([-0.05, 1, 0.05]), FORE), Z = [0, 0, s];
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), Z); bones['fore' + n] = frame(elbow, sub(elbow, hand), Z); bones['hand' + n] = frame(hand, sub(elbow, hand), s > 0 ? [0, 1, 0] : Z);
    }
    return bones;
};

/** One foot stays and the other goes a long step back; 0 is the right foot back, a half is standing and 1 the left foot back (Drawing.cs, LungeInSpace). */
function lunge(u, shoulders = 14) {
    const t = 2 * u - 1, down = Math.abs(t), middle = [0, lerp(70, 36, down), lerp(0, -28, down)], chest = add(middle, [0, Math.cos(rad(3)), Math.sin(rad(3))], TORSO);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => { const k = Math.max(0, s * t); return { ball: [9 * wideOf(shoulders) * s, 6 * Math.sin(Math.PI * k), lerp(9, -62, k)], out: 4, pitch: 52 * k, knee: [0.05 * s, 0, 1] }; },
        arm: s => ({ hand: add(middle, [0.97 * shoulders * s, 10, 1]), elbow: [s, 0, -0.8], fingers: unit([-0.25 * s, -0.25, 1]) }),
    });
}
lunge.keys = 29; // two sides

/** On the hands and the toes, the body in one line: up (0) and down (1). */
function pushUp(t, shoulders = 14) {
    const held = [0, 16.8, -66], length = TORSO + THIGH + SHIN - 0.2, high = lerp(41.5, 18.5, t), chest = [0, high, held[2] + Math.sqrt(length * length - (high - held[1]) ** 2)], up = unit(sub(chest, held)), middle = add(chest, up, -TORSO);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.14, 0])), floor: MAT,
        leg: s => ({ ball: [7 * wideOf(shoulders) * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }),
        arm: s => ({ hand: [18 * s, 2.6, 38.5], elbow: [0.75 * s, 0.2, -0.8], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    });
}

/** The ball of a foot whose ankle is here, for a foot in the air that points ahead. */
const under = (ankle, pitch) => [ankle[0], ankle[1] - 7 * Math.cos(rad(pitch)) - 9 * Math.sin(rad(pitch)), ankle[2] + 9 * Math.cos(rad(pitch)) - 7 * Math.sin(rad(pitch))];
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/** A step to the side with both arms up, and back: 0 is the right foot out, a half is standing and 1 the left foot out (Drawing.cs, StepJack). */
function stepJack(u, shoulders = 14) {
    const t = 2 * u - 1, open = Math.abs(t), wide = wideOf(shoulders), middle = [12 * t, 70 - 5 * open, 0], chest = add(middle, [0, 1, 0], TORSO);
    const upper = rad(lerp(166, 22, open)), fore = rad(lerp(172, 6, open)), way = (a, s) => [s * Math.sin(a), Math.cos(a), 0];
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]),
        leg: s => { const k = Math.max(0, s * t); return { ball: [(8 * wide + 28 * k) * s, 5 * Math.sin(Math.PI * k), 9], out: 8, knee: [0.15 * s, 0, 1] }; },
        arm: s => {
            const across = [-Math.cos(fore), s * Math.sin(fore), 0], hand = add(add(add(chest, [shoulders * s, 0, 0]), way(upper, s), ARM), way(fore, s), FORE);
            return { hand, elbow: [0.3 * s, 0, -1], side: across, palm: mix(across, [0, 0, -s], 0.8 * open) }; // the palms turn to the front on the way up
        },
    });
}
stepJack.keys = 29;

/** One knee up across, and the opposite elbow down to it: 0 is the right knee, a half is standing and 1 the left knee (Drawing.cs, StandingCross). */
function standingCross(u, shoulders = 14) {
    const t = 2 * u - 1, k = Math.abs(t), turn = 24 * t, lean = rad(20 * k), middle = [-4 * t, 70 - k, -3 * k], up = [0.05 * t, Math.cos(lean), Math.sin(lean)], chest = add(middle, unit(up), TORSO), wide = wideOf(shoulders);
    const T = frame(middle, unit(up), [Math.cos(rad(turn)), 0, -Math.sin(rad(turn))]), inChest = p => add(add(add(chest, T.x, p[0]), T.y, p[1]), T.z, p[2]);
    return person({
        shoulders, middle, chest, turn, head: add(chest, [0.6 * t, 17.3 * Math.cos(1.2 * lean), 17.3 * Math.sin(1.2 * lean) + 1.2]), look: [0, Math.cos(1.2 * lean), Math.sin(1.2 * lean)],
        leg: s => {
            const l = Math.max(0, s * t), hip = add(middle, T.x, hipsOf(shoulders) * s), pitch = 18 * l;
            return { ball: mix([9 * wide * s, 0, 9], under(add(hip, [-9 * s, -21, 24]), 18), l), out: 6 * (1 - l), pitch, knee: [-0.35 * s * l, 0.4 * l, 1] };
        },
        arm: s => { // the hands are before the chin; the elbow of the other side comes down and across
            const l = Math.max(0, -s * t), bent = mix([0.1 * s, -0.6, 0.75], [-0.5 * s, -0.72, 0.5], l), elbow = add([shoulders * s, 0, 0], unit(bent), ARM), hand = add(elbow, unit(sub(mix([6.5 * s, 2.5, 19], [4 * s, 3, 18], l), elbow)), FORE), half = add([shoulders * s, 0, 0], hand).map(v => v / 2);
            const from = inChest([0, 0, 0]), way = inChest(sub(elbow, half));
            return { hand: inChest(hand), elbow: sub(way, from), side: T.x };
        },
    });
}
standingCross.keys = 29;

/** Running in place: 0 is the right knee up and 1 the left one, and between them both feet are in the air (Drawing.cs, RunInPlace). */
function highKnees(u, shoulders = 14) {
    const lean = rad(4), middle = [0, 68 + 16 * u * (1 - u), 0], chest = add(middle, [0, Math.cos(lean), Math.sin(lean)], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => { const l = (s > 0 ? u : 1 - u) ** 1.6, hip = add(middle, [hipsOf(shoulders) * s, 0, 0]); return { ball: mix([8 * wide * s, 0, 7], under(add(hip, [0, -25, 27]), 15), l), pitch: lerp(14, 15, l), knee: [0.05 * s, 0.2, 1] }; },
        arm: s => { // each arm goes ahead with the other leg
            const a = rad(lerp(30, -46, s > 0 ? u : 1 - u)), b = a + rad(92), shoulder = add(chest, [shoulders * s, 0, 0]), elbow = add(shoulder, unit([0.14 * s, -Math.cos(a), Math.sin(a)]), ARM), hand = add(elbow, unit([-0.06 * s, -Math.cos(b), Math.sin(b)]), FORE);
            return { hand, elbow: sub(elbow, add(shoulder, hand).map(v => v / 2)) };
        },
    });
}

const ease = x => x * x * (3 - 2 * x);
/** Slowly down, a moment, up, a moment: seconds, from and to, as the phases in Drawing.cs. */
const LOWER = [[2.6, 0, 1], [0.5, 1, 1], [1.3, 1, 0], [0.5, 0, 0]];
/** Up once, slowly, and held from then on: a figure that goes up and down again and again would look like a movement to do. */
const HOLD = [[2.4, 0, 1]];

/**
 * By the number of the exercise. pose is the movement from 0 to 1 and clock its phases; isHeld stays at the end of them.
 * The smart view: best is the side that shows most, and sway how far it goes to and fro. middle is the height one looks at, near how much nearer it is
 * than a person who stands, and front where the front of the body looks when it isn't ahead.
 */
export const MOVES = {
    6: { pose: squat, clock: LOWER, best: [-52, 9], sway: 26 },
    14: { pose: prone(false), clock: HOLD, isHeld: true, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    15: { pose: sideways(false), clock: HOLD, isHeld: true, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    21: { pose: prone(true), clock: HOLD, isHeld: true, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    22: { pose: sideways(true), clock: HOLD, isHeld: true, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    44: { pose: lunge, clock: [[1.7, 0.5, 1], [0.3, 1, 1], [1.3, 1, 0.5], [1.7, 0.5, 0], [0.3, 0, 0], [1.3, 0, 0.5]], best: [-62, 9], sway: 24 },
    62: { pose: pushUp, clock: LOWER, best: [-46, 3], sway: 20, middle: 26, near: 1.35 },
    124: { pose: highKnees, clock: [[0.4, 0, 1], [0.4, 1, 0]], best: [-58, 7], sway: 22 },
    156: { pose: stepJack, clock: [[0.7, 0.5, 1], [0.15, 1, 1], [0.7, 1, 0.5], [0.7, 0.5, 0], [0.15, 0, 0], [0.7, 0, 0.5]], best: [-14, 7], sway: 20 },
    159: { pose: standingCross, clock: [[0.7, 0.5, 1], [0.15, 1, 1], [0.6, 1, 0.5], [0.7, 0.5, 0], [0.15, 0, 0], [0.6, 0, 0.5]], best: [-26, 7], sway: 22 },
};

/** Where a movement is after so many seconds. */
export function when(move, seconds) {
    const all = move.clock.reduce((sum, [long]) => sum + long, 0); let left = move.isHeld ? Math.min(seconds, all) : seconds % all;
    for (const [long, from, to] of move.clock) { if (left <= long) return lerp(from, to, ease(left / long)); left -= long; }
    return move.clock.at(-1)[2];
}
