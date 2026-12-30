// Points and frames in space, for the figure in three dimensions. x to the person's left, y up, z ahead; the floor is y = 0.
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
export { rad, lerp, clamp, smooth, add, sub, dot, unit, cross, joint, frame, THIGH, SHIN, TORSO, ARM, FORE };
