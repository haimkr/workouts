// The exercises that are seen in three dimensions: where the body is, how fast it moves and from where it is seen. The body itself is in body3d.js.
// To add one: write its pose with person(), add it to MOVES, and its number to IN_3D in ui.js. The muscles come from Muscles.cs by themselves,
// and tests/js/moves.test.mjs checks that the limbs reach, that nothing goes through the floor and that nothing jumps.
import { ARM, FORE, SHIN, THIGH, TORSO, add, cross, dot, frame, joint, lerp, rad, smooth, sub, unit } from './space3d.js';

const MAT = { o: [0, 0, 0], x: [0.62, 0, 0], y: [0, 1, 0], z: [0, 0, 1.55] };
/** Points under the shoe, from the ankle: the heel, the ball of the foot and the toes. */
export const SOLE = [[0, -7, -6], [0, -7, 9], [-0.5, -6.1, 15.8]];

/** The hips from the middle, and how wide the feet are against the man's: narrower shoulders have both nearer, the hips less so. */
const hipsOf = shoulders => 8 - 0.4 * (14 - shoulders), wideOf = shoulders => shoulders / 14;

const inWorld = (f, p) => add(add(add(f.o, f.x, p[0]), f.y, p[1]), f.z, p[2]);
/** The frame f turned about a point of its own: ahead, to the left side, and round to the left (degrees). */
function turned(f, about, ahead, side = 0, round = 0) {
    const mix = (a, b, d) => [add(a.map(v => v * Math.cos(rad(d))), b, Math.sin(rad(d))), add(b.map(v => v * Math.cos(rad(d))), a, -Math.sin(rad(d)))], at = inWorld(f, about);
    let { x, y, z } = f; [y, z] = mix(y, z, ahead); [y, x] = mix(y, x, side); [z, x] = mix(z, x, round);
    return { o: sub(at, add(add(x.map(v => v * about[0]), y, about[1]), z, about[2])), x, y, z };
}
const LOW = [0, 9, -3], HIGH = [0, 21, -3]; // where the back bends
/** A back that bends from the pelvis up: half of it at the waist and half at the chest. */
const curled = (torso, ahead, side, round) => { const waist = turned(torso, LOW, ahead / 2, side / 2, round / 2); return { torso, waist, chest: turned(waist, HIGH, ahead / 2, side / 2, round / 2) }; };
/** The same when the chest stays and the pelvis comes to it. */
const tucked = (chest, ahead) => { const waist = turned(chest, HIGH, -ahead / 2); return { chest, waist, torso: turned(waist, LOW, -ahead / 2) }; };

/**
 * A person from a few points. shoulders is how far they are from the middle: a movement gets it from the figure. middle is between the hips and chest between the shoulders; head and look are where the head is and its way up (and headX its left). A back that bends comes as spine, in place of middle and chest.
 * leg(s) and arm(s) give each side (1 left, -1 right): ball is under the ball of the foot and its y is how high the shoe is over the floor, out turns the toes outward
 * and pitch lifts the heel (degrees); knee and elbow are where they point. hand is the wrist, fingers the way they point and palm the way from the palm to the back
 * of a left hand (both only when the hand doesn't simply go on from the arm). side is across the arm, for one that goes out to the side; turn turns the chest to the left (degrees).
 * A foot that goes any way comes as ankle, toes (where they point) and up (the way up the shin), in place of ball, out and pitch. slide moves both shoulders from their place on the chest.
 */
export function person({ shoulders, middle, chest, head, look, leg, arm, floor, wall, spine, headX, slide = [0, 0, 0], turn = 0 }) {
    if (spine) [middle, chest] = [spine.torso.o, inWorld(spine.chest, [0, TORSO, 0])];
    const X = [Math.cos(rad(turn)), 0, -Math.sin(rad(turn))], up = unit(sub(chest, middle)), bones = { torso: frame(middle, up, X), head: frame(head ?? add(chest, up, 17.3), look ?? up, headX ?? [Math.cos(rad(turn / 2)), 0, -Math.sin(rad(turn / 2))]) };
    if (spine) Object.assign(bones, spine);
    const [pelvis, across_] = spine ? [spine.torso.x, spine.chest.x] : [X, X];
    if (floor) bones.floor = floor;
    if (wall) bones.wall = { o: [0, 0, wall], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const { ball, out = 0, pitch = 0, knee, ankle: there, toes: way, up: shin } = leg(s), [o, p] = [rad(out) * s, rad(pitch)], toes = way ?? [Math.sin(o) * Math.cos(p), -Math.sin(p), Math.cos(o) * Math.cos(p)], side = way ? unit(cross(shin, way)) : [Math.cos(o), 0, -Math.sin(o)], top = cross(toes, side);
        const placed = q => add(add([q[0] * side[0], q[0] * side[1], q[0] * side[2]], top, q[1]), toes, q[2]), from = placed(SOLE[1]), low = Math.min(...SOLE.map(q => placed(q)[1]));
        const hip = add(middle, pelvis, hipsOf(shoulders) * s), ankle = there ?? [ball[0] - from[0], ball[1] - low, ball[2] - from[2]], k = joint(hip, ankle, THIGH, SHIN, knee), hinge = unit(cross(sub(hip, ankle), knee));
        bones['thigh' + n] = frame(hip, sub(hip, k), hinge); bones['shin' + n] = frame(k, sub(k, ankle), hinge); bones['foot' + n] = { o: ankle, x: side, y: top, z: toes };
        const { hand, elbow, fingers, palm, side: across = across_ } = arm(s), shoulder = add(add(chest, across_, shoulders * s), slide), e = joint(shoulder, hand, ARM, FORE, elbow);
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
const prone = (onKnees, over = 0) => (t, shoulders = 14) => {
    const X = [1, 0, 0], held = onKnees ? [0, 5.2, -26] : [0, 16.2, -66], line = lerp(held[1], 24 + over, (onKnees ? THIGH : THIGH + SHIN) / (TORSO + (onKnees ? THIGH : THIGH + SHIN)));
    const middle = reach(held, lerp(line - (onKnees ? 2.4 : 8), line, t), onKnees ? THIGH : THIGH + SHIN - 0.1, 1), chest = reach(middle, 24 + over, TORSO, 1), up = unit(sub(chest, middle));
    const ahead = unit(add(up, [0, 0.12, 0])), bones = { floor: MAT, torso: frame(middle, up, X), head: frame(add(add(chest, up, 17), [0, 1, 0]), ahead, X) };
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const at = (p, x) => [x * s, p[1], p[2]], wide = wideOf(shoulders), hip = at(middle, hipsOf(shoulders)), knee = onKnees ? at(held, 8.5 * wide) : at(add(middle, sub(held, middle), 0.5), 7.6 * wide), ankle = onKnees ? [8 * wide * s, 9, held[2] - 31.7] : at(held, 7 * wide);
        const tilt = rad(onKnees ? 72 : -14), toes = [0, -Math.cos(tilt), -Math.sin(tilt)]; // on the toes the heel is up; on the knees the foot lies on its upper side
        bones['thigh' + n] = frame(hip, sub(hip, knee), X); bones['shin' + n] = frame(knee, sub(knee, ankle), X); bones['foot' + n] = { o: ankle, x: X, y: cross(toes, X), z: toes };
        const shoulder = at(chest, shoulders), elbow = [shoulders * s, 3.8 + over, 0], hand = [(shoulders - 2.5) * s, 2.6 + over, 0]; elbow[2] = chest[2] + 0.5; hand[2] = elbow[2] + 19.8;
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
function pushUp(t, shoulders = 14, isNarrow = false) {
    const held = [0, 16.8, -66], length = TORSO + THIGH + SHIN - 0.2, high = lerp(41.5, 18.5, t), chest = [0, high, held[2] + Math.sqrt(length * length - (high - held[1]) ** 2)], up = unit(sub(chest, held)), middle = add(chest, up, -TORSO);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.14, 0])), floor: MAT,
        leg: s => ({ ball: [7 * wideOf(shoulders) * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }),
        arm: s => ({ hand: [(isNarrow ? shoulders - 1 : 18) * s, 2.6, isNarrow ? 34 : 38.5], elbow: isNarrow ? [0.12 * s, 0.3, -1] : [0.75 * s, 0.2, -0.8], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    });
}
const narrowPushUp = (t, shoulders) => pushUp(t, shoulders, true);

/** The same on the knees: one line from them to the shoulders. */
function kneePushUp(t, shoulders = 14) {
    const held = [0, 5.5, -27.5], high = lerp(41.5, 18.5, t), chest = reach(held, high, TORSO + THIGH, 1), up = unit(sub(chest, held)), middle = add(chest, up, -TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.14, 0])), floor: MAT,
        leg: s => ({ ball: below([8 * wide * s, 9, held[2] - 31.7], 162), pitch: 162, knee: [0, -1, 0] }),
        arm: s => ({ hand: [18 * s, 2.6, 40], elbow: [0.75 * s, 0.2, -0.8], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    });
}

/** Standing a step from the wall, the hands on it: the straight body leans to it and back. */
function wallPushUp(t, shoulders = 14) {
    const pitch = 12 * t, lean = rad(lerp(12, 24, t)), ankle = sub([0, 0, -21], below([0, 0, 0], pitch)), up = [0, Math.cos(lean), Math.sin(lean)], middle = add(ankle, up, THIGH + SHIN - 0.1), chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, up, 17.3), look: up, wall: 33,
        leg: s => ({ ball: [8 * wide * s, 0, -21], out: 2, pitch, knee: [0.05 * s, 0, 1] }),
        arm: s => ({ hand: [(shoulders + 3) * s, 103, 30.4], elbow: [0.6 * s, -0.8, -0.2], fingers: unit([-0.05 * s, 1, 0]), palm: [0, 0, -s] }),
    });
}

/** The ball of a foot whose ankle is here, for a foot in the air that points ahead. */
const under = (ankle, pitch) => [ankle[0], ankle[1] - 7 * Math.cos(rad(pitch)) - 9 * Math.sin(rad(pitch)), ankle[2] + 9 * Math.cos(rad(pitch)) - 7 * Math.sin(rad(pitch))];
const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/** Both arms from beside the body (0) through the sides to over the head (1). */
const raised = (chest, shoulders, open) => s => {
    const upper = rad(lerp(166, 22, open)), fore = rad(lerp(172, 6, open)), way = a => [s * Math.sin(a), Math.cos(a), 0], across = [-Math.cos(fore), s * Math.sin(fore), 0];
    return { hand: add(add(add(chest, [shoulders * s, 0, 0]), way(upper), ARM), way(fore), FORE), elbow: [0.3 * s, 0, -1], side: across, palm: mix(across, [0, 0, -s], 0.8 * open) }; // the palms turn to the front on the way up
};

/** A step to the side with both arms up, and back: 0 is the right foot out, a half is standing and 1 the left foot out (Drawing.cs, StepJack). */
function stepJack(u, shoulders = 14) {
    const t = 2 * u - 1, open = Math.abs(t), wide = wideOf(shoulders), middle = [12 * t, 70 - 5 * open, 0], chest = add(middle, [0, 1, 0], TORSO);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]),
        leg: s => { const k = Math.max(0, s * t); return { ball: [(8 * wide + 28 * k) * s, 5 * Math.sin(Math.PI * k), 9], out: 8, knee: [0.15 * s, 0, 1] }; },
        arm: raised(chest, shoulders, open),
    });
}
stepJack.keys = 29;

/** With a jump: the feet together (0) and apart, the arms over the head (1) (Drawing.cs, Jack). */
function jumpingJack(t, shoulders = 14) {
    const air = 5 * Math.sin(Math.PI * t), wide = wideOf(shoulders), middle = [0, 69.6 - 5 * t + air, 0], chest = add(middle, [0, 1, 0], TORSO);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]),
        leg: s => ({ ball: [lerp(6, 27, t) * wide * s, air, 9], out: 8, pitch: 12 * Math.sin(Math.PI * t), knee: [0.15 * s, 0, 1] }), arm: raised(chest, shoulders, t),
    });
}
jumpingJack.keys = 29;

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

/** Bent arms that swing from the shoulder, each ahead with the other leg; u is 1 when the left leg is up. */
const swinging = (chest, shoulders, u, ahead = 46, back = 30) => s => {
    const a = rad(lerp(back, -ahead, s > 0 ? u : 1 - u)), b = a + rad(92), shoulder = add(chest, [shoulders * s, 0, 0]), elbow = add(shoulder, unit([0.14 * s, -Math.cos(a), Math.sin(a)]), ARM), hand = add(elbow, unit([-0.06 * s, -Math.cos(b), Math.sin(b)]), FORE);
    return { hand, elbow: sub(elbow, add(shoulder, hand).map(v => v / 2)) };
};

/** Marching in place, or with a small jump at each knee: 0 is the right knee up, a half both feet on the floor and 1 the left knee up (Drawing.cs, StepsInPlace). */
const march = jump => Object.assign((u, shoulders = 14) => {
    const k = Math.abs(2 * u - 1), air = jump * k * k, middle = [0, 69.6 + air, 0], chest = add(middle, unit([0, 1, 0.04]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => {
            const l = part(u, s), hip = add(middle, [hipsOf(shoulders) * s, 0, 0]), pitch = jump ? 26 * smooth(0, 1, k) : 0;
            return { ball: l > 0 ? mix([8 * wide * s, 0, 7], below(add(hip, [0, -25, 28]), 12), l) : [8 * wide * s, air, 7], pitch: l > 0 ? 12 * l : pitch, knee: [0.05 * s, 0.2, 1] };
        },
        arm: swinging(chest, shoulders, u, 40, 26),
    });
}, { keys: 29 });

/** A run in place where the foot that is up goes behind: near the floor, or with the heel to the buttock (Drawing.cs, RunInPlace). */
const runBehind = (to, toes) => Object.assign((u, shoulders = 14) => {
    const middle = [0, 67.6 + 14 * u * (1 - u), 0], chest = add(middle, [0, Math.cos(rad(4)), Math.sin(rad(4))], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => { const l = (s > 0 ? u : 1 - u) ** 1.6, hip = add(middle, [hipsOf(shoulders) * s, 0, 0]), pitch = lerp(14, toes, l), from = [8 * wide * s, 8.7, -2]; return { ball: below(mix(from, add(hip, to), l), pitch), pitch, knee: [0.05 * s, 0, 1] }; },
        arm: swinging(chest, shoulders, u, 40, 26),
    });
}, { keys: 29 });

/** Running in place: 0 is the right knee up and 1 the left one, and between them both feet are in the air (Drawing.cs, RunInPlace). */
function highKnees(u, shoulders = 14) {
    const lean = rad(4), middle = [0, 68 + 16 * u * (1 - u), 0], chest = add(middle, [0, Math.cos(lean), Math.sin(lean)], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => { const l = (s > 0 ? u : 1 - u) ** 1.6, hip = add(middle, [hipsOf(shoulders) * s, 0, 0]); return { ball: mix([8 * wide * s, 0, 7], under(add(hip, [0, -25, 27]), 15), l), pitch: lerp(14, 15, l), knee: [0.05 * s, 0.2, 1] }; },
        arm: swinging(chest, shoulders, u),
    });
}

/** Where the ball of a foot is whose ankle is here, as person() wants it: also for a foot in the air whose toes point down or up. */
const below = (ankle, pitch) => { const [c, d] = [Math.cos(rad(pitch)), Math.sin(rad(pitch))]; return [ankle[0], ankle[1] + Math.min(...SOLE.map(q => q[1] * c - q[2] * d)), ankle[2] + 9 * c - 7 * d]; };
const onHips = (middle, shoulders) => s => ({ hand: add(middle, [0.97 * shoulders * s, 10, 1]), elbow: [s, 0, -0.8], fingers: unit([-0.25 * s, -0.25, 1]) });

/** From standing on two feet (0) to the left one alone, the other foot behind it (Drawing.cs, OneLegInSpace). */
function oneLegStand(t, shoulders = 14) {
    const middle = [5 * t, 70 - 0.8 * t, 0], chest = add(middle, [0, 1, 0], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]),
        leg: s => s > 0 ? { ball: [9 * wide, 0, 9], out: 5, knee: [0.05, 0, 1] } : { ball: [-9 * wide, 24 * t, lerp(9, -9, t)], out: 5 * (1 - t), pitch: 22 * t, knee: [-0.05, 0, 1] },
        arm: onHips(middle, shoulders),
    });
}

/** All the bones (but not the floor) moved by so much, and then turned to the left about the line that stands on the middle of the floor. */
const round = (bones, by, degrees) => {
    const [c, s] = [Math.cos(rad(degrees)), Math.sin(rad(degrees))], on = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
    return Object.fromEntries(Object.entries(bones).map(([n, f]) => [n, n === 'floor' ? f : { o: on(add(f.o, by)), x: on(f.x), y: on(f.y), z: on(f.z) }]));
};
/** One foot on a spin board, whose middle is the middle of the floor. The arms are open, or closed before the chest. */
function onBoard(shoulders, { lift = 1, degrees = 0, closed = 0, isOnHips = false }) {
    const out = 9 * wideOf(shoulders), middle = [5, 69.4, 0], chest = add(middle, [0, 1, 0], TORSO), hips = onHips(middle, shoulders);
    const bones = person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]),
        leg: s => s > 0 ? { ball: [out, 0, 9], knee: [0.05, 0, 1] } : { ball: [-out, 24 * lift, lerp(9, -9, lift)], pitch: 22 * lift, knee: [-0.05, 0, 1] },
        arm: s => isOnHips ? hips(s) : { hand: add(chest, [lerp(shoulders + 26, 4.5, closed) * s, lerp(-24, -11, closed), lerp(8, 18, closed)]), elbow: [0.7 * s, -0.7, -0.3] },
    });
    return round({ ...bones, board: { o: [out, -2.6, 3], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } }, [-out, 2.6, -3], degrees);
}
const boardStand = (t, shoulders) => onBoard(shoulders, { lift: t, isOnHips: true });
/** So many degrees round on the board; the arms come nearer in the turn, and open to stop it. */
const boardTurn = (degrees, closed) => Object.assign((t, shoulders = 14) => onBoard(shoulders, { degrees: degrees * t, closed: closed * Math.sin(Math.PI * t) }), { keys: 37 });

/** Onto the toes, a hand on the wall for balance (Drawing.cs, HeelRaiseBoth). */
function heelRaise(t, shoulders = 14) {
    const pitch = 34 * t, ankle = sub([0, 0, 9], below([0, 0, 0], pitch)), middle = [0, ankle[1] + 63.3, lerp(0, 5, t)], chest = add(middle, unit([0, 1, 0.03]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0], wall: 35.5,
        leg: s => ({ ball: [8 * wide * s, 0, 9], out: 4, pitch, knee: [0.05 * s, 0, 1] }),
        arm: s => s < 0 ? { hand: [-shoulders - 1, 104, 32.6], elbow: [-0.5, -1, 0], fingers: [0, 1, 0.02], palm: [1, 0, 0], side: [1, 0, 0] } : onHips(middle, shoulders)(s),
    });
}

/** The arms hang from the shoulders, beside the shorts when the body is straight. */
const hanging = (chest, shoulders, t) => s => { const out = lerp(8, 1, smooth(0.05, 0.6, t)); return { hand: add(chest, [(shoulders + out) * s, -Math.sqrt(39.4 ** 2 - out * out), 0]), elbow: [0.4 * s, 0, -1] }; };

/** The hips go back and the straight body leans ahead, the knees almost still (Drawing.cs, HipHingeTwo). */
function hinge(t, shoulders = 14) {
    const lean = rad(lerp(2, 68, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(70, 65.5, t), lerp(0, -20, t)], chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.8 * t, 0.8]), look: unit(add(up, [0, 0.12 * t, 0])),
        leg: s => ({ ball: [9 * wide * s, 0, 9], out: 5, knee: [0.05 * s, 0, 1] }), arm: hanging(chest, shoulders, t),
    });
}

/** The same on the left leg, and the other goes back in one line with the back (Drawing.cs, HipHinge). */
function hingeOne(t, shoulders = 14) {
    const degrees = lerp(2, 76, t), lean = rad(degrees), up = [0, Math.cos(lean), Math.sin(lean)], middle = [4.5, lerp(69.5, 65, t), lerp(-2, -9, t)], chest = add(middle, up, TORSO), wide = wideOf(shoulders), back = rad(degrees + 3);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.8 * t, 0.8]), look: unit(add(up, [0, 0.12 * t, 0])),
        leg: s => s > 0 ? { ball: [9 * wide, 0, 9], out: 3, knee: [0.05, 0, 1] }
            : { ball: below(add(middle, [-hipsOf(shoulders), -62 * Math.cos(back), -62 * Math.sin(back)]), degrees), pitch: degrees, knee: [0, -Math.sin(lean), Math.cos(lean)] },
        arm: hanging(chest, shoulders, t),
    });
}

/** One foot ahead and one behind on its toes, and the body goes straight down between them (Drawing.cs, SplitSquat). */
function splitSquat(t, shoulders = 14) {
    const middle = [0, lerp(61, 35.5, t), lerp(-5, -7, t)], chest = add(middle, unit([0, 1, 0.05]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => s > 0 ? { ball: [9 * wide, 0, 35], out: 3, knee: [0.05, 0, 1] } : { ball: [-9 * wide, 0, -41], pitch: 52, knee: [-0.05, 0, 1] },
        arm: onHips(middle, shoulders),
    });
}

/** Low and fast from the ankles: 0 is the landing, on the front of the feet, and 1 the top (Drawing.cs, Hop). */
function hop(t, shoulders = 14) {
    const air = 11 * Math.max(0, (t - 0.45) / 0.55), pitch = lerp(10, 40, t), ankle = air + 9 - below([0, 0, 0], pitch)[1] - 9, middle = [0, ankle + lerp(57.5, 63.4, t), 0], chest = add(middle, unit([0, 1, 0.07]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => ({ ball: [8 * wide * s, air, 8], out: 5, pitch, knee: [0.08 * s, 0, 1] }),
        arm: s => ({ hand: add(middle, [(shoulders + 2.5) * s, lerp(15, 18, t), 16]), elbow: [0.45 * s, 0, -1] }),
    });
}

/** On the back with bent knees: the pelvis goes up until the shoulders, the pelvis and the knees are in one line (Drawing.cs, Bridge and SingleLegBridge). */
const bridge = isOne => (t, shoulders = 14) => {
    const chest = [0, 11.1, -38], high = lerp(11, 27, t), middle = [0, high, chest[2] + Math.sqrt(TORSO * TORSO - (high - chest[1]) ** 2)], wide = wideOf(shoulders), ahead = [0, 1, 0.3], ball = s => [8.5 * wide * s, 0, 52];
    return person({
        shoulders, middle, chest, head: add(chest, [0, 0.6, -17.3]), look: unit([0, 0.1, -1]), floor: MAT,
        leg: s => {
            if (!isOne || s > 0) return { ball: ball(s), knee: ahead };
            const hip = add(middle, [hipsOf(shoulders), 0, 0]), foot = add(ball(1), [0, 7, -9]), way = sub(joint(hip, foot, THIGH, SHIN, ahead), hip), rise = Math.atan2(way[1], way[2]), pitch = -62 - rise * 180 / Math.PI;
            return { ball: below(add(middle, [-hipsOf(shoulders), 63.4 * Math.sin(rise), 63.4 * Math.cos(rise)]), pitch), pitch, knee: [0, 1, -0.5] };
        },
        arm: s => ({ hand: [(shoulders + 7) * s, 3, chest[2] + 37.5], elbow: [s, -0.2, 0], fingers: [0.05 * s, 0, 1], palm: [0, s, 0] }),
    });
};

/** On the left side, the head on the lower arm and the upper hand on the floor. legs gives the knee and the ankle of each side from its hip. */
const onSide = (from, legs) => (t, shoulders = 14) => {
    const down = [0, -1, 0], middle = [0, 16.2, from], chest = [0, 18.6, from + 39.9], up = unit(sub(chest, middle)), torso = frame(middle, up, down), bones = { floor: MAT, torso, head: frame(add(chest, [-0.5, -1, 17.3]), unit([0, -0.06, 1]), down) }, feet = {};
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const hip = add(middle, torso.x, hipsOf(shoulders) * s), [knee, ankle] = legs(s, t, hip, feet), hinge = unit(cross(sub(hip, ankle), sub(knee, add(hip, ankle).map(v => v / 2)))); feet[n] = ankle;
        const across = Math.abs(hinge[1]) > 0.3 ? hinge : down, shin = frame(knee, sub(knee, ankle), across);
        bones['thigh' + n] = frame(hip, sub(hip, knee), across); bones['shin' + n] = shin; bones['foot' + n] = { ...shin, o: ankle };
        const shoulder = add(chest, torso.x, shoulders * s), hand = s > 0 ? add(shoulder, [-7, -0.4, 38]) : [-21, 2.8, chest[2] - 8], elbow = joint(shoulder, hand, ARM, FORE, s > 0 ? [-1, 0, 0] : [-0.5, 0.5, -1]), palm = [0, s, 0];
        bones['arm' + n] = frame(shoulder, sub(shoulder, elbow), down); bones['fore' + n] = frame(elbow, sub(elbow, hand), down); bones['hand' + n] = s > 0 ? frame(hand, sub(elbow, hand), palm) : frame(hand, unit([0.5, 0, -1]), palm);
    }
    return bones;
};
/** The upper leg, straight, goes up (Drawing.cs, SideLegRaise). */
const legRaise = onSide(-3, (s, t, hip) => {
    if (s > 0) { const knee = add(hip, unit([-0.62, -0.05, -1]), THIGH); return [knee, add(knee, unit([0.62, -0.02, -1]), SHIN)]; }
    const a = rad(lerp(-9, 33, t)), way = [0, Math.sin(a), -Math.cos(a)]; return [add(hip, way, THIGH), add(hip, way, THIGH + SHIN)];
});
/** The feet stay together and the upper knee opens: it turns about the line from the hip to the ankle (Drawing.cs, Clamshell). */
const clamshell = onSide(-14, (s, t, hip, feet) => {
    if (s > 0) { const knee = add(hip, unit([-0.8, -0.04, -0.62]), THIGH); return [knee, add(knee, unit([0.72, -0.02, -0.7]), SHIN)]; }
    const ankle = add(feet.L, [0, 9, 0]), a = rad(lerp(-2, 52, t)); return [joint(hip, ankle, THIGH, SHIN, [-Math.cos(a), Math.sin(a), 0]), ankle];
});

// ---- on the back ----

/** Lying on the back: the pelvis is here and the head behind it. */
const LYING = { o: [0, 11, 2], x: [1, 0, 0], y: [0, 0, -1], z: [0, 1, 0] };
/** An ankle this far ahead and up from the hip, and the toes: 0 ahead, 90 up. */
const footAt = (hip, ahead, up, toes, x = 0) => ({ ball: below(add(hip, [x, up, ahead]), -toes), pitch: -toes, knee: [0, 1, -0.4] });
/** A straight leg so many degrees over the floor. */
const straight = (hip, s, degrees) => { const a = rad(degrees); return footAt(hip, 63.4 * Math.cos(a), 63.4 * Math.sin(a), 62 + degrees, -1.5 * s); };
const STANDING = s => ({ ball: [8.5 * s, 0, 49], knee: [0, 1, 0.3] }), inAir = hip => footAt(hip, 32, 32, 58);
/**
 * bend is how far the chest curls up, tuck how far the pelvis does, side and round the other two turns of the chest (degrees). leg(s, hip) is as in person(),
 * and arm(s, shoulder, spine, head) too; without it the fingers are beside the ears.
 */
function onBack(shoulders, { bend = 0, tuck = 0, side = 0, round = 0, leg, arm = atEars }) {
    const spine = tuck ? tucked(LYING, tuck) : curled(LYING, bend, side, round), { chest } = spine, look = turned(chest, [0, 0, 0], bend * 0.2 - 3).y, top = inWorld(chest, [0, TORSO, 0]), head = frame(add(top, look, 17.3), look, chest.x);
    return person({
        shoulders, spine, head: head.o, look, floor: MAT, headX: chest.x,
        leg: s => leg(s, add(spine.torso.o, spine.torso.x, hipsOf(shoulders) * s)), arm: s => arm(s, add(top, chest.x, shoulders * s), spine, head),
    });
}
const atEars = (s, shoulder, { chest }, head) => ({ hand: inWorld(head, [11.5 * s, -8, 1]), elbow: add(chest.x.map(v => v * s), chest.z, 0.25), fingers: unit(add(add(head.y, head.x, -0.12 * s), head.z, -0.25)), palm: head.x });
/** Straight or almost, to a point: as far as the arm reaches. */
const toward = (shoulder, to, long = 39.4) => add(shoulder, unit(sub(to, shoulder)), long);
const beside = (s, shoulder) => { const hand = [shoulder[0] + 6 * s, 3, 0]; hand[2] = shoulder[2] + Math.sqrt(39 ** 2 - 36 - (shoulder[1] - 3) ** 2); return { hand, elbow: [s, -0.2, 0], fingers: [0.05 * s, 0, 1], palm: [0, s, 0] }; };
/** 1 for the side that moves at the end of its half, and 0 for the other one: u goes from the right side (0) through the middle to the left one (1). */
const part = (u, s) => Math.max(0, s * (2 * u - 1)), sided = pose => Object.assign(pose, { keys: 29 });

const crunch = legs => (t, shoulders = 14) => onBack(shoulders, { bend: 38 * t, leg: legs });
const obliqueCrunch = sided((u, shoulders = 14) => { const t = 2 * u - 1; return onBack(shoulders, { bend: 34 * Math.abs(t), round: 30 * t, leg: STANDING }); });
const heelReach = sided((u, shoulders = 14) => onBack(shoulders, {
    bend: 26, side: 20 * (2 * u - 1), leg: s => ({ ball: [9 * s, 0, 42], knee: [0, 1, 0.3] }),
    arm: (s, shoulder) => ({ hand: toward(shoulder, [16 * s, 7, 34], lerp(33, 39.4, (1 + s * (2 * u - 1)) / 2)), elbow: [s, 0.2, -0.2] }),
}));
const bicycle = sided((u, shoulders = 14) => onBack(shoulders, {
    bend: 34, round: -28 * (2 * u - 1), leg: (s, hip) => { const out = (1 + s * (2 * u - 1)) / 2; return footAt(hip, lerp(18, 60, out), lerp(34, 17, out), lerp(50, 60, out)); },
}));
const reverseCrunch = (t, shoulders = 14) => onBack(shoulders, { tuck: 42 * t, leg: (s, hip) => footAt(hip, lerp(32, 2, t), lerp(32, 38, t), lerp(58, 75, t)), arm: beside });
const kneeTuck = (t, shoulders = 14) => onBack(shoulders, { leg: (s, hip) => footAt(hip, lerp(50, 20, t), lerp(5, 33, t), lerp(8, 48, t)), arm: beside });
const legLower = (t, shoulders = 14) => onBack(shoulders, { leg: (s, hip) => straight(hip, s, lerp(84, 16, t)), arm: beside });
const oneLegLower = sided((u, shoulders = 14) => onBack(shoulders, { leg: (s, hip) => straight(hip, s, lerp(84, 14, part(u, s))), arm: beside }));
const scissors = sided((u, shoulders = 14) => onBack(shoulders, { leg: (s, hip) => straight(hip, s, 27 + 17 * s * (2 * u - 1)), arm: beside }));
const deadBug = sided((u, shoulders = 14) => onBack(shoulders, {
    leg: (s, hip) => { const k = part(u, s); return footAt(hip, lerp(32, 63, k), lerp(32, 7, k), lerp(58, 70, k)); },
    arm: (s, shoulder) => { const a = rad(lerp(-3, 80, part(u, -s))), way = [0.04 * s, Math.cos(a), -Math.sin(a)]; return { hand: add(shoulder, unit(way), 39.4), elbow: [s, 0, 0.2] }; },
}));
const heelTap = sided((u, shoulders = 14) => onBack(shoulders, {
    leg: (s, hip) => { const k = part(u, s), a = rad(52 * k), b = rad(lerp(90, 134, k)); return footAt(hip, 32 * (Math.sin(a) + Math.sin(b)), 32 * (Math.cos(a) + Math.cos(b)), lerp(58, 14, k)); }, arm: beside,
}));
const hollowHold = (t, shoulders = 14) => onBack(shoulders, {
    bend: 28 * t, leg: (s, hip) => straight(hip, s, lerp(-1.5, 22, t)), arm: (s, shoulder) => ({ hand: toward(shoulder, add(shoulder, [3 * s, lerp(-4, 5, t), 38])), elbow: [s, 0, 0], palm: [0, s, 0] }),
});
const toeReach = (t, shoulders = 14) => onBack(shoulders, { bend: 40 * t, leg: (s, hip) => straight(hip, s, 84), arm: (s, shoulder) => ({ hand: add(shoulder, unit([-0.1 * s, lerp(37, 30, t), lerp(12, 25, t)]), 39.4), elbow: [s, 0, -0.2] }) });
/** The hands are under the lower back, one leg is bent and the other straight. */
const curlUp = (t, shoulders = 14) => onBack(shoulders, {
    bend: 22 * t, leg: (s, hip) => s > 0 ? STANDING(s) : straight(hip, s, -1.5), arm: s => ({ hand: [15 * s, 2.8, -9], elbow: [s, 0, -0.3], fingers: unit([-s, 0, 0.15]), palm: [0, s, 0] }),
});

/** Sitting and leaning back, the hands together before the chest that turns to both sides (Drawing.cs, TwistInSpace). */
const seatedTwist = sided((u, shoulders = 14) => {
    const a = rad(24), spine = curled({ o: [0, 10.5, -22], x: [1, 0, 0], y: [0, Math.cos(a), -Math.sin(a)], z: [0, Math.sin(a), Math.cos(a)] }, 6, 0, 44 * (2 * u - 1)), { chest } = spine, up = unit([0, 1, -0.1]), top = inWorld(chest, [0, TORSO, 0]);
    return person({
        shoulders, spine, floor: MAT, head: add(top, up, 17.3), look: up, headX: unit(add([1, 0, 0], chest.x)),
        leg: s => ({ ball: below([9 * s, 8.8, 30], -14), pitch: -14, knee: [0.12 * s, 1, 0.3] }),
        arm: s => ({ hand: inWorld(chest, [2.6 * s, 29, 19]), elbow: add(chest.x.map(v => v * s), chest.y, -0.7), fingers: unit(add(chest.z, chest.y, 0.25)), palm: chest.x }),
    });
});

/** On the hands, one knee to the chest and back, and then the other (Drawing.cs, MountainClimber). */
const mountainClimber = sided((u, shoulders = 14) => {
    const k = Math.abs(2 * u - 1), base = pushUp(0, shoulders), chest = add(base.torso.o, base.torso.y, TORSO), middle = reach(chest, base.torso.o[1] + 4 + 3 * Math.sin(Math.PI * k), TORSO, -1), up = unit(sub(chest, middle));
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.14, 0])), floor: MAT,
        leg: s => {
            const l = part(u, s), hip = add(middle, [hipsOf(shoulders) * s, 0, 0]), back = [7 * wideOf(shoulders) * s, 16.8, -65], ankle = add(mix(back, add(hip, [0, -13, 1]), l), [0, 1, 0], 9 * Math.sin(Math.PI * l));
            return { ball: below(ankle, lerp(76, 50, l)), pitch: lerp(76, 50, l), knee: mix([0, -1, 0.1], [0, -0.5, 1], l) };
        },
        arm: s => ({ hand: [15 * s * wideOf(shoulders), 2.6, chest[2] - 1], elbow: [0.6 * s, 0, -1], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    });
});

/** On the hands with the feet apart; one hand and then the other goes to the shoulder of the other side (Drawing.cs, ShoulderTap). */
const shoulderTap = sided((u, shoulders = 14) => {
    const { torso } = pushUp(0, shoulders), chest = add(torso.o, torso.y, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle: torso.o, chest, head: add(add(chest, torso.y, 17), [0, 1, 0]), look: unit(add(torso.y, [0, 0.14, 0])), floor: MAT,
        leg: s => ({ ball: [13 * wide * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }),
        arm: s => { // the palm turns up to the shoulder on the way
            const k = part(u, s), to = inWorld(torso, [-9 * wide * s, 38, 12]), a = rad(80 * k), b = Math.PI * k;
            return {
                hand: add(mix([15 * wide * s, 2.6, chest[2] - 1], to, k), [0, 0, 1], 7 * Math.sin(Math.PI * k)), elbow: [s, -0.6 * k, -1 + 0.6 * k], fingers: [-s * Math.sin(a), 0, Math.cos(a)],
                palm: [Math.sin(b) * Math.cos(a), s * Math.cos(b), s * Math.sin(b) * Math.sin(a)],
            };
        },
    });
});

/** On the hands with the feet apart, so far down (0 to 1): how far each arm (s: 1 left, -1 right) is ahead and each leg up. */
function handsAndToes(shoulders, down, armUp, legUp) {
    const { torso } = pushUp(down, shoulders), chest = add(torso.o, torso.y, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle: torso.o, chest, head: add(add(chest, torso.y, 17), [0, 1, 0]), look: unit(add(torso.y, [0, 0.14, 0])), floor: MAT,
        leg: s => { const l = legUp(s), hip = add(torso.o, [hipsOf(shoulders) * s, 0, 0]), a = rad(lerp(12, -7, l)), up = add(hip, [11 * wide * s - hip[0], -Math.sin(a) * 63, -Math.cos(a) * 63]);
            return { ball: mix([13 * wide * s, 0, -70.6], below(up, 84), smooth(0, 1, l)), pitch: lerp(76, 84, l), knee: [0, -1, 0.1] }; },
        arm: s => { const k = armUp(s), a = rad(96 * k), from = add(chest, [shoulders * s, 0, 0]), down_ = sub([lerp(15 * wide, 18, down) * s, 2.6, lerp(chest[2] - 1, 38.5, down)], from), long = lerp(-down_[1], 39.2, k); return { hand: add(from, [down_[0] * Math.cos(a), -long * Math.cos(a), k > 0 ? long * Math.sin(a) : down_[2]]), elbow: [0.7 * s, 0.2 * down, -1], fingers: [0, 0, 1], palm: [0, s, 0] }; },
    });
}
/** One arm goes ahead and the opposite leg a little up, and then the other two (Drawing.cs, PlankReach). */
const plankReach = sided((u, shoulders = 14) => handsAndToes(shoulders, 0, s => part(u, s), s => part(u, -s)));
/** A push-up, and at the top one arm and the opposite leg; a half of the way for each side (Drawing.cs, PushUpReach). */
const pushUpReach = Object.assign((u, shoulders = 14) => {
    const at = 2 * (u % 0.5), way = u % 1 < 0.5 ? 1 : -1, down = at < 0.4 ? 1 - Math.abs(at - 0.2) / 0.2 : 0, up = at > 0.4 ? 1 - Math.abs(at - 0.7) / 0.3 : 0;
    return handsAndToes(shoulders, down, s => s === way ? up : 0, s => s === way ? 0 : up);
}, { keys: 41 }); // one on each turn of the movement, so that the arm isn't cut between two of them
/** Down, and one knee goes out to the side beside the elbow; then with the other one (Drawing.cs, KneeToElbowPushUp). */
const kneeToElbow = sided((u, shoulders = 14) => {
    const base = pushUp(0.72 * Math.abs(2 * u - 1), shoulders), middle = base.torso.o, chest = add(middle, base.torso.y, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(add(chest, base.torso.y, 17), [0, 1, 0]), look: unit(add(base.torso.y, [0, 0.14, 0])), floor: MAT,
        leg: s => { const l = part(u, s), back = [7 * wide * s, 16.8, -65], ankle = add(mix(back, add(middle, [27 * s, -4, -11]), l), [3 * s, 1, 0], 6 * Math.sin(Math.PI * l)); return { ball: l === 0 ? [7 * wide * s, 0, -70.6] : mix([7 * wide * s, 0, -70.6], below(ankle, 66), smooth(0, 0.3, l)), pitch: lerp(76, 66, l), knee: mix([0.3 * s, -1, 0.1], [s, 0.15, 1], l) }; },
        arm: s => ({ hand: [18 * s, 2.6, 38.5], elbow: [0.5 * s, 0.25, -1], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    });
});

/** On the belly with the chest a little up: the arms from straight ahead, the elbows back to the ribs (Drawing.cs, PronePull). */
const pronePull = (t, shoulders = 14) => onBelly(shoulders, 24, (s, shoulder) => ({ hand: add(shoulder, [lerp(1, 7, smooth(0, 0.6, t)) * s, lerp(-1, -4, t), lerp(39.2, 2, t)]), elbow: [0.5 * s, 0.4 * t, -1], fingers: [0, 0, 1], palm: [0, s, 0] }));

/** A band from one point to another. Its length is that of y, so one shape is drawn in every length. */
const stretched = (from, to) => { const way = sub(to, from), { x, z } = frame(from, way, Math.abs(unit(way)[0]) > 0.7 ? [0, 1, 0] : [1, 0, 0]); return { o: from, x, y: way, z }; };
const grip = hand => inWorld(hand, [0, -6, 0]);

/** Standing, the straight arms open from before the chest to the sides, and the band with them (Drawing.cs, BandPullApart). */
function bandPullApart(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), a = rad(lerp(-5, 73, t));
    const bones = person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]),
        leg: s => ({ ball: [9 * wideOf(shoulders) * s, 0, 9], out: 6, knee: [0.05 * s, 0, 1] }),
        arm: s => ({ hand: add(add(chest, [shoulders * s, 0, 0]), unit([s * Math.sin(a), -0.07, Math.cos(a)]), 39.4), elbow: [0.5 * s, -0.8, -0.3], side: [Math.cos(a), 0, -s * Math.sin(a)], palm: [0, s, 0] }),
    });
    return { ...bones, bandM: stretched(grip(bones.handL), grip(bones.handR)) };
}

/** Sitting with straight legs, the band round the feet and an end in each hand (Drawing.cs, BandRow). */
function bandRow(t, shoulders = 14) {
    const middle = [0, 10.5, -28], up = unit([0, 1, lerp(0.05, -0.04, t)]), chest = add(middle, up, TORSO);
    const bones = person({
        shoulders, middle, chest, head: add(chest, up, 17.3), look: up, floor: MAT,
        leg: s => ({ ball: below([8 * wideOf(shoulders) * s, 8.4, 35.7], -80), pitch: -80, knee: [0, 1, 0] }),
        arm: s => ({ hand: add(chest, [lerp(shoulders - 3, shoulders + 3, t) * s, lerp(-13, -21, t), lerp(36, 11, t)]), elbow: [0.25 * s, -0.4, -1] }),
    });
    const [left, right] = [bones.footL, bones.footR].map(f => inWorld(f, [0, -8.2, 3]));
    return { ...bones, bandL: stretched(grip(bones.handL), left), bandR: stretched(grip(bones.handR), right), bandM: stretched(left, right) };
}

// ---- on hands and knees ----

/** A shin that lies on the floor behind its knee, the top of the foot down. */
const kneeling = (x, knee) => ({ ball: below([x, 9, knee - 31.5], 162), pitch: 162, knee: [0, -1, 1] });
const FLOOR_HAND = { fingers: [0, 0, 1] };

/** One arm ahead and the opposite leg back, and then the other two (Drawing.cs, BirdDog). */
const birdDog = sided((u, shoulders = 14) => {
    const middle = [0, 37, -18], chest = reach(middle, 41.7, TORSO, 1), up = unit(sub(chest, middle)), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, up, 17.3), look: unit(add(up, [0, 0.1, 0])), floor: MAT,
        leg: s => { const l = part(u, s), pitch = lerp(162, 88, l), hip = add(middle, [hipsOf(shoulders) * s, 0, 0]); return { ball: below(mix([8 * wide * s, 9, -49.5], add(hip, [0, 3, -63]), l), pitch), pitch, knee: [0, -1, lerp(1, 0.1, l)] }; },
        arm: s => { const a = rad(94 * part(u, -s)); return { hand: add(add(chest, [shoulders * s, 0, 0]), [0, -39.2 * Math.cos(a), 39.2 * Math.sin(a)]), elbow: [0.6 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }; },
    });
});

/** The back between an arch (0) and round (1); the hands, the knees and the shoulders stay (Drawing.cs, CatCow). */
const catCow = Object.assign((t, shoulders = 14) => {
    const bend = lerp(-22, 50, t), top = [0, 41.6, 21.6]; let lift = lerp(-6, 32, t), spine;
    for (let i = 0; i < 6; i++) { // the pelvis turns until the hips are as high as the thighs hold them
        const a = rad(lift); spine = curled({ o: [0, 0, 0], x: [1, 0, 0], y: [0, Math.sin(a), Math.cos(a)], z: [0, -Math.cos(a), Math.sin(a)] }, bend, 0, 0);
        const rise = inWorld(spine.chest, [0, TORSO, 0])[1]; lift += (top[1] - 37 - rise) / 0.62;
    }
    const by = sub(top, inWorld(spine.chest, [0, TORSO, 0])); for (const n of ['torso', 'waist', 'chest']) spine[n] = { ...spine[n], o: add(spine[n].o, by) };
    const look = unit(add(spine.chest.y, [0, 1, 0], lerp(0.45, -0.25, t)));
    return person({
        shoulders, spine, floor: MAT, head: add(top, look, 17.3), look, leg: s => kneeling(8 * wideOf(shoulders) * s, -18),
        arm: s => ({ hand: [shoulders * s, 2.6, 21.6], elbow: [0.6 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    });
}, { keys: 17 });

/** The pelvis goes back to the heels and the hands stay far ahead (Drawing.cs, ChildPose). */
const childPose = Object.assign((t, shoulders = 14) => {
    const thigh = rad(62 * t), middle = [0, 5.4 + 31.8 * Math.cos(thigh), -18 - 31.8 * Math.sin(thigh)], a = rad(lerp(7, 9, t)), spine = curled({ o: middle, x: [1, 0, 0], y: [0, Math.sin(a), Math.cos(a)], z: [0, -Math.cos(a), Math.sin(a)] }, lerp(2, 30, t), 0, 0);
    const top = inWorld(spine.chest, [0, TORSO, 0]), look = unit([0, lerp(0.05, -0.2, t), 1]);
    return person({
        shoulders, spine, floor: MAT, head: add(top, look, 17.3), look, leg: s => ({ ...kneeling(lerp(9, 12, t) * wideOf(shoulders) * s, -18), knee: [0.25 * s * t, -1 + 0.8 * t, 1] }),
        arm: s => ({ hand: [(shoulders + 1) * s, 2.6, 30], elbow: [s, 0.4, -0.3], ...FLOOR_HAND, palm: [0, s, 0] }),
    });
}, { keys: 17 });

/** One knee on the floor and the other foot ahead: the whole upright body moves ahead (Drawing.cs, HipFlexor). */
function hipFlexor(t, shoulders = 14) {
    const a = rad(lerp(3, 34, t)), knee = -16, middle = [0, 5.3 + 31.8 * Math.cos(a), knee + 31.8 * Math.sin(a)], chest = add(middle, unit([0, 1, 0.02]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.6]), look: [0, 1, 0], floor: MAT,
        leg: s => s > 0 ? { ball: [9 * wide, 0, 39], out: 3, knee: [0.05, 1, 1] } : kneeling(-8 * wide, knee), arm: onHips(middle, shoulders),
    });
}

// ---- on the belly, and with the pelvis high ----

/** On the belly, the chest up by so many degrees. arm(s, shoulder) is as in person(). */
function onBelly(shoulders, lift, arm, leg = s => ({ ball: below([7 * wideOf(shoulders) * s, 8.2, -75.8], 164), pitch: 164, knee: [0, -1, 0] })) {
    const spine = curled({ o: [0, 9.5, -12], x: [1, 0, 0], y: [0, 0, 1], z: [0, -1, 0] }, -lift, 0, 0), { chest } = spine, top = inWorld(chest, [0, TORSO, 0]), up = unit(add(chest.y, [0, 0, 0.35]));
    return person({
        shoulders, spine, floor: MAT, head: add(top, up, 17.2), look: up,
        leg, arm: s => arm(s, add(top, chest.x, shoulders * s)),
    });
}
/** The arms beside the body go up with the chest (Drawing.cs, BackExtension). */
const backRaise = (t, shoulders = 14) => onBelly(shoulders, lerp(4, 32, t), (s, shoulder) => ({ hand: toward(shoulder, [(shoulders + 7) * s, lerp(3, 15, t), shoulder[2] - 38]), elbow: [s, 0.4, 0], fingers: [0, 0, -1], palm: [0, s, 0] }));
/** The long arms, wide ahead with the thumbs up, go a little up (Drawing.cs, ProneRaise). */
const armRaise = (t, shoulders = 14) => onBelly(shoulders, 10, (s, shoulder) => { const way = unit([0.5 * s, lerp(3.2 - shoulder[1], 9, t) / 39, 0.86]); return { hand: add(shoulder, way, 39.4), elbow: [s, 0, -0.5], palm: [0.86, 0, -0.5 * s] }; });

/** Hands and feet on the floor and the pelvis high: the head goes down to before the hands (Drawing.cs, PikePushUp). */
function pikePushUp(t, shoulders = 14) {
    const pitch = lerp(38, 48, t), ankle = sub([0, 0, -52], below([0, 0, 0], pitch)), a = rad(lerp(46, 34, t)), middle = add(ankle, [0, Math.sin(a), Math.cos(a)], 63.2), b = rad(lerp(46, 43, t)), up = [0, -Math.sin(b), Math.cos(b)], chest = add(middle, up, TORSO), wide = wideOf(shoulders), look = unit(mix(add(up, [0, -0.35, -0.2]), [0, -0.53, 0.85], t));
    return person({
        shoulders, middle, chest, head: add(chest, look, 17.3), look, floor: MAT,
        leg: s => ({ ball: [8 * wide * s, 0, -52], pitch, knee: [0, -0.3, 1] }), arm: s => ({ hand: [(shoulders + 2) * s, 2.6, 44.5], elbow: [0.5 * s, 0.3, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    });
}

/** From the hands to the forearms and back, one arm after the other: a quarter for each. Backwards the other arm begins (Drawing.cs, PlankUpDown). */
const plankUpDown = Object.assign((t, shoulders = 14) => {
    const clamp = v => ease(Math.min(1, Math.max(0, v))), down = s => { const at = 4 * t - (s < 0 ? 1 : 0); return at <= 1 ? clamp(at) : 1 - clamp(at - 2); }, [l, r] = [down(1), down(-1)], m = (l + r) / 2;
    const held = [0, 16.8, -66], long = TORSO + THIGH + SHIN - 0.2, high = 41.2 - 17.4 * m * (2.1 - 1.1 * m), along = unit(sub(reach(held, high, long, 1), held)), middle = add(held, along, long - TORSO), wide = wideOf(shoulders);
    const spine = curled({ o: middle, x: [1, 0, 0], y: along, z: unit(cross([1, 0, 0], along)) }, 0, 0, 13 * (r - l)), top = inWorld(spine.chest, [0, TORSO, 0]);
    return person({
        shoulders, spine, floor: MAT, head: add(add(top, along, 17), [0, 1, 0]), look: unit(add(along, [0, 0.14, 0])), headX: [1, 0, 0],
        leg: s => ({ ball: [13 * wide * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }),
        arm: s => { const k = down(s); return { hand: [15 * wide * s, 2.6 + 4 * Math.sin(Math.PI * k), lerp(35, 56, k)], elbow: mix([0.7 * s, 0, -1], [0.1 * s, -1, -0.8], k), ...FLOOR_HAND, palm: [0, s, 0] }; },
    });
}, { keys: 49 });

// ---- at a wall ----

/** The front knee goes to the wall over the toes, and the heel stays (Drawing.cs, AnkleRock). */
function kneeToWall(t, shoulders = 14) {
    const a = rad(lerp(5, 41, t)), b = rad(lerp(27, 50, t)), knee = [0, 7 + SHIN * Math.cos(a), SHIN * Math.sin(a)], middle = add(knee, [0, Math.cos(b), -Math.sin(b)], THIGH - 0.2), chest = add(middle, unit([0, 1, 0.12]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0], wall: 27,
        leg: s => s > 0 ? { ball: [8 * wide, 0, 9], knee: [0, 0, 1] } : { ball: [-8 * wide, 0, -35], pitch: lerp(34, 48, t), knee: [-0.05, 0, 1] },
        arm: s => ({ hand: [(shoulders + 1) * s, 100, 24.4], elbow: [0.6 * s, -1, -0.2], fingers: [0, 1, 0], palm: [0, 0, -s] }),
    });
}

/** Both forearms on the wall slide up; the body comes a little nearer (Drawing.cs, WallSlide). */
function wallSlide(t, shoulders = 14) {
    const high = lerp(104, 124, t), top = 109, near = 26 - Math.sqrt(ARM ** 2 - (high - top) ** 2), chest = [0, top, near], middle = [0, top - Math.sqrt(TORSO ** 2 - 9), near - 3], wide = wideOf(shoulders);
    const bones = person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 0]), look: [0, 1, 0], wall: 30,
        leg: s => ({ ball: [8 * wide * s, 0, 9], out: 3, knee: [0.05 * s, 0, 1] }), arm: s => ({ hand: [shoulders * s, high + FORE, 26.6], elbow: [0, -1, 1], fingers: [0, 1, 0], palm: [0, 0, -s] }),
    });
    bones.wall.y = [0, 1.25, 0]; // a higher one, for the hands
    return bones;
}

/** On the left leg beside a wall, a hand on it: the other leg swings from behind (0) to ahead (1) (Drawing.cs, LegSwing). */
const legSwing = Object.assign((t, shoulders = 14) => {
    const degrees = lerp(-28, 44, t), a = rad(degrees), middle = [4, 69.8, 0], chest = add(middle, [0, 1, 0], TORSO), hip = add(middle, [-hipsOf(shoulders), 0, 0]);
    const bones = person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]),
        leg: s => s > 0 ? { ball: [9 * wideOf(shoulders), 0, 9], out: 4, knee: [0.05, 0, 1] } : { ball: below(add(hip, [-1, -60.5 * Math.cos(a), 60.5 * Math.sin(a)]), 8 - degrees), pitch: 8 - degrees, knee: [0, 0.3, 1] },
        arm: s => s > 0 ? { hand: [35.4, 98, 12], elbow: [0.2, -1, -0.4], fingers: unit([0, 1, 0.35]), palm: [-1, 0, 0], side: [0, 0, -1] } : onHips(middle, shoulders)(s),
    });
    return { ...bones, wall: { o: [38, 0, 4], x: [0, 0, 1], y: [0, 1, 0], z: [1, 0, 0] } };
}, { keys: 17 });

// ---- with dumbbells ----

/** A dumbbell in each closed hand, or in one of them. The hands stay among the bones, and the fists are drawn in their place. */
const grasped = (bones, hands = ['L', 'R']) => {
    for (const n of hands) { const h = bones['hand' + n]; bones['fist' + n] = h; bones['weight' + n] = { ...h, o: inWorld(h, [n === 'L' ? -2.2 : 2.2, -7, 0]) }; }
    return bones;
};
/** One dumbbell that stands in the frame of the chest, so high and so far ahead, between two open hands. */
const HELD = [27, 14.5], cupped = chest => s => ({ hand: inWorld(chest, [5.7 * s, HELD[0] - 7, HELD[1] - 1]), elbow: add(chest.x.map(v => 0.5 * v * s), chest.y, -1), fingers: unit(add(chest.y, chest.z, 0.15)), palm: chest.x });
const withHeld = (bones, chest) => ({ ...bones, weightM: { o: inWorld(chest, [0, ...HELD]), x: chest.x, y: chest.z.map(v => -v), z: chest.y } });
const stood = (shoulders, z = 9) => s => ({ ball: [9 * wideOf(shoulders) * s, 0, z], out: 5, knee: [0.05 * s, 0, 1] });

/** The squat with a dumbbell close to the chest (Drawing.cs, SquatInSpace). */
function gobletSquat(t, shoulders = 14) {
    const bones = squat(t, shoulders), { torso } = bones;
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const { hand, elbow, fingers, palm } = cupped(torso)(s), shoulder = inWorld(torso, [shoulders * s, TORSO, 0]), e = joint(shoulder, hand, ARM, FORE, elbow);
        bones['arm' + n] = frame(shoulder, sub(shoulder, e), torso.x); bones['fore' + n] = frame(e, sub(e, hand), torso.x); bones['hand' + n] = frame(hand, fingers.map(v => -v), palm);
    }
    return withHeld(bones, torso);
}

/** The hinge, the dumbbells close before the legs all the way (Drawing.cs, HipHingeTwo). */
function hingeWeights(t, shoulders = 14) {
    const lean = rad(lerp(2, 62, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(70, 65.5, t), lerp(0, -20, t)], chest = add(middle, up, TORSO);
    return grasped(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.8 * t, 0.8]), look: unit(add(up, [0, 0.12 * t, 0])), leg: stood(shoulders),
        arm: s => { const [x, z] = [Math.max(shoulders - 2.5, 10.9) * s, lerp(14, 16, t)], over = add(chest, [shoulders * s, 0, 0]); return { hand: [x, over[1] - Math.sqrt(39 ** 2 - (x - over[0]) ** 2 - (z - over[2]) ** 2), z], elbow: [s, 0, -0.4], fingers: [0, -1, 0], palm: [0, 0, s] }; },
    }));
}

/** The forearms level and the palms down: only the hands go up and down, from the wrists (Drawing.cs, WristRaise). */
function wristRaise(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), a = rad(lerp(-48, 42, t));
    return grasped(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]), look: unit([0, 1, 0.05]), leg: stood(shoulders),
        arm: s => { const elbow = add(add(chest, [shoulders * s, 0, 0]), unit([0.14 * s, -1, 0.02]), ARM); return { hand: add(elbow, [0, 0, 1], FORE), elbow: [0.1 * s, -1, -1], fingers: [0, Math.sin(a), Math.cos(a)], palm: [0, s * Math.cos(a), -s * Math.sin(a)] }; },
    }));
}

/** From beside the shoulders to over the head (Drawing.cs, Press). */
function overheadPress(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), upper = rad(lerp(136, 13, t)), fore = rad(lerp(3, -5, t)), way = a => [Math.sin(a), Math.cos(a)];
    return grasped(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]), leg: stood(shoulders),
        arm: s => { const [a, b] = [way(upper), way(fore)], e = [s * a[0], a[1], 0.22]; return { hand: add(add(add(chest, [shoulders * s, 0, 0]), unit(e), ARM), [s * b[0], b[1], 0], FORE), elbow: e, palm: [0, 0, -s] }; },
    }));
}

/** The upper arms stay beside the body and the palms come up to the shoulders (Drawing.cs, Curl). */
function armCurl(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), a = rad(lerp(25, 146, t));
    return grasped(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]), leg: stood(shoulders),
        arm: s => { const down = unit([0.17 * s, -1, 0.02]); return { hand: add(add(add(chest, [shoulders * s, 0, 0]), down, ARM), [0, -Math.cos(a), Math.sin(a)], FORE), elbow: [0.1 * s, -0.4, -1], palm: [0, -s * Math.sin(a), -s * Math.cos(a)] }; },
    }));
}

/** Almost straight arms from beside the body out to the height of the shoulders (Drawing.cs, SideRaise). */
function sideRaise(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), upper = rad(lerp(163, 93, t)), fore = rad(lerp(172, 86, t)), ahead = lerp(0.05, 0.2, t);
    return grasped(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]), leg: stood(shoulders),
        arm: s => { const way = a => unit([s * Math.sin(a), Math.cos(a), ahead]); return { hand: add(add(add(chest, [shoulders * s, 0, 0]), way(upper), ARM), way(fore), FORE), elbow: [0.4 * s, 0, -1], side: [-Math.cos(fore), s * Math.sin(fore), 0] }; },
    }));
}

/** Leaning ahead with a straight back, both elbows go up and back (Drawing.cs, RowBoth). */
function rowBoth(t, shoulders = 14) {
    const lean = rad(60), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, 64, -20], chest = add(middle, up, TORSO), a = rad(lerp(-8, 100, t));
    return grasped(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.8, 0.8]), look: unit(add(up, [0, 0.12, 0])), leg: stood(shoulders),
        arm: s => ({ hand: add(add(add(chest, [shoulders * s, 0, 0]), unit([0.24 * s, -Math.cos(a), -Math.sin(a)]), ARM), [0, -1, lerp(0.1, 0, t)], FORE), elbow: [0.3 * s, 0.2, -1] }),
    }));
}

/** The bridge with a dumbbell across the pelvis, a hand on each end (Drawing.cs, WeightedBridge). */
function weightedBridge(t, shoulders = 14) {
    const { torso } = bridge(false)(t, shoulders), chest = add(torso.o, torso.y, TORSO), on = { o: inWorld(torso, [0, 0, 12.4]), x: torso.z, y: torso.y, z: torso.x.map(v => -v) };
    return { ...person({
        shoulders, middle: torso.o, chest, head: add(chest, [0, 0.6, -17.3]), look: unit([0, 0.1, -1]), floor: MAT, leg: s => ({ ball: [8.5 * wideOf(shoulders) * s, 0, 52], knee: [0, 1, 0.3] }),
        arm: s => ({ hand: inWorld(torso, [10.6 * s, 6, 12.6]), elbow: [s, 0.2, 0], fingers: torso.y.map(v => -v), palm: torso.x }),
    }), weightM: on };
}

/** Onto the toes with a dumbbell in the free hand (Drawing.cs, WeightedHeelRaise). */
function weightedHeelRaise(t, shoulders = 14) {
    const bones = heelRaise(t, shoulders), shoulder = bones.armL.o, hand = add(shoulder, [8, -38.4, 0]), e = joint(shoulder, hand, ARM, FORE, [0.4, 0, -1]), X = [1, 0, 0];
    return grasped({ ...bones, armL: frame(shoulder, sub(shoulder, e), X), foreL: frame(e, sub(e, hand), X), handL: frame(hand, sub(e, hand), X) }, ['L']);
}

/** The seated twist and the crunch, holding a dumbbell to the chest (Drawing.cs, TwistInSpace and WeightedCrunch). */
const weightedTwist = sided((u, shoulders = 14) => {
    const a = rad(24), spine = curled({ o: [0, 10.5, -22], x: [1, 0, 0], y: [0, Math.cos(a), -Math.sin(a)], z: [0, Math.sin(a), Math.cos(a)] }, 6, 0, 44 * (2 * u - 1)), { chest } = spine, up = unit([0, 1, -0.1]);
    return withHeld(person({
        shoulders, spine, floor: MAT, head: add(inWorld(chest, [0, TORSO, 0]), up, 17.3), look: up, headX: unit(add([1, 0, 0], chest.x)), leg: s => ({ ball: below([9 * s, 8.8, 30], -14), pitch: -14, knee: [0.12 * s, 1, 0.3] }), arm: cupped(chest),
    }), chest);
});
const weightedCrunch = (t, shoulders = 14) => { const bones = onBack(shoulders, { bend: 34 * t, leg: STANDING, arm: (s, shoulder, { chest }) => cupped(chest)(s) }); return withHeld(bones, bones.chest); };

/** On the back, from the elbows on the floor to straight arms over the chest (Drawing.cs, FloorPress). */
const floorPress = (t, shoulders = 14) => grasped(onBack(shoulders, {
    leg: STANDING, arm: (s, shoulder) => { const out = unit([0.8 * s, -0.36, 0.52]), low = add(add(shoulder, out, ARM), [0, FORE, 0]); return { hand: mix(low, add(shoulder, [0, 39.4, 0]), t), elbow: out, fingers: [0, 1, 0], palm: [0, 0, -s] }; },
}));

// ---- on a step ----

/** A box on the floor between these: to the left side, ahead, and how high. */
const block = ([x0, x1], [z0, z1], high) => ({ o: [(x0 + x1) / 2, 0, (z0 + z1) / 2], x: [x1 - x0, 0, 0], y: [0, high, 0], z: [0, 0, z1 - z0] });
const STEP = 20, BENCH = 29;

/** The left foot stays on the step or the bench and the body comes up over it (Drawing.cs, StepUpInSpace). */
const stepUp = (high, over) => (t, shoulders = 14) => {
    const lean = rad(lerp(16, 2, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(65, 72 + high - 2, t), lerp(-34, 1, t)], chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.6, 0.8]), look: unit(add(up, [0, 0.4, 0])),
        leg: s => s > 0 ? { ball: [9 * wide, high, 9.5], out: 4, knee: [0.08, 0, 1] } : { ball: [-9 * wide, high * t + over * Math.sin(Math.PI * t), lerp(-46, 9.5, t)], out: 4, pitch: 24 * Math.sin(Math.PI * t), knee: [-0.05, 0, 1] },
        arm: s => ({ hand: add(chest, [(shoulders + 6) * s, -38, 3]), elbow: [0.4 * s, 0, -1] }),
    }), step: block([-20, 20], [-17, 33], high) };
};

/** From both feet on the step the right heel goes ahead, and down to the floor (Drawing.cs, StepDownInSpace). */
function stepDown(t, shoulders = 14) {
    const lean = rad(lerp(2, 14, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(70 + STEP, 65, t), lerp(2, -1, t)], chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.6, 0.8]), look: unit(add(up, [0, 0.4, 0])),
        leg: s => s > 0 ? { ball: [9 * wide, STEP, 9.5], out: 4, knee: [0.08, 0, 1] }
            : { ball: [-9 * wide, lerp(STEP, 0, smooth(0.3, 1, t)) + 2 * Math.sin(Math.PI * t), lerp(9.5, 38, smooth(0, 0.45, t))], pitch: -18 * t, knee: [-0.05, 0, 1] },
        arm: onHips(middle, shoulders),
    }), step: block([-20, 20], [-30, 18], STEP) };
}

/** On the front of the left foot at the edge of a step, from a heel that is lower than it to high on the toes; long is from the hip to the ankle (Drawing.cs, HeelRaise). */
const edgeRaise = long => (t, shoulders = 14) => {
    const high = 14, pitch = lerp(-13, 32, t), ankle = sub([0, high, 9], under([0, 0, 0], pitch)), middle = [4.5, ankle[1] + long, ankle[2] + lerp(-2, 1, t) - (63.4 - long)], chest = add(middle, unit([0, 1, 0.04]), TORSO), wide = wideOf(shoulders);
    return { ...person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0], wall: 36,
        leg: s => s > 0 ? { ball: below([9 * wide, ankle[1], ankle[2]], pitch), pitch, knee: [0.05, 0, 1] } : { ball: [-9 * wide, middle[1] - 43, middle[2] - 13], pitch: 26, knee: [-0.05, 0, 1] },
        arm: s => s < 0 ? { hand: [4.5 - shoulders - 2, 116, 33.1], elbow: [-0.5, -1, 0], fingers: [0, 1, 0.02], palm: [1, 0, 0], side: [1, 0, 0] } : onHips(middle, shoulders)(s),
    }), step: block([-18, 22], [5, 27], high) };
};

/** On a straight left leg at the side of a step, a hand on the wall: the free side of the pelvis comes up from below (0) to a little over level (1) (Drawing.cs, PelvicDrop). */
function pelvicDrop(t, shoulders = 14) {
    const degrees = lerp(14, -4, t), a = rad(degrees), x = [Math.cos(a), Math.sin(a), 0], hip = [9, STEP + 70.4, 0], middle = add(hip, x, -hipsOf(shoulders)), spine = curled({ o: middle, x, y: [-Math.sin(a), Math.cos(a), 0], z: [0, 0, 1] }, 0, degrees, 0), top = inWorld(spine.chest, [0, TORSO, 0]), free = add(middle, x, -hipsOf(shoulders));
    return { ...person({
        shoulders, spine, head: add(top, [0, 17.3, 1.4]), look: [0, 1, 0],
        leg: s => s > 0 ? { ball: [9, STEP, 9], out: 3, knee: [0.05, 0, 1] } : { ball: below(add(free, [-2, -62.8, 6]), 12), pitch: 12, knee: [0, 0, 1] },
        arm: s => s > 0 ? { hand: [36.4, 122, 10], elbow: [0.2, -1, -0.4], fingers: unit([0, 1, 0.35]), palm: [-1, 0, 0], side: [0, 0, -1] } : { hand: add(top, [-shoulders - 8, -38, 1]), elbow: [-0.4, 0, -1] },
    }), wall: { o: [39, 0, 4], x: [0, 0, 1], y: [0, 1.3, 0], z: [1, 0, 0] }, step: block([1, 37], [-20, 24], STEP) };
}

// ---- with a chair ----

const SEAT = 36;
/** A chair whose seat is between these two (ahead), its back at the first of them; x is its middle, to the left side. */
const chair = (back, front, x = 0) => {
    const way = Math.sign(front - back), at = (x0, x1, z0, z1, low, high) => ({ ...block([x + x0, x + x1], [Math.min(z0, z1), Math.max(z0, z1)], high - low), o: [x + (x0 + x1) / 2, low, (z0 + z1) / 2] });
    const [near, far] = [front - 3 * way, back + 3 * way];
    return { chair1: at(-19, 19, back, front, SEAT - 4, SEAT), chair2: at(-19, 19, back, far, SEAT + 16, 80), chair3: at(-19, -15.5, back, far, 0, 80), chair4: at(15.5, 19, back, far, 0, 80), chair5: at(-19, -15.5, near, front, 0, SEAT - 4), chair6: at(15.5, 19, near, front, 0, SEAT - 4) };
};
/** The heel lies on something this high, the toes up. */
const heelOn = (x, high, z, knee = [0, 1, 0.2]) => ({ ball: below([x, high + 8.2, z], -70), pitch: -70, knee });
/** From the shoulders on the floor, a pelvis this high. */
const LAID = [0, 11.1, -38], pelvisAt = high => [0, high, LAID[2] + Math.sqrt(TORSO * TORSO - (high - LAID[1]) ** 2)];
const laid = (shoulders, middle, leg) => person({
    shoulders, middle, chest: LAID, head: add(LAID, [0, 0.6, -17.3]), look: unit([0, 0.1, -1]), floor: MAT, leg,
    arm: s => ({ hand: [(shoulders + 7) * s, 3, LAID[2] + 37.5], elbow: [s, -0.2, 0], fingers: [0.05 * s, 0, 1], palm: [0, s, 0] }),
});

/** A straight back that leans ahead, the right hand on a chair and a dumbbell in the left one (Drawing.cs, DumbbellRow). */
function oneArmRow(t, shoulders = 14) {
    const lean = rad(72), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, 62.5, -20], chest = add(middle, up, TORSO), a = rad(lerp(-6, 102, t));
    return { ...grasped(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.9, 0.6]), look: unit(add(up, [0, 0.14, 0])), leg: stood(shoulders),
        arm: s => s > 0 ? { hand: add(add(add(chest, [shoulders, 0, 0]), unit([0.22, -Math.cos(a), -Math.sin(a)]), ARM), [0, -1, 0.05], FORE), elbow: [0.3, 0.2, -1] }
            : { hand: [-shoulders - 1, SEAT + 2.8, 32], elbow: [-0.5, -0.2, -1], fingers: [0, 0, 1], palm: [0, -1, 0] },
    }), ['L']), ...chair(64, 28, -14) };
}

/** The bridge with the heels on the seat, on both or on the left one (Drawing.cs, ChairBridge and ChairSingleBridge). */
const chairBridge = isOne => (t, shoulders = 14) => {
    const middle = pelvisAt(lerp(11, 32, t));
    return { ...laid(shoulders, middle, s => isOne && s < 0 ? straight(add(middle, [-hipsOf(shoulders), 0, 0]), s, lerp(64, 78, t)) : heelOn(8 * wideOf(shoulders) * s, SEAT, 38)), ...chair(66, 30) };
};
/** The crunch with the calves on the seat. */
const chairCrunch = (t, shoulders = 14) => ({ ...onBack(shoulders, { bend: 36 * t, leg: (s, hip) => heelOn(hip[0], SEAT, 37, [0, 1, -0.4]) }), ...chair(50, 14) });

/** From the front of the seat up to standing, without the hands (Drawing.cs, SitToStandInSpace). */
function sitToStand(t, shoulders = 14) {
    const sit = 1 - t, lean = rad(2 + 4 * sit + 30 * Math.sin(Math.PI * sit)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(70, 44, sit), lerp(0, -26, sit)], chest = add(middle, up, TORSO);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.6, 0.8]), look: unit(add(up, [0, 0.4, 0])),
        leg: s => ({ ball: [10 * wideOf(shoulders) * s, 0, 9.5], out: 8, knee: [0.18 * s, 0, 1] }),
        arm: s => ({ hand: add(chest, [lerp(shoulders + 6, shoulders, smooth(0, 0.5, sit)) * s, lerp(-38, -12, sit), lerp(3, 35, sit)]), elbow: [0.4 * s, -0.6, -0.5] }),
    }), ...chair(-52, -16) };
}

/** The top of the right foot on the seat behind, and down on the left leg (Drawing.cs, ChairSplitSquat). */
function chairSplitSquat(t, shoulders = 14) {
    const lean = rad(lerp(4, 12, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, lerp(65, 41, t), lerp(0, -3, t)], chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.4, 0.8]), look: unit(add(up, [0, 0.4, 0])),
        leg: s => s > 0 ? { ball: [9 * wide, 0, 28], out: 3, knee: [0.05, 0, 1] } : { ball: below([-9 * wide, SEAT + 9, -39], 162), pitch: 162, knee: [0, -1, 1] },
        arm: onHips(middle, shoulders),
    }), ...chair(-71, -35) };
}

/** The push-up with the toes on the seat (Drawing.cs, FeetUpPushUp). */
function feetUpPushUp(t, shoulders = 14) {
    const held = [0, SEAT + 16.8, -66], length = TORSO + THIGH + SHIN - 0.2, high = lerp(41.5, 20.5, t), chest = [0, high, held[2] + Math.sqrt(length * length - (high - held[1]) ** 2)], up = unit(sub(chest, held)), middle = add(chest, up, -TORSO);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1.5, 0]), look: unit(add(up, [0, 0.16, 0])), floor: MAT,
        leg: s => ({ ball: [7 * wideOf(shoulders) * s, SEAT, -70.6], pitch: 76, knee: [0, -1, 0] }),
        arm: s => ({ hand: [18 * s, 2.6, 37.5], elbow: [0.75 * s, 0.2, -0.8], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    }), ...chair(-95, -59) };
}

// ---- on a disc ----

const DISC = 9, disc = (x, z, size) => ({ o: [x, DISC / 2, z], x: [size, 0, 0], y: [0, 0, -size], z: [0, 1, 0] });
/** The left foot on the disc, the other one comes off the floor (Drawing.cs, OneLegInSpace). */
function discStand(t, shoulders = 14) {
    const wide = wideOf(shoulders), middle = [lerp(3, 6, t), 69.5 + DISC * t, 0], chest = add(middle, [0, 1, 0], TORSO);
    return { ...person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]),
        leg: s => s > 0 ? { ball: [9 * wide, DISC, 9], out: 5, knee: [0.05, 0, 1] } : { ball: [-11 * wide, (24 + DISC) * t, lerp(9, -9, t)], out: 5 * (1 - t), pitch: 22 * t, knee: [-0.05, 0, 1] },
        arm: onHips(middle, shoulders),
    }), disc: disc(9 * wide, 4, 18) };
}
/** A small squat with both feet on the disc. */
const discSquat = (t, shoulders = 14) => ({ ...Object.fromEntries(Object.entries(squat(0.75 * t, shoulders)).map(([n, f]) => [n, { ...f, o: add(f.o, [0, DISC, 0]) }])), disc: disc(0, 3, 26) });
const discBridge = (t, shoulders = 14) => ({ ...laid(shoulders, pelvisAt(lerp(11, 31, t)), s => ({ ball: [8 * wideOf(shoulders) * s, DISC, 50], knee: [0, 1, 0.3] })), disc: disc(0, 47, 20) });
const discPlank = (t, shoulders = 14) => { const bones = prone(false, DISC)(t, shoulders); return { ...bones, disc: disc(0, bones.foreL.o[2] + 9, 23) }; };

// ---- on a ball ----

const BALL = 20, ball = z => ({ o: [0, BALL, z], x: [BALL, 0, 0], y: [0, BALL, 0], z: [0, 0, BALL] });
/** The pelvis stays up and the heels roll the ball to it and back (Drawing.cs, BallLegCurl). */
const ballCurl = (t, shoulders = 14) => { const z = lerp(56, 27, t); return { ...laid(shoulders, pelvisAt(lerp(26, 33, t)), s => heelOn(6.5 * wideOf(shoulders) * s, 2 * BALL - 1, z)), ball: ball(z + 2) }; };
const ballBridge = (t, shoulders = 14) => ({ ...laid(shoulders, pelvisAt(lerp(11, 25, t)), s => heelOn(6.5 * wideOf(shoulders) * s, 2 * BALL - 2, 51)), ball: ball(45) });
/** The lower back on the ball, and a small crunch from there (Drawing.cs, BallCrunch). */
function ballCrunch(t, shoulders = 14) {
    const bend = lerp(-16, 26, t), a = rad(4), spine = curled({ o: [0, 47.5, 12], x: [1, 0, 0], y: [0, Math.sin(a), -Math.cos(a)], z: [0, Math.cos(a), Math.sin(a)] }, bend, 0, 0), { chest } = spine, look = turned(chest, [0, 0, 0], bend * 0.2 - 3).y, top = inWorld(chest, [0, TORSO, 0]), head = frame(add(top, look, 17.3), look, chest.x);
    return { ...person({
        shoulders, spine, head: head.o, look, headX: chest.x, floor: MAT, leg: s => ({ ball: [13 * s, 0, 58], out: 6, knee: [0.1 * s, 1, 0.3] }), arm: s => atEars(s, null, spine, head),
    }), ball: ball(-1) };
}
/** Kneeling with the forearms on the ball, until the shoulders, the pelvis and the knees are in one line (Drawing.cs, BallPlank). */
function ballPlank(t, shoulders = 14) {
    const held = [0, 5.5, -27.5], chest = [0, 59, lerp(16.5, 21, t)], middle = joint(held, chest, THIGH, TORSO, [0, 0.4, -1]), up = unit(sub(chest, middle)), wide = wideOf(shoulders), at = 26.5;
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.1, 0])), floor: MAT, leg: s => kneeling(8 * wide * s, held[2]),
        arm: s => ({ hand: [4.5 * s, 36.6, at + 13.5], elbow: [0.25 * s, -1, -0.4], fingers: unit([-0.1 * s, -0.55, 1]), palm: unit([0, s, 0.5 * s]) }),
    }), ball: ball(at) };
}

// ---- what the ones below need ----

/** A foot that goes any way: its ankle, where the toes point and the way up the shin. */
const free = (ankle, toes, up, knee) => ({ ankle, toes: unit(toes), up, knee });
/** The arms of a pose that is there already, from the same shoulders. arm(s, shoulder) is as in person(). */
function rearm(bones, arm, sides = [1, -1]) {
    const all = { ...bones };
    for (const s of sides) {
        const n = s > 0 ? 'L' : 'R', shoulder = bones['arm' + n].o, { x } = bones.chest ?? bones.torso, { hand, elbow, fingers, palm, side = x } = arm(s, shoulder), e = joint(shoulder, hand, ARM, FORE, elbow);
        all['arm' + n] = frame(shoulder, sub(shoulder, e), side); all['fore' + n] = frame(e, sub(e, hand), side); all['hand' + n] = frame(hand, fingers ? fingers.map(v => -v) : sub(e, hand), palm ?? side);
    }
    return all;
}
/** The hands are closed round something. */
const closed = (bones, hands = ['L', 'R']) => ({ ...bones, ...Object.fromEntries(hands.map(n => ['fist' + n, bones['hand' + n]])) });
/** A hand round a bar that goes through this point: where the fingers point, and where the palm looks. */
const holding = (point, fingers, palm, s, elbow) => ({ hand: add(add(point, fingers, -7), palm, -2.2), fingers, palm: palm.map(v => -v * s), elbow });
/** A round pole between two points. */
const pole = (from, to, thick = 1.4) => { const { o, x, y, z } = stretched(from, to); return { o, x: x.map(v => v * thick), y, z: z.map(v => v * thick) }; };
const poles = list => Object.fromEntries(list.map(([from, to, thick], i) => ['pole' + (i + 1), pole(from, to, thick)]));
/** A wall that is seen from ahead of a person who has it behind the back. */
const wallBehind = z => ({ o: [0, 0, z], x: [-1, 0, 0], y: [0, 1, 0], z: [0, 0, -1] });
/** Hands that hold each other's side, crossed before the chest. */
const crossed = chest => s => ({ hand: inWorld(chest, [-6.5 * s, 29 + 2.5 * s, 11.8 + 2.2 * s]), elbow: add(add(chest.x.map(v => v * s), chest.y, -1.6), chest.z, 0.6), fingers: unit(add(add(chest.x.map(v => -v * s), chest.y, 0.35), chest.z, -0.45)), palm: chest.z.map(v => v * s) });
/** A place that goes on evenly round and round: on the floor from ahead (1) to behind (-1), and in the air ahead again; and how high it is then. */
const walk = t => { const at = t - Math.floor(t); return at < 0.5 ? [1 - 4 * at, 0] : [-Math.cos(Math.PI * (2 * at - 1)), Math.sin(Math.PI * (2 * at - 1))]; };
const inTheTurn = t => (1 - Math.cos(2 * Math.PI * t)) / 2;

// ---- with an ab wheel ----

const WHEEL = 7.5, WHEEL_ARM = 46.4; // its size, and from the shoulder to the handle in a closed hand
/**
 * On the knees with a wheel: from the hips over the knees and the wheel under the shoulders (0) to one line from the knees to the shoulders, so many degrees over the floor (1) (Drawing.cs, OnWheel).
 * aside is how far to the left the wheel goes (to the right when negative), and the chest goes a part of it. knees is where they are.
 */
function onWheel(t, shoulders, low, knees, aside = 0) {
    const along = (degrees, round = 0) => [Math.sin(rad(round)) * Math.cos(rad(degrees)), Math.sin(rad(degrees)), Math.cos(rad(round)) * Math.cos(rad(degrees))], wide = wideOf(shoulders);
    const x = aside * t, heading = 0.5 * aside * smooth(0, 0.35, t), axle = [Math.cos(rad(heading)), 0, -Math.sin(rad(heading))];
    const middle = add([0, 5.5, knees], along(lerp(95, low, t)), THIGH), up = along(lerp(22, low, t), 0.7 * x), chest = add(middle, up, TORSO); // the pelvis and the shoulders stay square
    const handle = (z, s) => add([x, WHEEL, z], axle, 9.5 * s), shoulder = s => add(chest, [shoulders * s, 0, 0]), long = z => Math.max(...[1, -1].map(s => { const d = sub(handle(z, s), shoulder(s)); return Math.sqrt(dot(d, d)); }));
    let [from, to] = [chest[2], chest[2] + WHEEL_ARM]; for (let i = 0; i < 24; i++) { const z = (from + to) / 2; if (long(z) < WHEEL_ARM) from = z; else to = z; } // as far as the longer arm reaches
    const roll = from / WHEEL, [c, d] = [Math.cos(roll), Math.sin(roll)], ahead = [Math.sin(rad(heading)), 0, Math.cos(rad(heading))];
    return { ...closed(person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 0.6, 0]), look: unit(add(up, [0, 0.1, 0])), floor: MAT, leg: s => kneeling(8 * wide * s, knees),
        arm: s => { const way = unit(sub(handle(from, s), shoulder(s))), palm = unit(cross(axle, way)); return holding(handle(from, s), way, palm[1] > 0 || palm[2] > 0.2 ? palm.map(v => -v) : palm, s, [0.6 * s, 0.2, -0.8]); },
    })), wheel: { o: [x, WHEEL, from], x: [ahead[0] * c, -d, ahead[2] * c], y: [ahead[0] * d, c, ahead[2] * d], z: axle } };
}
const wheelHold = (t, shoulders = 14) => onWheel(t, shoulders, 31, -30);
const wheelShort = (t, shoulders = 14) => ({ ...onWheel(t, shoulders, 24, -36), wall: { o: [0, 0, onWheel(1, shoulders, 24, -36).wheel.o[2] + WHEEL], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] } });
const wheelRollout = (t, shoulders = 14) => onWheel(t, shoulders, 14, -42);
/** To the left (1), the middle (a half) and the right (0). */
const wheelDiagonal = Object.assign((u, shoulders = 14) => onWheel(Math.abs(2 * u - 1), shoulders, 19, -42, 15 * Math.sign(2 * u - 1)), { keys: 29 });

// ---- stretches ----

/** The left forearm on a wall beside the body, and the chest turns away from it (Drawing.cs, ChestStretchInSpace). */
function chestStretch(t, shoulders = 14) {
    const turn = -36 * t, c = Math.cos(rad(turn)), sn = Math.sin(rad(turn)), elbow = [35, 109, -2], z = lerp(0, 1.5, t), at = z - shoulders * sn, middle = [elbow[0] - Math.sqrt(ARM ** 2 - 1 - (at - elbow[2]) ** 2) - shoulders * c, 69, z], chest = add(middle, [0, 1, 0], TORSO), hand = add(elbow, [0, 1, 0.05], FORE);
    const shoulder = add(chest, [c, 0, -sn], shoulders);
    return { ...person({
        shoulders, middle, chest, turn, head: add(chest, [0, 17.3, 1.4]),
        leg: s => ({ ball: [9 * wideOf(shoulders) * s + 3, 0, 9 + 5 * s], out: -14 * s, knee: [-0.2, 0, 1] }),
        arm: s => s > 0 ? { hand, elbow: sub(elbow, add(shoulder, hand).map(v => v / 2)), fingers: [0, 1, 0.05], palm: [-1, 0, 0], side: [0, 0, -1] } : { hand: add(middle, add([-1.15 * shoulders * c, 10, 1.15 * shoulders * sn], [sn, 0, c])), elbow: [-c, 0, sn - 0.6], fingers: unit([0.25, -0.25, 1]) },
    }), wall: { o: [38, 0, 4], x: [0, 0, 1], y: [0, 1.1, 0], z: [1, 0, 0] } };
}

/** The left arm straight ahead with the palm up; its fingers go down, and the right hand brings them toward the body (Drawing.cs, ForearmStretch). */
function forearmStretch(t, shoulders = 14) {
    const turn = 24 * smooth(0.2, 1, t), X = [Math.cos(rad(turn)), 0, -Math.sin(rad(turn))], middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), [near, far] = [add(chest, X, shoulders), add(chest, X, -shoulders)]; // the chest turns a little, so that the other hand gets there
    const a = rad(lerp(0, 76, smooth(0, 0.7, t))), left = add(near, unit([-0.3, -0.02, 0.95]), 39.2), fingers = [0, -Math.sin(a), Math.cos(a)], k = smooth(0.35, 1, t), held = add(add(add(left, fingers, 8.2), [0, Math.cos(a), Math.sin(a)], 4.1 + 6 * Math.sin(Math.PI * k)), [-6.4, 0, 0]);
    return person({
        shoulders, middle, chest, turn, head: add(chest, [0, 17.3, 1.4]), look: unit([0, 1, 0.04]), leg: stood(shoulders),
        arm: s => s > 0 ? { hand: left, elbow: [0.3, -1, 0], fingers, palm: [0, -Math.cos(a), -Math.sin(a)] }
            : { hand: mix(add(far, [3, -25, 24]), held, k), elbow: [-1, -0.7, -0.2], fingers: unit([1, 0.1, lerp(0.8, 0.25, k)]), palm: unit([lerp(0.8, 0.25, k), -Math.cos(a) * k, -lerp(1, Math.sin(a), k)]) }, // the fingers of the other hand lie across the palm
    });
}

/** On hands and knees: the left hand from under the body (0) to the ceiling (1), and the chest with it (Drawing.cs, BackRotation). */
const backRotation = sided((t, shoulders = 14) => {
    const middle = [0, 37, -18], round = lerp(-22, 54, t), along = unit([0, 4.7 + shoulders * Math.sin(rad(round)) * (round < 0 ? 1 : 0.45), 39.7]), wide = wideOf(shoulders), spine = curled({ o: middle, x: [1, 0, 0], y: along, z: cross([1, 0, 0], along) }, 0, 0, round), top = inWorld(spine.chest, [0, TORSO, 0]), headX = unit(add(spine.chest.x, [1, 0, 0], 0.25));
    return person({
        shoulders, spine, floor: MAT, headX, head: add(top, along, 17.3), look: unit(add(along, [0, 0.1, 0])), leg: s => kneeling(8 * wide * s, -18),
        arm: (s, a = rad(lerp(-58, 172, t))) => s < 0 ? { hand: [-shoulders + 1, 2.6, top[2] - 1], elbow: [-0.8, 0, -1], ...FLOOR_HAND, palm: [0, -1, 0] }
            : { hand: add(add(top, spine.chest.x, shoulders), [Math.sin(a), -Math.cos(a), 0.04], lerp(29.5, 39.2, smooth(0.35, 0.75, t))), elbow: [0.4, 0.2, -1], side: [Math.cos(a), Math.sin(a), 0] },
    });
});

/** The left arm over the head and the body bends to the right, a hand on the hip (Drawing.cs, SideStretch). */
function sideStretch(t, shoulders = 14) {
    const middle = [3 * t, 69.4, 0], spine = curled({ o: middle, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, 0, -30 * t, 0), { chest } = spine, top = inWorld(chest, [0, TORSO, 0]), look = turned(chest, [0, 0, 0], 0, -6 * t).y;
    return person({
        shoulders, spine, head: add(add(top, look, 17.3), [0, 0, 1.4]), look, headX: chest.x, leg: stood(shoulders),
        arm: s => s > 0 ? { hand: add(inWorld(chest, [shoulders, TORSO, 0]), unit(add(add(chest.y, chest.x, lerp(0.08, -0.22, t)), chest.z, 0.05)), 39), elbow: add(chest.x, chest.y, 0.2), palm: add(chest.x, chest.z, 0.2) } : onHips(middle, shoulders)(s),
    });
}

/** Sitting with the soles together, and a little ahead with a long back (Drawing.cs, InnerThighStretch). */
function innerThigh(t, shoulders = 14) {
    const lean = rad(lerp(15, 32, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, 10.5, -22], chest = add(middle, up, TORSO);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.5, 0.8]), look: unit(add(up, [0, 0.25, 0])), floor: MAT,
        leg: s => free([7.4 * s, 5.8, 4], [-0.02 * s, 0, 1], [s, 0.12, 0], [s, 0.35, 0.3]), arm: s => ({ hand: [9.5 * s, 14, 1.5], elbow: [s, 0, -0.3], fingers: unit([-0.4 * s, -0.45, 1]), palm: unit([0.5 * s, s, 0.3 * s]) }),
    });
}

/** On the back, the left ankle on the right thigh, which the hands bring nearer (Drawing.cs, GluteStretch). */
function gluteStretch(t, shoulders = 14) {
    const a = rad(lerp(114, 129, t)), thigh = [0, Math.sin(a), Math.cos(a)], front = [0, thigh[2], -thigh[1]], knee = add(add(LYING.o, [-hipsOf(shoulders), 0, 0]), thigh, THIGH), ahead = unit([0, lerp(-0.1, 0.25, t), 1]);
    return onBack(shoulders, {
        bend: 6,
        leg: s => s > 0 ? free(add(add(knee, thigh, -6), add([-6, 0, 0], front, 9)), add(thigh, front, 0.5), [1, 0.1, 0], [1, 0.5, 0.2]) : free(add(knee, ahead, SHIN), [0, 0.95, 0.2], ahead.map(v => -v), [0, 1, -0.7]),
        arm: s => ({ hand: add(add(knee, thigh, -20), [8.5 * s, -2, 0]), elbow: [s, -0.2, 0.3], fingers: unit([-0.75 * s, 0, 0.8]), palm: [0.7, 0, 0.7 * s] }),
    });
}

/** On the right leg with a hand on the wall, the left heel to the buttock and the hand on its foot (Drawing.cs, ThighFrontStretch). */
const thighFront = sided((t, shoulders = 14) => {
    const middle = [-4.5, 69.6, 0], chest = add(middle, unit([0, 1, 0.03]), TORSO), wide = wideOf(shoulders), hip = add(middle, [hipsOf(shoulders), 0, 0]), bend = rad(lerp(8, 152, smooth(0, 0.85, t))), a = rad(lerp(2, -7, t) + 36 * Math.sin(Math.PI * t)), knee = add(hip, [0, -Math.cos(a), Math.sin(a)], THIGH);
    const ankle = add(knee, [0, -Math.cos(bend), -Math.sin(bend)], SHIN - 0.1), pitch = bend * 180 / Math.PI + lerp(-12, 66, smooth(0.35, 1, t)), p = rad(pitch), toes = [0, -Math.sin(p), Math.cos(p)], top = cross(toes, [1, 0, 0]), foot = add(add(ankle, toes, 8), top, 3), beside = add(chest, [shoulders + 6, -38.5, 0]), held = add(foot, [1.5, 9, -1]);
    const over = add(chest, [shoulders, 0, 0]);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0], wall: 35.5,
        leg: s => s < 0 ? { ball: [-9 * wide, 0, 9], out: 3, knee: [-0.05, 0, 1] } : { ball: below(ankle, pitch), pitch, knee: sub(knee, add(hip, ankle).map(v => v / 2)) },
        arm: s => s < 0 ? { hand: [-4.5 - shoulders - 1, 104, 32.6], elbow: [-0.5, -1, 0], fingers: [0, 1, 0.02], palm: [1, 0, 0], side: [1, 0, 0] } : { hand: toward(over, mix(beside, held, smooth(0.35, 1, t)), Math.min(39.3, Math.hypot(...sub(mix(beside, held, smooth(0.35, 1, t)), over)))), elbow: [0.6, 0, -1], fingers: unit(mix([0, -1, 0], [-0.2, -1, 0.3], t)) },
    });
});

/** Both hands on the wall, the left leg straight behind with its heel down, and the body comes nearer (Drawing.cs, CalfStretch). */
function calfStretch(t, shoulders = 14) {
    const heel = -54, z = lerp(-27, -18, t), middle = [0, 7 + Math.sqrt(63.4 ** 2 - (z - heel) ** 2), z], up = unit([0, 1, lerp(0.2, 0.3, t)]), chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.4, 0.4]), look: unit(add(up, [0, 0.4, 0])), wall: 23,
        leg: s => ({ ball: [8 * wide * s, 0, s > 0 ? heel + 9 : 9], knee: [0.03 * s, 0, 1] }), arm: s => ({ hand: [(shoulders + 1) * s, 103, 20.4], elbow: [0.6 * s, -1, -0.2], fingers: [0, 1, 0], palm: [0, 0, -s] }),
    });
}

/** On the back, the hands behind the left thigh, and that knee straightens (Drawing.cs, HamstringStretch). */
function hamstring(t, shoulders = 14) {
    const a = rad(106), thigh = [0, Math.sin(a), Math.cos(a)], b = rad(lerp(8, 98, t)), shin = [0, Math.sin(b), Math.cos(b)];
    return onBack(shoulders, {
        bend: 5,
        leg: (s, hip) => { const knee = add(hip, thigh, THIGH), ankle = add(knee, shin, SHIN - 0.1); return s < 0 ? STANDING(s) : free(ankle, add([0, Math.cos(b), -Math.sin(b)], shin, 0.35), shin.map(v => -v), add(sub(knee, add(hip, ankle).map(v => v / 2)), [0, 0.02, -0.1])); },
        arm: s => ({ hand: add(add([hipsOf(shoulders), 11, 2], thigh, 13), [8.5 * s, -2, 0]), elbow: [s, -0.2, 0.3], fingers: unit([-0.75 * s, 0, 0.8]), palm: [0.7, 0, 0.7 * s] }),
    });
}

// ---- on the back, the feet on a wall ----

/** The knees and the hips bent as on a chair, the soles on the wall. */
const onWall = (s, hip) => footAt(hip, 32, 31, 90), LOW_WALL = { o: [0, 0, 41.2], x: [1, 0, 0], y: [0, 0.75, 0], z: [0, 0, 1] }, NEAR_WALL = { ...LOW_WALL, o: [0, 0, 18.5] };
const wallCrunch = (t, shoulders = 14) => ({ ...onBack(shoulders, { bend: 38 * t, leg: onWall }), wall: LOW_WALL });
const wallTwist = sided((u, shoulders = 14) => { const t = 2 * u - 1; return { ...onBack(shoulders, { bend: 34 * Math.abs(t), round: 30 * t, leg: onWall }), wall: LOW_WALL }; });
const wallMarch = sided((u, shoulders = 14) => ({ ...onBack(shoulders, { leg: (s, hip) => { const k = part(u, s); return footAt(hip, lerp(32, 13, k), lerp(31, 26, k), lerp(90, 62, smooth(0, 0.5, k))); }, arm: beside }), wall: LOW_WALL }));
const wallToeReach = (t, shoulders = 14) => ({ ...toeReach(t, shoulders), wall: NEAR_WALL });
/** The straight legs together, from side to side on the wall (Drawing.cs, WallSway). */
const wallSway = sided((u, shoulders = 14) => {
    const k = 2 * u - 1, a = rad(33 * k), long = lerp(62.4, 58.6, Math.abs(k)), over = ([x, y, z]) => [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a), z];
    return { ...onBack(shoulders, {
        leg: s => free(add([0, 11, 8.6], over([3.7 * s, long, 0])), over([0, 0.56, -0.83]), over([0, -1, 0]), over([0, 0.4, -1])),
        arm: (s, shoulder) => ({ hand: add(shoulder, [38.4 * s, -8, 0]), elbow: [0, -0.2, -1], fingers: unit([s, -0.05, 0]), palm: [0, -s, 0], side: [0, 0, 1] }),
    }), wall: { ...NEAR_WALL, x: [1.5, 0, 0] } };
});
const wallSideReach = sided((u, shoulders = 14) => ({ ...onBack(shoulders, {
    bend: 24, side: 20 * (2 * u - 1), leg: (s, hip) => straight(hip, s, 84), arm: (s, shoulder) => ({ hand: toward(shoulder, [(hipsOf(shoulders) + 11) * s, 30, 4], lerp(32, 39.3, (1 + s * (2 * u - 1)) / 2)), elbow: [s, 0.2, -0.2] }),
}), wall: NEAR_WALL }));

// ---- sitting, the hands behind ----

/** A straight leg from the hip: so many degrees over the floor, and to the left side. */
const straightOut = (hip, over, side, long = 63.2) => { const [a, b] = [rad(over), rad(side)], way = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]; return free(add(hip, way, long), add([-way[0] * Math.sin(a), Math.cos(a), -way[2] * Math.sin(a)], way, 0.5), way.map(v => -v), [0, 1, 0]); };
function sits(shoulders, leg, lean = 42) {
    const a = rad(lean), up = [0, Math.cos(a), -Math.sin(a)], middle = [0, 11, -20], chest = add(middle, up, TORSO);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1.5, 2]), look: unit(add(up, [0, 0.35, 0.2])), floor: MAT, leg: s => leg(s, add(middle, [hipsOf(shoulders) * s, 0, 0])),
        arm: s => ({ hand: [(shoulders + 4) * s, 2.6, chest[2] - 5], elbow: [0.4 * s, 0.1, -1], fingers: unit([0.35 * s, 0, 1]), palm: [0, s, 0] }),
    });
}
const kneesIn = (t, shoulders = 14) => sits(shoulders, (s, hip) => footAt(hip, lerp(62, 25, t), lerp(9, 16, t), lerp(58, 20, t)));
const legCircles = sided((t, shoulders = 14) => sits(shoulders, (s, hip) => straightOut(hip, 23 + 14 * Math.cos(2 * Math.PI * t), 22 * Math.sin(2 * Math.PI * t) - 3 * s)));
const BOTTLE = { o: [0, 0, 25], x: [1, 0, 0], y: [0, 0, 1], z: [0, 1, 0] };
const legsOver = sided((u, shoulders = 14) => { const t = 2 * u - 1; return { ...sits(shoulders, (s, hip) => straightOut(hip, 1 + 29 * (1 - t * t), 30 * t - 3 * s)), bottle: BOTTLE }; });
const openClose = (t, shoulders = 14) => ({ ...sits(shoulders, (s, hip) => straightOut(hip, lerp(30, 7, t), lerp(-3, 30, t) * s)), bottle: BOTTLE });
/** The shins level and the arms ahead (Drawing.cs, Boat). */
function boat(t, shoulders = 14) {
    const a = rad(lerp(28, 34, t)), up = [0, Math.cos(a), -Math.sin(a)], middle = [0, 10.5, -20], chest = add(middle, up, TORSO);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1.5, 2]), look: unit(add(up, [0, 0.4, 0.2])), floor: MAT,
        leg: s => footAt(add(middle, [hipsOf(shoulders) * s, 0, 0]), lerp(42, 52, t), lerp(-3, 24.5, t), lerp(0, 38, t)), arm: s => ({ hand: add(add(chest, [shoulders * s, 0, 0]), unit([0.13 * s, lerp(-0.35, -0.1, t), 1]), 39), elbow: [s, -0.4, 0], palm: [1, 0, 0] }),
    });
}

/** From sitting to one line from the heels to the shoulders, face up (Drawing.cs, ReversePlank). */
function reversePlank(t, shoulders = 14) {
    const a = rad(lerp(40, 71.4, t)), middle = [0, lerp(10.5, 28.6, t), lerp(-11, -8, t)], up = [0, Math.cos(a), -Math.sin(a)], chest = add(middle, up, TORSO);
    return person({
        shoulders, middle, chest, head: add(chest, unit(add(up, [0, lerp(0.3, 0.05, t), 0])), 17.3), look: unit(add(up, [0, lerp(0.4, 0.05, t), 0])), floor: MAT, leg: s => heelOn(7 * wideOf(shoulders) * s, 0, 51.5, [0, 1, 0]),
        arm: s => ({ hand: [(shoulders + 2) * s, 2.6, -46], elbow: [0.3 * s, 0.1, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    });
}

// ---- on the hands ----

/** The arms stay straight: the chest sinks between the shoulders (0), and the floor is pushed away (1) (Drawing.cs, BladePushUp). */
function bladePushUp(t, shoulders = 14) {
    const line = pushUp(0, shoulders).torso, high = lerp(37.5, 45.5, t), middle = line.o, chest = reach(middle, high, TORSO, 1), up = unit(sub(chest, middle)), top = [0, 41.5, chest[2]];
    return person({
        shoulders, middle, chest, slide: sub(top, chest), head: add(add(top, up, 17), [0, lerp(1, -1, t), 0]), look: unit(add(up, [0, 0.1, 0])), floor: MAT,
        leg: s => ({ ball: [7 * wideOf(shoulders) * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }), arm: s => ({ hand: [(shoulders + 2) * s, 2.6, chest[2] - 1], elbow: [0.6 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    });
}

/** On the belly: one arm and the opposite leg a little up, and then the other two (Drawing.cs, BellySwim). */
const bellySwim = sided((u, shoulders = 14) => onBelly(shoulders, 10, (s, shoulder) => ({ hand: add(shoulder, unit([0.1 * s, (lerp(5.5, 19, part2(u, -s)) - shoulder[1]) / 38, 1]), 39.3), elbow: [s, 0.2, 0], fingers: [0, 0.05, 1], palm: [0, s, 0] }), s => {
    const k = part2(u, s), high = lerp(8.2, 23, k), pitch = lerp(164, 172, k); return { ball: below([7 * wideOf(shoulders) * s, high, -12 - Math.sqrt(63.95 ** 2 - (high - 9.5) ** 2)], pitch), pitch, knee: [0, -1, 0] };
}));
/** Without a stop in the middle: one comes down while the other one goes up. */
const part2 = (u, s) => s > 0 ? u : 1 - u;

/** On hands and feet, the knees close to the floor: a hand and the opposite foot go together (Drawing.cs, BearCrawl). */
const bearCrawl = sided((t, shoulders = 14) => {
    const middle = [0, 41.5, -18], chest = reach(middle, 41.6, TORSO, 1), up = unit(sub(chest, middle)), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, up, 17.3), look: unit(add(up, [0, 0.12, 0])), floor: MAT,
        leg: s => { const [z, y] = walk(t + (s > 0 ? 0 : 0.5)); return { ball: [8.5 * wide * s, 5 * y, -47 + 6 * z], pitch: 62, knee: [0.1 * s, -1, 1] }; },
        arm: s => { const [z, y] = walk(t + (s > 0 ? 0.5 : 0)); return { hand: [(shoulders + 0.5) * s, 2.6 + 5 * y, chest[2] + 1 + 6 * z], elbow: [0.7 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }; },
    });
});

/** Face up on hands and feet, the hips a little over the floor (Drawing.cs, CrabWalk). */
const crabWalk = sided((t, shoulders = 14) => {
    const a = rad(62), up = [0, Math.cos(a), -Math.sin(a)], middle = [0, 20, -4], chest = add(middle, up, TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 16), [0, 5, 3]), look: unit(add(up, [0, 0.55, 0.1])), floor: MAT,
        leg: s => { const [z, y] = walk(t + (s > 0 ? 0 : 0.5)); return { ball: [9 * wide * s, 5 * y, 44 + 6 * z], knee: [0.05 * s, 1, 0.3] }; },
        arm: s => { const [z, y] = walk(t + (s > 0 ? 0.5 : 0)); return { hand: [(shoulders + 3) * s, 2.6 + 4 * y, chest[2] - 2 + 5 * z], elbow: [0.4 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }; },
    });
});

/** Low over the floor: a knee beside the elbow while the opposite hand reaches ahead. A half of the way for each side (Drawing.cs, LizardCrawl). */
const lizardCrawl = sided((t, shoulders = 14) => {
    const k = t <= 0.5 ? 2 * t : 2 - 2 * t, chest = [0, 23, 18], middle = reach(chest, 24, TORSO, -1), up = unit(sub(chest, middle)), wide = wideOf(shoulders), isFirst = t < 0.5;
    return person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 2, 0]), look: unit(add(up, [0, 0.2, 0])), floor: MAT,
        leg: s => { // what goes ahead is in the air, and what goes back pushes the floor
            const l = s > 0 ? k : 1 - k, isUp = s > 0 === isFirst, pitch = lerp(76, 58, l), lift = isUp ? 5 * Math.sin(Math.PI * l) : 0;
            return { ball: [lerp(9 * wide, 21, l) * s, lift, lerp(-84, -29, l)], pitch, out: 12 * l, knee: [lerp(0.35, 1, smooth(0, 0.3, l)) * s, lerp(-1, -0.12, smooth(0, 0.4, l)), 0.55] };
        },
        arm: s => { const l = s > 0 ? 1 - k : k, isUp = s < 0 === isFirst; return { hand: [(shoulders + lerp(5, 3, l)) * s, 2.6 + (isUp ? 5 * Math.sin(Math.PI * l) : 0), lerp(15, 46, l)], elbow: [s, 0.35, -0.7], ...FLOOR_HAND, palm: [0, s, 0] }; },
    });
});

// ---- standing ----

/** Up onto the toes with the long arms over the head, one hand on the other (Drawing.cs, ArrowOnToes). */
function arrowOnToes(t, shoulders = 14) {
    const pitch = 34 * t, ankle = sub([0, 0, 9], below([0, 0, 0], pitch)), middle = [0, ankle[1] + 63.2, lerp(0, 5, t)], chest = add(middle, [0, 1, 0], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1]), look: [0, 1, 0], leg: s => ({ ball: [5.5 * wide * s, 0, 9], out: 3, pitch, knee: [0.05 * s, 0, 1] }),
        arm: s => ({ hand: add(chest, [1.4 * s, lerp(33.5, 36.4, t), 2 + 1.3 * s]), elbow: [s, 0, 0.1], fingers: unit([-0.12 * s, 1, 0]), palm: [0, 0, -s], side: [0.4, 0, -s] }),
    });
}

/** Leaning ahead, the arms go round as in front crawl, one half a turn after the other (Drawing.cs, CrawlArms). */
const crawlArms = Object.assign((t, shoulders = 14) => {
    const lean = rad(58), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, 63, -17], roll = 16 * Math.sin(2 * Math.PI * t), spine = curled({ o: middle, x: [1, 0, 0], y: up, z: cross([1, 0, 0], up) }, 0, 0, roll), top = inWorld(spine.chest, [0, TORSO, 0]);
    return person({
        shoulders, spine, headX: [1, 0, 0], head: add(add(top, up, 17.3), [0, 0.8, 0.8]), look: unit(add(up, [0, 0.12, 0])), leg: stood(shoulders),
        arm: s => {
            const at = 2 * ((t + (s > 0 ? 0 : 0.5)) % 1), a = 78 + 180 * at, b = at <= 1 ? a + 28 * Math.sin(Math.PI * at) : 258 - 180 * (at - 1), wide = at > 1 ? 0.75 * Math.sin(Math.PI * (at - 1)) : 0.12 * Math.sin(Math.PI * at), way = (d, x) => unit([x * s, Math.cos(rad(d)), Math.sin(rad(d))]);
            const shoulder = add(top, spine.chest.x, shoulders * s), elbow = add(shoulder, way(a, wide), ARM), hand = add(elbow, way(b, 0.05), FORE); return { hand, elbow: add(sub(elbow, add(shoulder, hand).map(v => v / 2)), [0.02 * s, 0.01, 0]) };
        },
    });
}, { keys: 37 });

/** The feet change ahead and behind with a small jump, and the opposite arm goes with each (Drawing.cs, SplitJack). */
const splitJack = Object.assign((u, shoulders = 14) => {
    const air = 5 * Math.sin(Math.PI * u), middle = [0, 67 + air, 0], chest = add(middle, unit([0, 1, 0.04]), TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0],
        leg: s => { const l = part2(u, s); return { ball: [8 * wide * s, air, lerp(-11, 25, l)], pitch: lerp(26, 4, l), knee: [0.05 * s, 0, 1] }; }, arm: swinging(chest, shoulders, u, 44, 34),
    });
}, { keys: 29 });

/** Open and crossed, and open and crossed the other way: a quarter for each (Drawing.cs, CrossJack). */
const crossJack = Object.assign((t, shoulders = 14) => {
    const cross = inTheTurn(2 * t), front = t < 0.5 ? 1 : -1, air = 5 * inTheTurn(4 * t), middle = [0, 69 - 4.6 * (1 - cross) + air, 0], chest = add(middle, [0, 1, 0], TORSO), wide = wideOf(shoulders);
    return person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]),
        leg: s => ({ ball: [lerp(27 * wide, -6, cross) * s, air, 8 + 8 * front * s * cross], out: 8 * (1 - cross), pitch: 10 * inTheTurn(4 * t), knee: [0.15 * s * (1 - cross), 0, 1] }),
        arm: s => { const a = rad(lerp(4, 118, cross)), far = lerp(39.2, 27 + 2 * front * s, cross); return { hand: add(chest, [shoulders * s + far * Math.cos(a) * s, lerp(-1, -9 + 2.5 * front * s, cross), far * Math.sin(a) + 1.5 * front * s * cross]), elbow: [0.7 * s, -1, 0.1], palm: unit([-0.2, s * (1 - cross) + 0.2 * s, -s * cross]) }; },
    });
}, { keys: 49 });

/** On the left leg before a post, the hands slide down on it (Drawing.cs, SupportedPistol). */
function pistol(t, shoulders = 14) {
    const lean = rad(lerp(4, 36, t)), up = [0, Math.cos(lean), Math.sin(lean)], middle = [lerp(3, 4, t), lerp(69.5, 29, t), lerp(0, -17, t)], chest = add(middle, up, TORSO), hip = add(middle, [-hipsOf(shoulders), 0, 0]), at = [5, 0, 37];
    return { ...closed(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.6, 0.8]), look: unit(add(up, [0, 0.45, 0])),
        leg: s => s > 0 ? { ball: [9 * wideOf(shoulders), 0, 9], out: 3, knee: [0.08, 0, 1] } : footAt(hip, lerp(24, 60, t), lerp(-56, -11, t), lerp(-10, 48, t), lerp(0, -3, t)),
        arm: s => holding([at[0], lerp(101, 60, t) + 4.5 * s, at[2]], unit([-0.1 * s, 0, 1]), [-s, 0, 0], s, [0.5 * s, -1, -0.2]),
    })), ...poles([[[5, 0, 38.5], [5, 128, 38.5], 2]]) };
}

/** The push-up with the hands on the edge of a bench (Drawing.cs, BenchPushUp). */
function benchPushUp(t, shoulders = 14) {
    const held = [0, 16.8, -66], length = TORSO + THIGH + SHIN - 0.2, high = lerp(68, 44.5, t), chest = [0, high, held[2] + Math.sqrt(length * length - (high - held[1]) ** 2)], up = unit(sub(chest, held)), middle = add(chest, up, -TORSO);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0.5]), look: unit(add(up, [0, 0.12, 0])),
        leg: s => ({ ball: [7 * wideOf(shoulders) * s, 0, -70.6], pitch: 76, knee: [0, -1, 0] }), arm: s => ({ hand: [17.5 * s, BENCH + 2.6, 32], elbow: [0.75 * s, 0.1, -0.8], fingers: unit([-0.05 * s, 0, 1]), palm: [0, s, 0] }),
    }), step: block([-34, 34], [28, 58], BENCH) };
}

// ---- with a band ----

/** A band round both thighs, a little over the knees. */
function withLoop(bones, along = 0.76) {
    const points = [];
    for (const [n, s] of [['L', 1], ['R', -1]]) {
        const thigh = bones['thigh' + n], at = a => inWorld(thigh, [6.4 * Math.cos(rad(a)) * s, -THIGH * along, 0.6 + 6.6 * Math.sin(rad(a))]), all = [90, 60, 30, 0, -30, -60, -90].map(at);
        points.push(...s > 0 ? all : all.reverse());
    }
    return { ...bones, ...Object.fromEntries(points.map((p, i) => { const { o, x, y, z } = stretched(p, points[(i + 1) % points.length]); return ['loop' + (i + 1), { o, x: x.map(v => 1.5 * v), y, z: z.map(v => 1.5 * v) }]; })) };
}
/** Two small steps to the left side, the knees a little bent: a quarter of the way for each foot (Drawing.cs, BandSideWalk). */
const bandSideWalk = sided((u, shoulders = 14) => {
    const t = 4 * u, clamp = v => Math.min(1, Math.max(0, v)), left = clamp(t) + clamp(t - 2), right = clamp(t - 1) + clamp(t - 3), wide = wideOf(shoulders), lift = k => 5 * Math.sin(Math.PI * (k % 1)), lean = rad(14), at = s => 10 * wide * s + 16 * ((s > 0 ? left : right) - 1), middle = [(at(1) + at(-1)) / 2, 63.5, -6], up = [0, Math.cos(lean), Math.sin(lean)], chest = add(middle, up, TORSO);
    return withLoop(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.5, 0.8]), look: unit(add(up, [0, 0.5, 0])),
        leg: s => ({ ball: [at(s), lift(s > 0 ? left : right), 9], out: 3, knee: [0.05 * s, 0, 1] }), arm: onHips(middle, shoulders),
    }));
});
const bandBridge = (t, shoulders) => withLoop(bridge(false)(t, shoulders)), bandSquat = (t, shoulders) => withLoop(squat(t, shoulders));
/** Standing on the middle of the band, an end in each hand; the movement is the one with dumbbells. */
const onBand = move => (t, shoulders = 14) => {
    const bones = closed(move(t, shoulders)), under = s => [(9 * wideOf(shoulders) + 6.5) * s, 1, 6];
    delete bones.weightL; delete bones.weightR;
    return { ...bones, bandL: stretched(grip(bones.handL), under(1)), bandR: stretched(grip(bones.handR), under(-1)), bandM: stretched(under(1), under(-1)) };
};
/** The overhead press with the hands a little wider at the top, so that the band passes beside the shoulders. */
const wideArms = (t, shoulders = 14) => { const bones = overheadPress(t, shoulders); return rearm(bones, s => { const { o, x } = bones['hand' + (s > 0 ? 'L' : 'R')]; return { hand: add(o, [9 * s * t, -1.6 * t, 0]), elbow: [s, -0.6, 0.22], fingers: [0.1 * s, 1, 0], palm: x }; }); };
/** The elbows stay at the ribs and the hands go out, the palms up (Drawing.cs, BandTurnOut). */
function bandTurnOut(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), a = rad(lerp(-6, 52, t));
    const bones = closed(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]), leg: stood(shoulders),
        arm: s => { const elbow = add(add(chest, [shoulders * s, 0, 0]), unit([0.14 * s, -1, 0.02]), ARM), way = [s * Math.sin(a), 0, Math.cos(a)]; return { hand: add(elbow, way, FORE), elbow: [0.1 * s, -1, -1], fingers: way, palm: [0, -s, 0] }; },
    }));
    return { ...bones, bandM: stretched(grip(bones.handL), grip(bones.handR)) };
}

// ---- with a rope ----

const ROPE = 20, rope = points => Object.fromEntries(points.slice(1).map((p, i) => ['rope' + (i + 1), stretched(points[i], p)]));
/** The hands beside the hips, and the rope at this part of a turn: 0 over the head, a half under the feet. */
function withRope(bones, shoulders, turn, ahead = 0) {
    const middle = bones.torso.o, all = closed(rearm(bones, s => ({ hand: [middle[0] + (shoulders + 9) * s, 75.5 + 0.85 * (middle[1] - 66), ahead + 9], elbow: [0.4 * s, -0.2, -1], fingers: unit([0.95 * s, -0.25, 0.3]), palm: unit([-0.25, -0.95 * s, 0]) })));
    const [l, r] = [all.handL, all.handR].map(h => inWorld(h, [0, -9, 0])), a = 2 * Math.PI * turn;
    return { ...all, ...rope(Array.from({ length: ROPE + 1 }, (_, i) => { // it bends round at both ends and is almost straight over the head and under the feet
        const v = i / ROPE, b = Math.PI * v, out = Math.cos(b), p = mix(l, r, (1 - Math.sign(out) * Math.abs(out) ** 0.8) / 2); const far = lerp(71.5, p[1] - 1, (1 - Math.cos(a)) / 2) * Math.sin(b) ** 0.6; return [p[0], p[1] + far * Math.cos(a), p[2] + far * Math.sin(a)];
    })) };
}
const inHop = turn => 0.32 + 0.68 * inTheTurn(turn);
const jumpRope = Object.assign((t, shoulders = 14) => withRope(hop(inHop(t), shoulders), shoulders, t), { keys: 37 });
const moved = (bones, by) => Object.fromEntries(Object.entries(bones).map(([n, f]) => [n, { ...f, o: add(f.o, by) }]));
const ropeFrontBack = Object.assign((t, shoulders = 14) => { const z = 9 * Math.cos(2 * Math.PI * t); return withRope(moved(hop(inHop(2 * t), shoulders), [0, 0, z]), shoulders, 2 * t, z); }, { keys: 73 });
/** From foot to foot: one landing for each turn of the rope. */
const ropeRun = run => Object.assign((t, shoulders = 14) => { const bones = run(inTheTurn(t), shoulders), up = 5 * inTheTurn(2 * t); return withRope(moved(bones, [0, up, 0]), shoulders, 2 * t); }, { keys: 73 });
/** On the left leg, the other one bent behind (Drawing.cs, RopeOneLeg). */
const ropeOneLeg = Object.assign((t, shoulders = 14) => {
    const k = inHop(t), air = 11 * Math.max(0, (k - 0.45) / 0.55), pitch = lerp(10, 40, k), middle = [5, air - below([0, 0, 0], pitch)[1] + lerp(58.5, 63.2, k), 0], chest = add(middle, unit([0, 1, 0.07]), TORSO), wide = wideOf(shoulders), hip = add(middle, [-hipsOf(shoulders), 0, 0]);
    return withRope(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.8]), look: [0, 1, 0], arm: onHips(middle, shoulders),
        leg: s => s > 0 ? { ball: [8 * wide, air, 8], out: 4, pitch, knee: [0.08, 0, 1] } : { ball: below(add(hip, [0, -39, -24]), 62), pitch: 62, knee: [-0.05, 0, 1] },
    }), shoulders, t);
}, { keys: 37 });
/** Both handles in the left hand, and the rope goes round beside the body (Drawing.cs, RopeBeside). */
const ropeBeside = Object.assign((t, shoulders = 14) => {
    const bones = hop(inHop(t), shoulders), all = closed(rearm(bones, s => s > 0 ? { hand: [shoulders + 11, 77 + 0.85 * (bones.torso.o[1] - 66), 9], elbow: [0.4, -0.2, -1], fingers: unit([0.95, -0.25, 0.3]), palm: unit([-0.25, -0.95, 0]) } : onHips(bones.torso.o, shoulders)(s)), ['L']), from = inWorld(all.handL, [0, -9, 0]), a = 2 * Math.PI * t, way = [0, Math.cos(a), Math.sin(a)], side = [0, -way[2], way[1]];
    return { ...all, ...rope(Array.from({ length: ROPE + 1 }, (_, i) => { const b = 2 * Math.PI * i / ROPE, p = add(add(from, way, lerp(36.5, (from[1] - 1) / 2, (1 - way[1]) / 2) * (1 - Math.cos(b))), side, 8 * Math.sin(b)); return [p[0] + 4 * (1 - Math.cos(b)), Math.max(0.7, p[1]), p[2]]; })) };
}, { keys: 37 });

// ---- on a small ball and on a roller ----

const SMALL = 4.5, small = (x, y, z) => ({ o: [x, y, z], x: [SMALL, 0, 0], y: [0, SMALL, 0], z: [0, 0, SMALL] });
/** The left foot rolls a ball, and the right hand is on a wall beside the body (Drawing.cs, BallFoot). */
function ballFoot(t, shoulders = 14) {
    const middle = [-3, 69.5, 0], chest = add(middle, [0, 1, 0], TORSO), wide = wideOf(shoulders);
    return { ...person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 2]), look: unit([0, 1, 0.1]),
        leg: s => s > 0 ? { ball: [9 * wide, 2 * SMALL, lerp(13, 27, t)], pitch: lerp(6, -4, t), knee: [0.05, 0, 1] } : { ball: [-9 * wide, 0, 9], out: 4, knee: [-0.05, 0, 1] },
        arm: s => s < 0 ? { hand: [-35.4, 98, 12], elbow: [-0.2, -1, -0.4], fingers: unit([0, 1, 0.35]), palm: [-1, 0, 0], side: [0, 0, 1] } : onHips(middle, shoulders)(s),
    }), wall: { o: [-38, 0, 4], x: [0, 0, -1], y: [0, 1, 0], z: [-1, 0, 0] }, tennis: small(9 * wide, SMALL, lerp(14, 21, t)) };
}
/** The back to a wall with a ball between them, so high over the hip; the knees bend and it rolls (Drawing.cs, BallAtWall). */
const ballAtWall = over => (t, shoulders = 14) => {
    const high = lerp(66, 53, t), middle = [0, high, 0], chest = add(middle, [0, 1, 0], TORSO), wall = over ? -18.6 : -19.6, bones = person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.4]), leg: s => ({ ball: [9 * wideOf(shoulders) * s, 0, 28], out: 5, knee: [0.05 * s, 0, 1] }), arm: over ? crossed({ o: middle, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }) : onHips(middle, shoulders),
    });
    return { ...bones, wall: wallBehind(wall), tennis: small(7, lerp(66, 59.5, t) + (over || -2), wall + SMALL) };
};

const ROLLER = 7.5, roller = z => ({ o: [0, ROLLER, z], x: [0, ROLLER, 0], y: [0, 0, ROLLER], z: [22, 0, 0] });
/** Sitting with the hands behind and the pelvis a little up; the roller goes half as far as the body. under is how far ahead of the hip it is at first (Drawing.cs, RollLegs). */
const rollLegs = (under, high, lean) => (t, shoulders = 14) => {
    const a = rad(lean), up = [0, Math.cos(a), -Math.sin(a)], middle = [0, high, lerp(-9, 1, t)], chest = add(middle, up, TORSO);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 16), [0, 5, 3]), look: unit(add(up, [0, 0.55, 0.1])), floor: MAT, leg: s => heelOn(7 * wideOf(shoulders) * s, 21.5 - 8.2, middle[2] + 63, [0, 1, 0]),
        arm: s => ({ hand: [(shoulders + 3) * s, 2.6, -4 - TORSO * Math.sin(a)], elbow: [0.4 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    }), roller: roller(-9 + under + 5 * t) };
};
/** On the forearms, face down, the roller under the thighs (Drawing.cs, RollThighFront). */
function rollThighFront(t, shoulders = 14) {
    const at = lerp(-5, 5, t), chest = [0, 3.8 + Math.sqrt(ARM ** 2 - at * at), 30 + at], middle = reach(chest, 23.4, TORSO, -1), up = unit(sub(chest, middle)), hand = s => [(shoulders - 2.5) * s, 2.6, 49.8];
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1.5, 0]), look: unit(add(up, [0, 0.15, 0])), floor: MAT,
        leg: s => ({ ball: below([7 * wideOf(shoulders) * s, 21, middle[2] - 63.2], 150), pitch: 150, knee: [0, -1, 0] }),
        arm: s => ({ hand: hand(s), elbow: sub([shoulders * s, 3.8, 30], add([shoulders * s, chest[1], chest[2]], hand(s)).map(v => v / 2)), fingers: [0, 0, 1], palm: [0, s, 0] }),
    }), roller: roller(-31 + 5 * t) };
}
/** Sitting on the roller with the left ankle on the right knee (Drawing.cs, RollGlute). */
function rollGlute(t, shoulders = 14) {
    const a = rad(61), up = unit([0.1, Math.cos(a), -Math.sin(a)]), middle = [0, 22.5, lerp(-9, 0, t)], chest = add(middle, up, TORSO), hip = add(middle, [-hipsOf(shoulders), 0, 0]), ankle = [-9, 7, 34], knee = joint(hip, ankle, THIGH, SHIN, [0, 1, 0.3]), thigh = unit(sub(knee, hip)), front = unit([0, thigh[2], -thigh[1]]);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 16), [0, 5, 3]), look: unit(add(up, [0, 0.55, 0.1])), floor: MAT,
        leg: s => s < 0 ? { ball: [-9, 0, 43], knee: [0, 1, 0.3] } : free(add(add(knee, thigh, -5), add([-6, 0, 0], front, 9.5)), add(thigh, front, 0.4), [1, 0.1, 0], [1, 0.6, 0]),
        arm: s => ({ hand: [(shoulders + 4) * s + 2, 2.6, -5 - TORSO * Math.sin(a)], elbow: [0.4 * s, 0, -1], ...FLOOR_HAND, palm: [0, s, 0] }),
    }), roller: roller(-6 + 4.5 * t) };
}
/** Face up with the shoulder blades on the roller and the arms crossed (Drawing.cs, RollUpperBack). */
function rollUpperBack(t, shoulders = 14) {
    const chest = [0, 25.5, lerp(-46, -36, t)], middle = reach(chest, 20, TORSO, 1), up = unit(sub(chest, middle)), torso = frame(middle, up, [1, 0, 0]);
    return { ...person({
        shoulders, middle, chest, head: add(add(chest, up, 16.8), [0, 3, 0]), look: unit(add(up, [0, 0.25, 0])), floor: MAT, leg: s => ({ ball: [8.5 * wideOf(shoulders) * s, 0, 45], knee: [0, 1, 0.3] }), arm: crossed(torso),
    }), roller: roller(-35 + 5 * t) };
}

// ---- with a backpack ----

/** A backpack whose top is here, as high as it is; the pocket is on the side away from the body. */
const pack = ([x, y, z], tilt = 0, high = 34) => {
    const a = rad(tilt), up = [0, Math.cos(a), Math.sin(a)], ahead = [0, -Math.sin(a), Math.cos(a)], at = (along, out) => add(add([x, y, z], up, -along), ahead, out), as = (w, h, d) => ({ x: [w, 0, 0], y: up.map(v => v * h), z: ahead.map(v => v * d) });
    return { pack1: { o: at(high / 2, 0), ...as(12, high / 2, 7) }, pack2: { o: at(high * 0.66, 6), ...as(8.5, high * 0.24, 3.4) }, pack3: { o: at(-0.6, 0), ...as(4.6, 2.2, 0.9) } };
};
/** The hinge of the hips stays, the backpack comes to the belly (Drawing.cs, BackpackRow). */
function packRow(t, shoulders = 14) {
    const lean = rad(58), up = [0, Math.cos(lean), Math.sin(lean)], middle = [0, 64, -20], chest = add(middle, up, TORSO), at = mix([0, 48, 17], [0, 62, 5], t);
    return { ...closed(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.8, 0.8]), look: unit(add(up, [0, 0.12, 0])), leg: stood(shoulders),
        arm: s => ({ hand: add(at, [lerp(6, 8, t) * s, 6, 0]), elbow: [lerp(0.5, 0.7, t) * s, 0.4, -1], fingers: unit([-0.1 * s, -1, 0]), palm: [0, 0, s] }),
    })), ...pack(at) };
}
/** Held from both sides, from before the chest to over the head (Drawing.cs, BackpackPress). */
function packPress(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), at = [0, lerp(96, 146.5, t), lerp(21, 9, smooth(0.6, 1, t))];
    return { ...person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]), leg: stood(shoulders), arm: s => ({ hand: add(at, [13.6 * s, 0, -1.5]), elbow: [0.8 * s, -1, -0.1], fingers: unit([-0.05 * s, 0.75, 0.6]), palm: [1, 0, 0], side: [0.3, 0, -s] }),
    }), ...pack([0, at[1] + 20, at[2]], 0, 30) };
}
/** Held by the handle, up to the chest; the elbows stay beside the body (Drawing.cs, BackpackCurl). */
function packCurl(t, shoulders = 14) {
    const middle = [0, 70, 0], chest = add(middle, [0, 1, 0], TORSO), a = rad(lerp(42, 128, t));
    const hand = s => { const elbow = add(add(chest, [shoulders * s, 0, 0]), unit([0.1 * s, -1, 0.05]), ARM), x = elbow[0] - 5.4 * s, long = Math.sqrt(FORE * FORE - x * x); return [5.4 * s, elbow[1] - long * Math.cos(a), elbow[2] + long * Math.sin(a) + 1]; }, h = hand(1);
    const fingers = unit([0, -Math.cos(a) - 0.2, Math.sin(a)]), palm = unit(cross([1, 0, 0], fingers)), held = add(add([0, h[1], h[2]], fingers, 7), palm.map(v => -v), 1.5);
    return { ...closed(person({
        shoulders, middle, chest, head: add(chest, [0, 17.3, 1.2]), leg: stood(shoulders), arm: s => ({ hand: hand(s), elbow: [0.5 * s, -0.6, -1], fingers, palm: palm.map(v => v * s) }),
    })), ...pack([0, held[1] - 1, Math.max(held[2], 19)]) };
}

// ---- on bars ----

const BAR = 158, frameOf = high => poles([[[-43, high, 0], [43, high, 0]], [[-42, 0, 0], [-42, high, 0], 1.8], [[42, 0, 0], [42, high, 0], 1.8]]);
/** Hanging by the hands from a bar; the ankles come to this place from the hip (up and ahead), and tuck is how far the pelvis curls up. */
function hang(shoulders, { chest, wide = shoulders + 7, isPalmsAway = true, ankles = [-49, -17], pitch = 55, lean = 0, tuck = 0, shrug = 0, leg }) {
    const a = rad(lean), up = [0, Math.cos(a), Math.sin(a)], whole = { o: add(chest, up, -TORSO), x: [1, 0, 0], y: up, z: [0, -Math.sin(a), Math.cos(a)] }, spine = tucked(whole, tuck), away = isPalmsAway ? 1 : -1;
    return { ...closed(person({
        shoulders, spine, slide: [0, shrug, 0], head: add(chest, [0, 17.3, 1.5]), look: [0, 1, 0],
        leg: s => { const hip = add(spine.torso.o, [hipsOf(shoulders) * s, 0, 0]); return leg?.(s, hip) ?? { ball: below(add(hip, [0, ankles[0], ankles[1]]), pitch), pitch, knee: [0.05 * s, 0.1, 1] }; },
        arm: s => holding([wide * s, BAR, 0], [0, 1, 0], [0, 0, away], s, isPalmsAway ? [0.9 * s, -1, 0.35] : [0.15 * s, -1, 0.9]),
    })), ...frameOf(BAR) };
}
/** How high the shoulders are when they hang on straight arms this wide. */
const hangingAt = (shoulders, wide, z = -1.5) => BAR - 7 - Math.sqrt(39.3 ** 2 - (wide - shoulders) ** 2 - (z + 2.2) ** 2);
const deadHang = (t, shoulders = 14) => hang(shoulders, { chest: [0, hangingAt(shoulders, shoulders + 7) - 2, -1.5], shrug: 2, ankles: [lerp(-62, -49, t), lerp(1, -17, t)], pitch: lerp(12, 55, t) });
const scapularPull = (t, shoulders = 14) => { const high = hangingAt(shoulders, shoulders + 7), shrug = lerp(4.5, -2, t); return hang(shoulders, { chest: [0, high - shrug, -1.5], shrug, lean: -4 * t }); };
const pullUp = (isPalmsAway, more = {}, back = 1.5) => (t, shoulders = 14) => { const wide = isPalmsAway ? shoulders + 7 : shoulders - 1; return hang(shoulders, { wide, isPalmsAway, chest: [0, lerp(hangingAt(shoulders, wide) - 2, BAR - 8, t), lerp(-back, -14, t)], shrug: lerp(2, 0, smooth(0, 0.25, t)), lean: -7 * t, ...more }); };
const hangingKnees = (t, shoulders = 14) => hang(shoulders, { chest: [0, hangingAt(shoulders, shoulders + 7) - 1, -1.5], shrug: 1, ankles: [lerp(-52, -27, t), lerp(-14, 24, t)], pitch: lerp(50, 8, t), tuck: 24 * t });
/** Slowly down for a third, up with the feet on a box for a third, and then they leave it (Drawing.cs, NegativePullUp). */
const negativePullUp = Object.assign((t, shoulders = 14) => {
    const u = 1 - 3 * t, high = 40, pull = u >= 0 ? u : Math.min(1, -u), on = u >= 0 ? 0 : Math.min(1, Math.min(-2.5 * u, 2 + u)), hangs = [0, -49, -17];
    return { ...pullUp(true, { leg: (s, hip) => { const pitch = lerp(55, 0, on), ankle = mix(add(hip, hangs), [9 * wideOf(shoulders) * s, high + 7, 5], on); return { ball: below(add(ankle, [0, 6 * Math.sin(Math.PI * on), 0]), pitch), pitch, knee: [0.05 * s, 0.1, 1] }; } })(pull, shoulders), step: block([-20, 20], [-3, 31], high) };
}, { keys: 49 });
/** The left knee in a band that hangs from the bar (Drawing.cs, BandPullUp). */
const bandPullUp = (t, shoulders = 14) => {
    const bones = pullUp(true, { leg: (s, hip) => { const [y, z, pitch] = s > 0 ? [-34, -17, 100] : [-49, -17, 55]; return { ball: below(add(hip, [0, y, z]), pitch), pitch, knee: [0.05 * s, 0, 1] }; } }, 8)(t, shoulders);
    const knee = bones.shinL.o, under = d => add(knee, [d, -5, -1]), top = [knee[0], BAR, 2]; return { ...bones, bandL: stretched(top, under(6.5)), bandR: stretched(top, under(-6.5)), bandM: stretched(under(6.5), under(-6.5)) };
};
/** Under a low bar, the body in one line on the heels, and the chest comes to the bar (Drawing.cs, LowBarRow). */
function lowBarRow(t, shoulders = 14) {
    const long = TORSO + THIGH + SHIN - 0.5, heel = [0, 8.2, 52], high = lerp(23, 55, t), chest = reach(heel, high, long, -1), up = unit(sub(chest, heel)), middle = add(chest, up, -TORSO), bar = 69.5;
    return { ...closed(person({
        shoulders, middle, chest, head: add(add(chest, up, 17), [0, 1, 0]), look: unit(add(up, [0, 0.12, 0])), leg: s => heelOn(7 * wideOf(shoulders) * s, 0, 52, [0, 1, 0]),
        arm: s => holding([(shoulders + 3) * s, bar, -43], [0, 1, 0], [0, 0, 1], s, [0.4 * s, -1, -0.1]),
    })), ...poles([[[-43, bar, -43], [43, bar, -43]], [[-42, 0, -43], [-42, bar, -43], 1.8], [[42, 0, -43], [42, bar, -43], 1.8]]) };
}

const BARS = 76, sideBars = x => poles([1, -1].flatMap(s => [[[x * s, BARS, -44], [x * s, BARS, 44]], [[x * s, 0, -36], [x * s, BARS, -36], 1.6], [[x * s, 0, 36], [x * s, BARS, 36], 1.6]]));
/** Between parallel bars, a hand on each: on straight arms (0), or down until the elbows are at a right angle (1). leg(s, hip) is as in person(). */
function onBars(shoulders, down, leg) {
    const lean = rad(lerp(2, 24, down)), up = [0, Math.cos(lean), Math.sin(lean)], wide = shoulders + 4.5, wrist = [wide - 1.6, BARS + 7.2], chest = [0, lerp(wrist[1] + 39.2, wrist[1] + 23, down), lerp(0, 14, down)], middle = add(chest, up, -TORSO);
    return { ...closed(person({
        shoulders, middle, chest, head: add(add(chest, up, 17.3), [0, 0.5, 0.8]), look: unit(add(up, [0, 0.3 * down, 0])), leg: s => leg(s, add(middle, [hipsOf(shoulders) * s, 0, 0]), middle),
        arm: s => ({ hand: [wrist[0] * s, wrist[1], 0], elbow: [0.25 * s, 0.15, -1], fingers: unit([0.5 * s, -0.87, 0]), palm: unit([0.87, 0.5 * s, 0]) }),
    })), ...sideBars(wide) };
}
const bentBack = (s, hip, k = 0) => { const pitch = 55; return { ball: below(add(hip, mix([0, -49, -17], [0, -38, -24], k)), pitch), pitch, knee: [0.05 * s, 0, 1] }; };
const dip = (t, shoulders = 14) => onBars(shoulders, t, (s, hip) => bentBack(s, hip, t));
/** The feet stand on this height and leave it (on from 1 to 0). */
const landed = (s, hip, k, on, x, high, pitch) => { const air = bentBack(s, hip, k).ball, now = lerp(55, pitch, on); return { ball: mix(air, [x * s, high, 6], on), pitch: now, knee: [0.05 * s, 0, 1] }; };
const barSupport = (t, shoulders = 14) => { const down = lerp(0.8, 0, t); return onBars(shoulders, down, (s, hip) => landed(s, hip, 0, Math.max(0, 1 - 1.6 * t), 8 * wideOf(shoulders), 0, 30)); };
/** Slowly down for a third, up with the help of the feet for a third, and then they leave the box (Drawing.cs, NegativeDip). */
const negativeDip = Object.assign((t, shoulders = 14) => {
    const u = 3 * t, down = u <= 1 ? u : Math.max(0, 2 - u), on = u <= 1 ? 0 : Math.min(1, Math.min(4 * (u - 1), 3 - u)), high = 14;
    return { ...onBars(shoulders, down, (s, hip) => landed(s, hip, down, on, 8 * wideOf(shoulders), high, 12)), step: block([-14, 14], [-14, 22], high) };
}, { keys: 49 });
const supportKnees = (t, shoulders = 14) => onBars(shoulders, 0, (s, hip) => { const pitch = lerp(28, 8, t); return { ball: below(add(hip, [0, lerp(-61, -28, t), lerp(-2, 25, t)]), pitch), pitch, knee: [0.05 * s, 0.2, 1] }; });
const lSit = (t, shoulders = 14) => onBars(shoulders, 0, (s, hip) => { const pitch = lerp(8, -46, t); return { ball: below(add(hip, [0, lerp(-28, 1, t), lerp(25, 63.2, t)]), pitch), pitch, knee: [0, 1, 0.4] }; });

const ease = x => x * x * (3 - 2 * x);
/** Slowly down, a moment, up, a moment: seconds, from and to, as the phases in Drawing.cs. */
const LOWER = [[2.6, 0, 1], [0.5, 1, 1], [1.3, 1, 0], [0.5, 0, 0]];
const PULL = [[1.2, 0, 1], [0.6, 1, 1], [2, 1, 0], [0.4, 0, 0]];
const CRUNCH = [[1, 0, 1], [0.3, 1, 1], [1.5, 1, 0], [0.2, 0, 0]];
/** From the middle to one side and back, and then to the other one. */
const eachSide = (go, stay, back) => [[go, 0.5, 1], [stay, 1, 1], [back, 1, 0.5], [go, 0.5, 0], [stay, 0, 0], [back, 0, 0.5]];
/** From one side to the other, without a stop in the middle. */
const across = (go, stay) => [[stay / 2, 1, 1], [go, 1, 0], [stay, 0, 0], [go, 0, 1], [stay / 2, 1, 1]];
/** Round, a stop, and back the other way. */
const turns = seconds => [[seconds, 0, 1], [1.2, 1, 1], [seconds, 1, 0], [1.2, 0, 0]];
/** One step of each leg, over and over. */
const steps = seconds => [[seconds, 0, 1], [seconds, 1, 0]];
/** Gently to one end and back, with a moment at each. */
const between = (seconds, there, here) => [[seconds, 0, 1], [there, 1, 1], [seconds, 1, 0], [here, 0, 0]];
const ON_KNEES = { best: [-68, 10], sway: 20, middle: 26, near: 1.45 };
const FLAT = { best: [-70, 12], sway: 20, middle: 20, near: 1.45 };
/** Up, a moment, slowly down, a moment. */
const RAISE = [[1.4, 0, 1], [1, 1, 1], [3, 1, 0], [0.4, 0, 0]];
/** Up with a weight, a moment, slowly down. */
const WEIGHTS = [[1.3, 0, 1], [0.5, 1, 1], [2.2, 1, 0], [0.4, 0, 0]], ON_STEP = { best: [-62, 9], sway: 22, middle: 74, near: 0.85 };
const ON_SEAT = { best: [-64, 12], sway: 20, middle: 34, near: 1.15 };
/** Once round without a stop: the clock is even, and the end is the beginning again (isRound). */
const TURN = [[0.6, 0, 1, true]], TWO_TURNS = [[1.2, 0, 1, true]], ROPES = { best: [-34, 7], sway: 22, middle: 72, near: 0.86 };
/** Along a roller or a ball and back, slowly. */
const ROLL = [[2.6, 0, 1], [0.4, 1, 1], [2.6, 1, 0], [0.4, 0, 0]], ON_ROLLER = { best: [-66, 10], sway: 20, middle: 22, near: 1.35 };
const SMALL_UP = [[1.2, 0, 1], [0.5, 1, 1], [1.8, 1, 0], [0.3, 0, 0]], ON_BAR = { best: [-38, 6], sway: 20, middle: 92, near: 0.74 }, ON_BARS = { best: [-50, 8], sway: 18, middle: 82, near: 0.84 };
/** A stop, slowly down, a stop, and up with the help of the feet. */
const DOWN_ONLY = [[0.5, 0, 0], [4, 0, 1 / 3], [0.5, 1 / 3, 1 / 3], [1.4, 1 / 3, 2 / 3], [0.4, 2 / 3, 1]];
const AT_WALL = { best: [-112, 12], sway: 14, middle: 24, near: 1.35 }, SITTING = { best: [-60, 11], sway: 20, middle: 28, near: 1.3 };
/** Slowly ahead with a wheel, and back. */
const ROLL_OUT = [[2.4, 0, 1], [0.3, 1, 1], [1.6, 1, 0], [0.5, 0, 0]], ON_WHEEL = { best: [-66, 10], sway: 20, middle: 24, near: 1.25 };
/** Up once, slowly, and held from then on: a figure that goes up and down again and again would look like a movement to do. */
const HOLD = [[2.4, 0, 1]];

/**
 * By the number of the exercise. pose is the movement from 0 to 1 and clock its phases; isHeld stays at the end of them.
 * isRound begins again where it ends: 1 is 0, and the clock is even where its phase says true.
 * The smart view: best is the side that shows most, and sway how far it goes to and fro. middle is the height one looks at, near how much nearer it is
 * than a person who stands, and front where the front of the body looks when it isn't ahead.
 */
export const MOVES = {
    1: { pose: edgeRaise(63.4), clock: RAISE, best: [-118, 8], sway: 16, middle: 70, near: 0.92 },
    2: { pose: edgeRaise(60), clock: RAISE, best: [-118, 8], sway: 16, middle: 70, near: 0.92 },
    3: { pose: (t, shoulders) => edgeRaise(63.4)(lerp(0.25, 1, t), shoulders), clock: HOLD, isHeld: true, best: [-118, 8], sway: 16, middle: 70, near: 0.92 },
    4: { pose: hop, clock: [[0.2, 0, 1], [0.08, 1, 1], [0.2, 1, 0], [0.1, 0, 0]], best: [-52, 6], sway: 22, middle: 70, near: 0.92 },
    5: { pose: jumpRope, clock: TURN, isRound: true, ...ROPES },
    6: { pose: squat, clock: LOWER, best: [-52, 9], sway: 26 },
    7: { pose: splitSquat, clock: LOWER, best: [-62, 9], sway: 24 },
    8: { pose: hingeOne, clock: LOWER, best: [-74, 10], sway: 20 },
    9: { pose: bridge(false), clock: RAISE, best: [-72, 11], sway: 20, middle: 18, near: 1.5 },
    10: { pose: legRaise, clock: RAISE, best: [-70, 14], sway: 20, middle: 24, near: 1.4, front: -90 },
    11: { pose: clamshell, clock: [[1.4, 0, 1], [1, 1, 1], [2.2, 1, 0], [0.4, 0, 0]], best: [-66, 18], sway: 20, middle: 18, near: 1.5, front: -90 },
    12: { pose: pelvicDrop, clock: [[1.6, 0, 1], [1, 1, 1], [2.6, 1, 0], [0.4, 0, 0]], best: [-14, 6], sway: 18, middle: 78, near: 0.86 },
    14: { pose: prone(false), clock: HOLD, isHeld: true, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    15: { pose: sideways(false), clock: HOLD, isHeld: true, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    16: { pose: birdDog, clock: eachSide(1.6, 1.4, 1.8), ...ON_KNEES, near: 1.25 },
    17: { pose: kneeToWall, clock: [[1.6, 0, 1], [1, 1, 1], [1.6, 1, 0], [0.4, 0, 0]], best: [-112, 7], sway: 16, middle: 58, near: 1.05 },
    18: { pose: hipFlexor, clock: HOLD, isHeld: true, best: [-66, 8], sway: 22, middle: 44, near: 1.2 },
    19: { pose: legSwing, clock: steps(0.9), best: [-64, 7], sway: 20 },
    20: { pose: catCow, clock: between(2.2, 0.6, 0.6), breath: 1, ...ON_KNEES },
    21: { pose: prone(true), clock: HOLD, isHeld: true, best: [-72, 12], sway: 22, middle: 18, near: 1.5 },
    22: { pose: sideways(true), clock: HOLD, isHeld: true, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    23: { pose: (t, shoulders) => sideways(false)(1 - 1.05 * t, shoulders), clock: LOWER, best: [-78, 9], sway: 20, middle: 48, near: 1.25, front: -90 },
    24: { pose: heelTap, clock: eachSide(1.6, 0.2, 1.2), ...FLAT },
    25: { pose: curlUp, clock: RAISE, ...FLAT },
    26: { pose: deadBug, clock: eachSide(1.8, 0.5, 1.5), breath: 1, ...FLAT },
    27: { pose: legLower, clock: LOWER, ...FLAT, middle: 32, near: 1.3 },
    28: { pose: hollowHold, clock: HOLD, isHeld: true, ...FLAT },
    29: { pose: mountainClimber, clock: eachSide(0.5, 0.1, 0.5), best: [-68, 9], sway: 20, middle: 26, near: 1.35 },
    30: { pose: backRaise, clock: RAISE, best: [-66, 12], sway: 20, middle: 16, near: 1.4 },
    31: { pose: crunch(STANDING), clock: CRUNCH, ...FLAT },
    32: { pose: crunch((s, hip) => inAir(hip)), clock: CRUNCH, ...FLAT },
    33: { pose: obliqueCrunch, clock: eachSide(1.1, 0.4, 1.5), ...FLAT, best: [-48, 20] },
    34: { pose: heelReach, clock: eachSide(0.8, 0.3, 0.8), ...FLAT, best: [-44, 34] },
    35: { pose: bicycle, clock: across(1.3, 0.4), ...FLAT, best: [-54, 18] },
    36: { pose: kneeTuck, clock: [[1.2, 0, 1], [0.4, 1, 1], [1.8, 1, 0], [0.2, 0, 0]], ...FLAT },
    37: { pose: reverseCrunch, clock: [[1.2, 0, 1], [0.5, 1, 1], [1.8, 1, 0], [0.3, 0, 0]], ...FLAT },
    38: { pose: oneLegLower, clock: eachSide(1.8, 0.3, 1.3), ...FLAT, middle: 32, near: 1.3 },
    39: { pose: scissors, clock: across(1.1, 0.2), ...FLAT },
    40: { pose: heelRaise, clock: RAISE, best: [-118, 8], sway: 16 },
    41: { pose: hinge, clock: LOWER, best: [-70, 9], sway: 22 },
    42: { pose: bridge(true), clock: RAISE, best: [-66, 12], sway: 20, middle: 24, near: 1.4 },
    43: { pose: stepUp(STEP, 14), clock: RAISE, ...ON_STEP },
    44: { pose: lunge, clock: [[1.7, 0.5, 1], [0.3, 1, 1], [1.3, 1, 0.5], [1.7, 0.5, 0], [0.3, 0, 0], [1.3, 0, 0.5]], best: [-62, 9], sway: 24 },
    45: { pose: seatedTwist, clock: across(1.4, 0.4), best: [-46, 12], sway: 22, middle: 34, near: 1.35 },
    46: { pose: gobletSquat, clock: LOWER, best: [-52, 9], sway: 26 },
    47: { pose: hingeWeights, clock: LOWER, best: [-70, 9], sway: 22 },
    48: { pose: bandSideWalk, clock: [[0.8, 0, 0.25], [1.2, 0.25, 0.5], [0.8, 0.5, 0.75], [1.2, 0.75, 1], [0.8, 1, 0.75], [1.2, 0.75, 0.5], [0.8, 0.5, 0.25], [1.2, 0.25, 0]], best: [-12, 7], sway: 20 },
    49: { pose: toeReach, clock: CRUNCH, ...FLAT, middle: 32, near: 1.3 },
    50: { pose: ballCurl, clock: [[1.5, 0, 1], [0.5, 1, 1], [2.2, 1, 0], [0.3, 0, 0]], ...FLAT, middle: 24, near: 1.3 },
    51: { pose: ballCrunch, clock: [[1.3, 0, 1], [0.4, 1, 1], [2.1, 1, 0], [0.2, 0, 0]], best: [-66, 11], sway: 20, middle: 34, near: 1.25 },
    52: { pose: weightedBridge, clock: RAISE, best: [-62, 16], sway: 20, middle: 18, near: 1.5 },
    53: { pose: weightedHeelRaise, clock: RAISE, best: [118, 8], sway: 16 },
    54: { pose: weightedTwist, clock: across(1.7, 0.4), best: [-46, 12], sway: 22, middle: 34, near: 1.35 },
    55: { pose: weightedCrunch, clock: [[1.3, 0, 1], [0.4, 1, 1], [2.1, 1, 0], [0.2, 0, 0]], ...FLAT },
    56: { pose: bandBridge, clock: RAISE, best: [-58, 14], sway: 20, middle: 18, near: 1.5 },
    57: { pose: bandSquat, clock: LOWER, best: [-40, 9], sway: 26 },
    58: { pose: ballBridge, clock: RAISE, ...FLAT, middle: 24, near: 1.3 },
    59: { pose: ballPlank, clock: HOLD, isHeld: true, best: [-66, 9], sway: 20, middle: 34, near: 1.25 },
    60: { pose: wallPushUp, clock: [[1.8, 0, 1], [0.4, 1, 1], [1.2, 1, 0], [0.4, 0, 0]], best: [-112, 8], sway: 16 },
    61: { pose: kneePushUp, clock: LOWER, best: [-56, 6], sway: 20, middle: 24, near: 1.45 },
    62: { pose: pushUp, clock: LOWER, best: [-46, 3], sway: 20, middle: 26, near: 1.35 },
    63: { pose: shoulderTap, clock: eachSide(0.8, 0.3, 0.8), best: [-40, 7], sway: 20, middle: 28, near: 1.35 },
    64: { pose: pronePull, clock: PULL, best: [-52, 20], sway: 20, middle: 16, near: 1.35 },
    65: { pose: pikePushUp, clock: LOWER, best: [-70, 7], sway: 20, middle: 32, near: 1.3 },
    66: { pose: bandPullApart, clock: PULL, best: [-24, 9], sway: 20 },
    67: { pose: bandRow, clock: PULL, best: [-62, 11], sway: 20, middle: 34, near: 1.3 },
    68: { pose: onBand(wideArms), clock: WEIGHTS, best: [-22, 7], sway: 22, middle: 76, near: 0.86 },
    69: { pose: onBand(armCurl), clock: WEIGHTS, best: [-40, 8], sway: 24 },
    70: { pose: oneArmRow, clock: WEIGHTS, best: [62, 11], sway: 20, middle: 50 },
    71: { pose: overheadPress, clock: WEIGHTS, best: [-22, 7], sway: 22, middle: 76, near: 0.86 },
    72: { pose: armCurl, clock: WEIGHTS, best: [-48, 8], sway: 24 },
    73: { pose: floorPress, clock: WEIGHTS, ...FLAT, best: [-56, 18], middle: 24, near: 1.35 },
    74: { pose: oneLegStand, clock: HOLD, isHeld: true, best: [-48, 8], sway: 24 },
    75: { pose: discStand, clock: HOLD, isHeld: true, best: [-48, 8], sway: 24, middle: 68, near: 0.93 },
    76: { pose: discSquat, clock: LOWER, best: [-52, 9], sway: 26, middle: 66, near: 0.95 },
    77: { pose: discBridge, clock: RAISE, best: [-68, 11], sway: 20, middle: 20, near: 1.45 },
    78: { pose: discPlank, clock: HOLD, isHeld: true, best: [-66, 13], sway: 22, middle: 20, near: 1.4 },
    79: { pose: chairBridge(false), clock: RAISE, ...ON_SEAT },
    80: { pose: chairCrunch, clock: CRUNCH, ...ON_SEAT },
    81: { pose: chairBridge(true), clock: RAISE, ...ON_SEAT, middle: 40, near: 1.05 },
    82: { pose: sitToStand, clock: RAISE, best: [-60, 9], sway: 22 },
    83: { pose: chairSplitSquat, clock: LOWER, best: [-66, 9], sway: 20 },
    84: { pose: stepDown, clock: LOWER, ...ON_STEP },
    85: { pose: rollLegs(44, 20, 58), clock: ROLL, ...ON_ROLLER },
    86: { pose: rollLegs(17, 23, 62), clock: ROLL, ...ON_ROLLER },
    87: { pose: rollThighFront, clock: ROLL, ...ON_ROLLER },
    88: { pose: rollGlute, clock: ROLL, ...ON_ROLLER, best: [-54, 14] },
    89: { pose: rollUpperBack, clock: ROLL, ...ON_ROLLER },
    90: { pose: ballFoot, clock: ROLL, best: [58, 8], sway: 18 },
    91: { pose: ballAtWall(0), clock: ROLL, best: [64, 7], sway: 14 },
    92: { pose: ballAtWall(31), clock: ROLL, best: [64, 7], sway: 14 },
    93: { pose: hamstring, clock: HOLD, isHeld: true, ...FLAT, middle: 32, near: 1.3 },
    94: { pose: childPose, clock: HOLD, isHeld: true, ...ON_KNEES },
    95: { pose: ropeBeside, clock: TURN, isRound: true, ...ROPES, best: [36, 7] },
    96: { pose: ropeRun(runBehind([0, -50, -16], 44)), clock: TWO_TURNS, isRound: true, ...ROPES },
    97: { pose: ropeFrontBack, clock: TWO_TURNS, isRound: true, ...ROPES },
    98: { pose: ropeRun(highKnees), clock: TWO_TURNS, isRound: true, ...ROPES },
    99: { pose: ropeOneLeg, clock: TURN, isRound: true, ...ROPES },
    100: { pose: deadHang, clock: HOLD, isHeld: true, ...ON_BAR },
    101: { pose: scapularPull, clock: SMALL_UP, ...ON_BAR },
    102: { pose: lowBarRow, clock: RAISE, best: [-62, 8], sway: 18, middle: 38, near: 1.15 },
    103: { pose: negativePullUp, clock: DOWN_ONLY, isRound: true, ...ON_BAR },
    104: { pose: pullUp(false), clock: RAISE, ...ON_BAR },
    105: { pose: pullUp(true), clock: RAISE, ...ON_BAR },
    106: { pose: hangingKnees, clock: SMALL_UP, ...ON_BAR, best: [-60, 6] },
    107: { pose: barSupport, clock: HOLD, isHeld: true, ...ON_BARS },
    108: { pose: negativeDip, clock: DOWN_ONLY, isRound: true, ...ON_BARS },
    109: { pose: dip, clock: LOWER, ...ON_BARS },
    110: { pose: supportKnees, clock: SMALL_UP, ...ON_BARS },
    111: { pose: benchPushUp, clock: LOWER, best: [-62, 8], sway: 18, middle: 40, near: 1.1 },
    112: { pose: stepUp(BENCH, 22), clock: RAISE, ...ON_STEP, middle: 80, near: 0.8 },
    113: { pose: chestStretch, clock: HOLD, isHeld: true, best: [-38, 24], sway: 18 },
    114: { pose: backRotation, clock: [[2.2, 0, 1], [0.8, 1, 1], [2.2, 1, 0], [0.4, 0, 0]], best: [56, 10], sway: 18, middle: 34, near: 1.2 },
    115: { pose: wallSlide, clock: between(2.2, 0.6, 0.4), best: [-116, 8], sway: 16, middle: 76, near: 0.95 },
    116: { pose: sideStretch, clock: HOLD, isHeld: true, best: [-12, 7], sway: 20, middle: 76, near: 0.88 },
    117: { pose: innerThigh, clock: HOLD, isHeld: true, best: [-36, 16], sway: 24, middle: 28, near: 1.4 },
    118: { pose: gluteStretch, clock: HOLD, isHeld: true, best: [-26, 34], sway: 18, middle: 22, near: 1.4 },
    119: { pose: thighFront, clock: HOLD, isHeld: true, best: [112, 8], sway: 16 },
    120: { pose: calfStretch, clock: HOLD, isHeld: true, best: [-112, 7], sway: 16, middle: 60 },
    121: { pose: march(0), clock: steps(0.6), best: [-54, 7], sway: 22 },
    122: { pose: runBehind([0, -50, -16], 44), clock: steps(0.4), best: [-60, 7], sway: 22 },
    123: { pose: runBehind([0, -6, -21.5], 150), clock: steps(0.4), best: [-68, 7], sway: 20 },
    124: { pose: highKnees, clock: [[0.4, 0, 1], [0.4, 1, 0]], best: [-58, 7], sway: 22 },
    125: { pose: march(8), clock: steps(0.6), best: [-54, 7], sway: 22, middle: 70, near: 0.95 },
    126: { pose: narrowPushUp, clock: LOWER, best: [-46, 5], sway: 20, middle: 26, near: 1.35 },
    127: { pose: feetUpPushUp, clock: LOWER, best: [-60, 9], sway: 20, middle: 34, near: 1.1 },
    128: { pose: plankUpDown, clock: [[1.8, 0, 0.5], [0.5, 0.5, 0.5], [1.8, 0.5, 1], [0.5, 1, 1], [1.8, 1, 0.5], [0.5, 0.5, 0.5], [1.8, 0.5, 0], [0.5, 0, 0]], best: [-52, 8], sway: 20, middle: 24, near: 1.35 },
    129: { pose: reversePlank, clock: HOLD, isHeld: true, best: [-68, 9], sway: 20, middle: 24, near: 1.35 },
    130: { pose: armRaise, clock: [[1.2, 0, 1], [0.5, 1, 1], [1.8, 1, 0], [0.3, 0, 0]], best: [-48, 20], sway: 20, middle: 16, near: 1.3 },
    131: { pose: packRow, clock: WEIGHTS, best: [-60, 9], sway: 20 },
    132: { pose: packPress, clock: WEIGHTS, best: [-40, 7], sway: 22, middle: 80, near: 0.84 },
    133: { pose: packCurl, clock: WEIGHTS, best: [-52, 8], sway: 20 },
    134: { pose: bandPullUp, clock: RAISE, ...ON_BAR, best: [34, 6] },
    135: { pose: lSit, clock: HOLD, isHeld: true, ...ON_BARS },
    136: { pose: pistol, clock: LOWER, best: [-62, 9], sway: 18 },
    137: { pose: rowBoth, clock: WEIGHTS, best: [-64, 10], sway: 22 },
    138: { pose: sideRaise, clock: WEIGHTS, best: [-18, 7], sway: 22, near: 0.95 },
    139: { pose: wallCrunch, clock: CRUNCH, ...AT_WALL },
    140: { pose: wallTwist, clock: eachSide(1.1, 0.4, 1.5), ...AT_WALL, best: [-128, 24] },
    141: { pose: wallMarch, clock: eachSide(0.9, 0.1, 1.1), ...AT_WALL },
    142: { pose: wallToeReach, clock: CRUNCH, ...AT_WALL, middle: 32, near: 1.25 },
    143: { pose: wallSway, clock: eachSide(1.5, 0.3, 1.5), best: [-164, 24], sway: 14, middle: 32, near: 1.2 },
    144: { pose: wallSideReach, clock: eachSide(1.1, 0.4, 1.2), best: [-158, 30], sway: 14, middle: 30, near: 1.25 },
    145: { pose: legsOver, clock: across(1.5, 0.3), ...SITTING, best: [-34, 18] },
    146: { pose: openClose, clock: [[1.3, 0, 1], [0.3, 1, 1], [1.4, 1, 0], [0.3, 0, 0]], ...SITTING, best: [-34, 18] },
    147: { pose: kneesIn, clock: [[1.2, 0, 1], [0.4, 1, 1], [1.5, 1, 0], [0.3, 0, 0]], ...SITTING },
    148: { pose: legCircles, clock: [[1.6, 0, 0.5], [1.6, 0.5, 1]], isRound: true, ...SITTING, best: [-38, 14] },
    149: { pose: boat, clock: HOLD, isHeld: true, ...SITTING },
    150: { pose: bandTurnOut, clock: PULL, best: [-24, 12], sway: 20 },
    151: { pose: bladePushUp, clock: [[1.2, 0, 1], [0.6, 1, 1], [1.5, 1, 0], [0.4, 0, 0]], best: [-68, 6], sway: 16, middle: 28, near: 1.35 },
    152: { pose: bellySwim, clock: across(0.9, 0.3), best: [-54, 14], sway: 20, middle: 14, near: 1.3 },
    153: { pose: arrowOnToes, clock: [[1.2, 0, 1], [0.8, 1, 1], [1.8, 1, 0], [0.4, 0, 0]], best: [-32, 7], sway: 22, middle: 80, near: 0.84 },
    154: { pose: crawlArms, clock: [[3.2, 0, 1, true]], isRound: true, best: [-62, 9], sway: 20 },
    155: { pose: jumpingJack, clock: steps(0.42), best: [-14, 7], sway: 20, middle: 74, near: 0.9 },
    156: { pose: stepJack, clock: [[0.7, 0.5, 1], [0.15, 1, 1], [0.7, 1, 0.5], [0.7, 0.5, 0], [0.15, 0, 0], [0.7, 0, 0.5]], best: [-14, 7], sway: 20 },
    157: { pose: splitJack, clock: steps(0.42), best: [-56, 7], sway: 22 },
    158: { pose: crossJack, clock: [0, 1, 2, 3].map(i => [0.42, i / 4, (i + 1) / 4]), isRound: true, best: [-14, 7], sway: 20 },
    159: { pose: standingCross, clock: [[0.7, 0.5, 1], [0.15, 1, 1], [0.6, 1, 0.5], [0.7, 0.5, 0], [0.15, 0, 0], [0.6, 0, 0.5]], best: [-26, 7], sway: 22 },
    160: { pose: bearCrawl, clock: [[1.8, 0, 1, true]], isRound: true, ...ON_KNEES, best: [-62, 10] },
    161: { pose: crabWalk, clock: [[1.8, 0, 1, true]], isRound: true, best: [-60, 10], sway: 20, middle: 26, near: 1.4 },
    162: { pose: lizardCrawl, clock: [[1.2, 0, 0.5], [0.1, 0.5, 0.5], [1.2, 0.5, 1], [0.1, 1, 1]], isRound: true, best: [-54, 20], sway: 20, middle: 20, near: 1.3 },
    163: { pose: boardStand, clock: HOLD, isHeld: true, best: [-42, 9], sway: 24 },
    164: { pose: boardTurn(90, 0.35), clock: turns(0.7), best: [45, 9], sway: 14 },
    165: { pose: boardTurn(180, 0.6), clock: turns(1), best: [50, 9], sway: 14 },
    166: { pose: boardTurn(360, 1), clock: turns(1.6), best: [30, 9], sway: 14 },
    167: { pose: wheelHold, clock: HOLD, isHeld: true, ...ON_WHEEL, near: 1.35 },
    168: { pose: wheelShort, clock: ROLL_OUT, ...ON_WHEEL, best: [-112, 12], sway: 14 }, // from behind, where the wall is seen
    169: { pose: wheelRollout, clock: ROLL_OUT, ...ON_WHEEL },
    170: { pose: wheelDiagonal, clock: eachSide(2.4, 0.3, 1.6), ...ON_WHEEL, best: [-48, 20] },
    171: { pose: plankReach, clock: eachSide(1.2, 0.8, 1.4), best: [-58, 9], sway: 20, middle: 28, near: 1.05 },
    172: { pose: wristRaise, clock: WEIGHTS, best: [-58, 8], sway: 24, middle: 86, near: 1.15 },
    173: { pose: forearmStretch, clock: HOLD, isHeld: true, best: [58, 8], sway: 20, middle: 86, near: 1.15 },
    174: { pose: kneeToElbow, clock: eachSide(1.6, 0.3, 1.2), best: [-52, 16], sway: 20, middle: 24, near: 1.2 },
    175: { pose: pushUpReach, clock: [[1.4, 0, 0.1], [1, 0.1, 0.2], [1, 0.2, 0.35], [0.6, 0.35, 0.35], [1, 0.35, 0.5], [1.4, 0.5, 0.6], [1, 0.6, 0.7], [1, 0.7, 0.85], [0.6, 0.85, 0.85], [1, 0.85, 1]], isRound: true, best: [-58, 9], sway: 20, middle: 28, near: 1.05 },
};

/**
 * How far the chest is out after so many seconds, from 0 to 1, or null where the figure breathes calmly in a time of its own: in what is held, quick, even, or goes round.
 * Air goes out with the effort and in on the way back. The effort is the shorter way: up from a squat, pushing from the floor, pulling to the bar. breath: 1 or -1 says which way it is
 * where that is not so (1 is away from the beginning).
 */
export function breathAt(move, seconds) {
    const { clock } = move, from0 = clock[0][1], way = ([, a, b]) => Math.sign(Math.abs(b - from0) - Math.abs(a - from0)), long = s => clock.reduce((sum, p) => sum + (way(p) === s ? p[0] : 0), 0);
    const away = long(1), back = long(-1), times = clock.filter(p => way(p) === 1).length, effort = move.breath ?? (Math.abs(away - back) < 0.05 * away ? 0 : away < back ? 1 : -1);
    if (move.isHeld || move.isRound || !effort || !back || (away + back) / times < 2) return null;
    let left = seconds % clock.reduce((sum, [t]) => sum + t, 0), last = clock.map(way).filter(w => w).at(-1);
    for (const p of clock) { const w = way(p); if (left <= p[0]) return w ? (w === effort ? 1 - ease(left / p[0]) : ease(left / p[0])) : last === effort ? 0 : 1; left -= p[0]; last = w || last; }
    return 0;
}

/** Where a movement is after so many seconds. */
export function when(move, seconds) {
    const all = move.clock.reduce((sum, [long]) => sum + long, 0); let left = move.isHeld ? Math.min(seconds, all) : seconds % all;
    for (const [long, from, to, isEven] of move.clock) { if (left <= long) return lerp(from, to, isEven ? left / long : ease(left / long)); left -= long; }
    return move.clock.at(-1)[2];
}
