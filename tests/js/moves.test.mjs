import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Body, MAN, parts } from '../../page/body3d.js';
import { MOVES, SOLE, breathAt, when } from '../../page/moves3d.js';
import { WOMAN } from '../../page/woman3d.js';
import { ARM, FORE, SHIN, THIGH, add, dot, sub } from '../../page/space3d.js';

const bodies = [MAN, WOMAN].map(who => new Body(who)), far = (a, b) => Math.sqrt(dot(sub(a, b), sub(a, b))), steps = n => Array.from({ length: n + 1 }, (_, i) => i / n);
const world = (f, p) => add(add(add(f.o, f.x, p[0]), f.y, p[1]), f.z, p[2]);

test('the page offers the exercises that have a movement, and no others', () => {
    const listed = readFileSync(new URL('../../page/ui.js', import.meta.url), 'utf8').match(/IN_3D = \[([\d, ]+)\]/)[1].split(',').map(Number);
    assert.deepEqual(listed, Object.keys(MOVES).map(Number));
});

for (const body of bodies) for (const [exercise, move] of Object.entries(MOVES)) {
    const number = `${exercise} (${body.who.name})`, pose = t => move.pose(t, body.who.shoulders);
    test(`exercise ${number}: the limbs reach and keep their length`, () => {
        for (const t of steps(20)) {
            const b = pose(t);
            for (const n of ['L', 'R']) {
                for (const [from, to, long] of [['thigh', 'shin', THIGH], ['shin', 'foot', SHIN], ['arm', 'fore', ARM], ['fore', 'hand', FORE]]) {
                    assert.ok(Math.abs(far(b[from + n].o, b[to + n].o) - long) < 0.75, `${from}${n} at ${t}: ${far(b[from + n].o, b[to + n].o).toFixed(2)} and not ${long}`);
                }
            }
        }
    });
    test(`exercise ${number}: nothing goes through the floor`, () => {
        for (const t of steps(4)) {
            const bones = pose(t), { at } = body.fit(bones);
            let low = 99; for (let i = 1; i < at.length; i += 3) low = Math.min(low, at[i]);
            assert.ok(low > -1.5, `the body at ${t}: ${low.toFixed(2)}`);
            for (const n of ['L', 'R']) assert.ok(Math.min(...SOLE.map(p => world(bones['foot' + n], p)[1])) > -1.5, `foot ${n} at ${t}`);
        }
    });
    test(`exercise ${number}: the hands stay out of the body`, () => {
        for (const t of steps(20)) {
            const b = pose(t);
            for (const n of ['L', 'R']) for (const along of [0, -4, -8]) {
                const d = sub(world(b['hand' + n], [0, along, 0]), (b.chest ?? b.torso).o), at = b.chest ?? b.torso, [x, y, z] = [dot(d, at.x), dot(d, at.y), dot(d, at.z)];
                assert.ok(y < 0 || y > 40 || Math.hypot(x / 12 * 14 / body.who.shoulders, z / 7) > 1, `hand ${n} at ${t}: ${[x, y, z].map(v => v.toFixed(1))}`);
            }
        }
    });
    test(`exercise ${number}: nothing jumps, also when it begins again`, () => {
        const all = move.clock.reduce((sum, [long]) => sum + long, 0), quick = Math.max(...move.clock.map(([long, from, to]) => Math.abs(to - from) / long)), most = Math.max(0.06, quick / 30 * 1.6); let last = null;
        for (let s = 0; s < 2 * all; s += 1 / 30) {
            const now = when(move, s); if (last !== null) assert.ok(move.isRound && last - now > 0.9 || Math.abs(now - last) < most, `after ${s.toFixed(2)} seconds`); last = now;
        }
        for (const t of steps(60).slice(1)) for (const [n, f] of Object.entries(pose(t))) assert.ok(far(f.o, pose(t - 1 / 60)[n].o) < (n.startsWith('rope') ? 24 : move.isRound ? 12 : 6), `${n} at ${t}`); // a rope is quick
        if (move.isRound) for (const [n, f] of Object.entries(pose(1))) assert.ok(far(f.o, pose(0)[n].o) < 0.1, `${n} is not where it began`);
    });
}

test('the breath goes out with the effort and in on the way back', () => {
    const all = move => move.clock.reduce((sum, [long]) => sum + long, 0), chest = (n, t) => breathAt(MOVES[n], t);
    for (const n of [6, 62, 109]) { // down slowly and up: full of air at the bottom, empty at the top
        assert.ok(chest(n, 2.8) > 0.95 && chest(n, all(MOVES[n]) - 0.1) < 0.05, `exercise ${n}`);
    }
    for (const n of [9, 31, 104]) { // up first: empty at the top
        assert.ok(chest(n, 0) > 0.95 && chest(n, MOVES[n].clock[0][0] + 0.1) < 0.05, `exercise ${n}`);
    }
    for (const n of [5, 14, 74, 85, 121, 155]) assert.equal(chest(n, 1), null, `exercise ${n} breathes in a time of its own`);
    for (const [n, move] of Object.entries(MOVES)) {
        let last = breathAt(move, 0);
        for (let s = 0; s < 2 * all(move); s += 1 / 30) { const now = breathAt(move, s); assert.ok(now === null && last === null || now >= 0 && now <= 1 && Math.abs(now - last) < 0.08, `exercise ${n} after ${s.toFixed(2)}`); last = now; }
    }
});

test('a bent wrist is one piece: the shape of the hand begins inside the skin of the wrist and has no end that sticks out', () => {
    for (const who of [MAN, WOMAN]) {
        for (const [bone, , { points }] of parts(who)) if (/^(hand|fist)/.test(bone)) assert.ok(points.every((v, i) => i % 3 !== 1 || v < 1.5), `${who.name} ${bone}`);
        assert.ok(new Body(who).where.some(at => at.of === 'hand'), who.name);
    }
});

test('an open hand is as long as a hand of people: from the heel of the hand to the fingertips, about a ninth of the height', () => {
    for (const who of [MAN, WOMAN]) {
        const made = parts(who), lowest = made.find(([bone]) => bone === 'handL')[2].points.reduce((low, v, i) => i % 3 === 1 ? Math.min(low, v) : low, 0), head = MOVES[173].pose(0, who.shoulders).head;
        const height = head.o[1] + made.filter(([bone]) => bone === 'head').reduce((top, [, , { points }]) => points.reduce((high, v, i) => i % 3 === 1 ? Math.max(high, v) : high, top), 0), long = (who.wrist ? 1.65 : 2.1) - lowest;
        assert.ok(long / height > 0.085 && long / height < 0.115, `${who.name} ${(long / height).toFixed(3)}`);
    }
});

test('the open hand of the man is wider than that of the woman, and both are flat where they lie on the floor', () => {
    const [man, woman] = [MAN, WOMAN].map(who => { const p = parts(who).find(([bone]) => bone === 'handL')[2].points, at = q => p.filter((_, i) => i % 3 === q); return { wide: Math.max(...at(2)) - Math.min(...at(2)), low: Math.min(...at(0)) }; });
    assert.ok(man.wide > 1.15 * woman.wide, `${man.wide.toFixed(1)} and ${woman.wide.toFixed(1)}`);
    for (const { low } of [man, woman]) assert.ok(low < -2.2 && low > -2.75, low.toFixed(2)); // the middle of the wrist is 2.6 over the floor
});
