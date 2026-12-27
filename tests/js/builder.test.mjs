import assert from 'node:assert/strict';
import test from 'node:test';
import { AREAS, BEAT_AREAS, BEAT_LENGTHS, build, buildProgram, LENGTHS, missing } from '../../page/builder.js';
import { minutes, timeline } from '../../page/clock.js';
import { writeCode } from '../../page/code.js';
import { warmUpOf } from '../../page/order.js';
import { writeProgram } from '../../page/program.js';

const exercise = (number, group, main, level = 1, needs = [], more = {}) => [number, { group, main, also: [], level, needs, sets: 3, seconds: 40, side: 'none', revision: 1, warm: [], ...more }];
const exercises = Object.fromEntries([
    exercise(1, 'Legs', ['thighfront', 'buttocks']), exercise(2, 'Legs', ['thighfront'], 2), exercise(3, 'Pelvis', ['buttocks']), exercise(4, 'Pelvis', ['hipside'], 1, [], { side: 'halfway', seconds: 60 }),
    exercise(5, 'Calf', ['calves']), exercise(6, 'Upper', ['chest', 'backarm']), exercise(7, 'Upper', ['upperback']), exercise(8, 'Upper', ['upperback', 'frontarm'], 3, ['bar'], { seconds: 20 }),
    exercise(9, 'Core', ['belly']), exercise(10, 'Core', ['sides'], 2), exercise(11, 'Core', ['lowerback']), exercise(12, 'Mobility', ['chest']), exercise(13, 'Mobility', ['hipfront']), exercise(14, 'Mobility', ['feet'], 1, ['ball']),
    exercise(16, 'Legs', ['thighfront']), exercise(15, 'Core', ['belly'], 1, [], { notRecommended: 'x' }), exercise(121, 'Mobility', ['hipfront'], 1, [], { warm: ['moving'] }),
    exercise(122, 'Calf', ['calves'], 1, [], { warm: ['moving'] }), exercise(123, 'Calf', ['calves'], 2, [], { warm: ['moving'] }),
    ...[31, 32, 33, 34, 35].map(n => exercise(n, 'Other', ['feet'], 1, ['x'], { needs: [], main: [], warm: ['legs'] })), exercise(36, 'Other', [], 1, [], { warm: ['upper'] }),
]);
const answers = { length: '10', gear: [], area: 'whole', part: '', level: '1' };
const hasSides = n => exercises[n].side === 'halfway';
const numbers = built => [...new Set(built.workout.steps.map(s => s.exercise))];

test('only what fits the level and the equipment, whatever is asked', () => {
    for (const length of LENGTHS) for (const level of ['1', '2', '3']) for (const gear of [[], ['bar'], ['bar', 'ball']]) for (const area of AREAS) for (let turn = 0; turn < 5; turn++) {
        const built = build({ length, level, gear, area, part: '' }, exercises, turn);
        assert.notEqual(writeCode(built.workout), null);
        for (const n of numbers(built)) {
            assert.ok(exercises[n].level <= Number(level) && exercises[n].needs.every(x => gear.includes(x)) && !exercises[n].notRecommended);
        }
    }
});

test('the time is near what was asked when enough exercises fit', () => {
    for (const length of ['5', '10', '20']) {
        const time = minutes(timeline(build({ ...answers, length }, exercises).workout, hasSides));
        assert.ok(Math.abs(time - Number(length)) <= Number(length) / 4, `${length}: ${time}`);
    }
});

test('the same answers and turn give the same workout, and another turn another one', () => {
    assert.deepEqual(build(answers, exercises, 3), build(answers, exercises, 3));
    assert.ok(new Set([0, 1, 2, 3, 4, 5].map(turn => writeCode(build({ ...answers, length: '5' }, exercises, turn).workout))).size > 1);
});

test('stretching is only stretching, and marching is not one', () => {
    assert.ok(numbers(build({ ...answers, area: 'stretch' }, exercises)).every(n => exercises[n].group === 'Mobility' && n !== 121));
});

test('a part of the body comes first, and what has nothing for it says what would help', () => {
    const built = build({ ...answers, area: '', part: 'upperback' }, exercises);
    assert.ok(numbers(built).includes(7));
    assert.equal(built.isFew, true);
    assert.equal(build({ ...answers, area: '', part: 'feet' }, exercises), null);
    assert.deepEqual(missing('feet', exercises), ['ball']);
});

test('a program of four weeks for the same answers', () => {
    const program = buildProgram(answers, exercises, 0, i => 'x' + i);
    assert.equal(program.week.length, 3);
    assert.equal(program.name, 'x0');
    assert.notEqual(writeProgram(program), null);
});

test('it opens with a warm-up that suits the level and changes from one workout to the next', () => {
    const openings = (level, area) => [0, 1, 2].map(turn => {
        const { workout } = build({ ...answers, length: '20', level, area }, exercises, turn);
        return workout.steps.slice(0, warmUpOf(workout, n => exercises[n].warm.length > 0)).map(s => s.exercise);
    });
    for (const level of ['1', '2']) for (const area of ['whole', 'legs']) {
        const all = openings(level, area);
        assert.ok(all.every(o => o.length === 3 && new Set(o).size === 3 && exercises[o[0]].warm.includes('moving') && o.every(n => exercises[n].level <= Number(level))), JSON.stringify(all));
        assert.equal(new Set(all.map(String)).size, 3);
        assert.ok(new Set(all.map(o => o[0])).size > 1);
    }
});

test('a rhythm routine: simple exercises without equipment in quick rounds, near the time that was asked', () => {
    const some = (n, group, main, level = 1) => exercise(n, group, main, level);
    const many = Object.fromEntries([
        some(6, 'Legs', ['thighfront', 'buttocks']), some(9, 'Pelvis', ['buttocks']), some(40, 'Calf', ['calves']), some(41, 'Legs', ['thighback', 'buttocks']), some(44, 'Legs', ['thighfront', 'buttocks'], 2),
        some(24, 'Core', ['belly']), some(30, 'Core', ['lowerback']), some(31, 'Core', ['belly']), some(33, 'Core', ['sides', 'belly']), some(34, 'Core', ['sides', 'belly']), some(39, 'Core', ['belly'], 3), exercise(16, 'Core', ['belly']),
        some(60, 'Upper', ['chest', 'backarm']), some(61, 'Upper', ['chest', 'backarm']), some(64, 'Upper', ['upperback']), some(130, 'Upper', ['upperback']),
        some(139, 'Core', ['belly']), some(140, 'Core', ['sides', 'belly']), some(141, 'Core', ['belly']), some(143, 'Core', ['sides', 'belly'], 2),
    ]);
    let onWall = 0;
    for (const area of BEAT_AREAS) for (const length of BEAT_LENGTHS) for (const level of ['1', '2', '3']) for (let turn = 0; turn < 8; turn++) {
        const asked = { style: 'beat', length, level, area, gear: ['bar'], part: '' };
        const { workout, isFew } = build(asked, many, turn);
        const all = workout.steps.map(s => s.exercise);
        const time = minutes(timeline(workout, () => false));
        assert.equal(workout.kind, 'b');
        assert.equal(isFew, false);
        assert.ok(all.length >= 3 && all.length <= 5 && new Set(all).size === all.length && workout.rounds >= 2 && workout.rounds <= 6);
        assert.ok(all.every(n => many[n].level <= Number(level) && n !== 16));
        assert.ok(Math.abs(time - Number(length)) <= Number(length) / 4, `${area} ${length} ${level}: ${time}`);
        const wall = all.filter(n => n >= 139);
        assert.ok(wall.length === 0 || (area === 'belly' && wall.length === all.length));
        onWall += wall.length > 0;
        const standing = all.map(n => [6, 40, 41, 44].includes(n));
        assert.deepEqual(standing, [...standing].sort((a, b) => b - a));
        assert.notEqual(writeCode(workout), null);
        assert.deepEqual(build(asked, many, turn), build(asked, many, turn));
    }
    assert.ok(onWall > 0);
    assert.notEqual(writeProgram(buildProgram({ style: 'beat', length: '10', level: '1', area: 'belly', gear: [], part: '' }, many, 0, i => 'x' + i)), null);
});
