import assert from 'node:assert/strict';
import test from 'node:test';
import { AREAS, build, buildProgram, LENGTHS, missing } from '../../page/builder.js';
import { minutes, timeline } from '../../page/clock.js';
import { writeCode } from '../../page/code.js';
import { writeProgram } from '../../page/program.js';

const exercise = (number, group, main, level = 1, needs = [], more = {}) => [number, { group, main, also: [], level, needs, sets: 3, seconds: 40, side: 'none', revision: 1, ...more }];
const exercises = Object.fromEntries([
    exercise(1, 'Legs', ['thighfront', 'buttocks']), exercise(2, 'Legs', ['thighfront'], 2), exercise(3, 'Pelvis', ['buttocks']), exercise(4, 'Pelvis', ['hipside'], 1, [], { side: 'halfway', seconds: 60 }),
    exercise(5, 'Calf', ['calves']), exercise(6, 'Upper', ['chest', 'backarm']), exercise(7, 'Upper', ['upperback']), exercise(8, 'Upper', ['upperback', 'frontarm'], 3, ['bar'], { seconds: 20 }),
    exercise(9, 'Core', ['belly']), exercise(10, 'Core', ['sides'], 2), exercise(11, 'Core', ['lowerback']), exercise(12, 'Mobility', ['chest']), exercise(13, 'Mobility', ['hipfront']), exercise(14, 'Mobility', ['feet'], 1, ['ball']),
    exercise(16, 'Legs', ['thighfront']), exercise(15, 'Core', ['belly'], 1, [], { notRecommended: 'x' }), exercise(121, 'Mobility', ['hipfront']),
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
