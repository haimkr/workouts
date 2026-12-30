// A wreath of flowers for the head of a figure, for a greeting. Loaded only with one.
import { cross, unit } from './space3d.js';

/** Flattened balls in one mesh; each is [middle, the way it faces, size across, size along]. */
function balls(list, around = 10, high = 6) {
    const points = [], normals = [], index = [];
    for (const [m, face, wide, deep] of list) {
        const z = unit(face), x = unit(cross(Math.abs(z[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], z)), y = cross(z, x), first = points.length / 3;
        for (let i = 0; i <= high; i++) {
            for (let j = 0; j <= around; j++) {
                const a = Math.PI * i / high, b = 2 * Math.PI * j / around, p = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
                const n = unit([p[0] / wide, p[1] / wide, p[2] / deep]);
                points.push(...m.map((v, k) => v + wide * (p[0] * x[k] + p[1] * y[k]) + deep * p[2] * z[k]));
                normals.push(...m.map((_, k) => n[0] * x[k] + n[1] * y[k] + n[2] * z[k]));
                if (i < high && j < around) {
                    const q = first + i * (around + 1) + j, r = q + around + 1;
                    index.push(q, r, q + 1, q + 1, r, r + 1);
                }
            }
        }
    }
    return { points: new Float32Array(points), normals: new Float32Array(normals), index: new Uint16Array(index) };
}

/** The parts of the wreath, in the frame of the head: over the forehead, and lower behind. It is open where there is a bun. */
export function wreath(who) {
    const open = who.knot ? 0.62 : 0, over = who.knot ? 1.55 : 1.05, COUNT = who.knot ? 15 : 17;
    const at = a => { // round the hair, where it is at this height
        const y = 6.7 + 1.1 * Math.cos(a), size = Math.sqrt(1 - ((y - 3) / 7.8) ** 2);
        return [(6.7 * size + over) * Math.sin(a), y, -1.2 + (8.2 * size + over) * Math.cos(a)];
    };
    const outward = p => unit([p[0], 2.2, p[2] + 1.2]);
    const petals = [[], [], []], hearts = [], leaves = [], stem = [];
    for (let i = 0; i < COUNT; i++) {
        const a = who.knot ? (Math.PI - open) * (2 * i / (COUNT - 1) - 1) : 2 * Math.PI * i / COUNT, m = at(a), z = outward(m), x = unit(cross([0, 1, 0], z)), y = cross(z, x), size = [1, 0.84, 0.92][i % 3];
        const on = (r, b, out) => m.map((v, k) => v + r * (Math.cos(b) * x[k] + Math.sin(b) * y[k]) + out * z[k]);
        for (let j = 0; j < 5; j++) {
            const b = 2 * Math.PI * (j + 0.25 * (i % 4)) / 5, tilt = z.map((v, k) => v + 0.45 * (Math.cos(b) * x[k] + Math.sin(b) * y[k]));
            petals[i % 3].push([on(0.86 * size, b, 0.35), tilt, 0.72 * size, 0.26]);
        }
        hearts.push([on(0, 0, 0.55), z, 0.5 * size, 0.36]);
        const next = at(a + Math.PI / COUNT);
        for (const s of [1, -1]) leaves.push([[next[0], next[1] + 0.95 * s, next[2]], outward(next), 0.62, 0.2], [[next[0], next[1] + 1.5 * s, next[2]], outward(next), 0.36, 0.16]);
    }
    for (let i = 0; i <= 60; i++) { const a = (Math.PI - open) * (i / 30 - 1), p = at(a); stem.push([p, outward(p), 0.36, 0.36]); }
    return [['petalPink', balls(petals[0])], ['petalWhite', balls(petals[1])], ['petalYellow', balls(petals[2])], ['heart', balls(hearts)], ['leaf', balls([...leaves, ...stem], 7, 4)]];
}
