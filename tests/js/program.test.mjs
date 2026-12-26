import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { readCode, renew, writeCode } from '../../page/code.js';
import { bringPrograms, countOf, fromWeek, parsePrograms, place, readProgram, workoutAt, writeProgram } from '../../page/program.js';

const examples = JSON.parse(readFileSync(new URL('../programs.json', import.meta.url), 'utf8'));
const isKnown = number => number >= 1 && number <= 30 && number !== 13;
const all = () => true;

for (const { note, code, result, program, at } of examples) {
    test(`program, ${result}: ${note}`, () => {
        const read = readProgram(code, isKnown);
        assert.equal(read.result, result);
        assert.equal(read.at, at);
        if (program) {
            const { workouts, ...rest } = read.program;
            assert.deepEqual({ ...rest, codes: workouts.map(writeCode) }, { ...program, codes: program.codes.map(renew) });
            assert.equal(writeProgram(read.program), code);
            assert.equal(readCode(code, all).result, 'newer');
        }
    });
}

const { code } = examples[1];
const codes = examples[1].program.codes.map(renew);
const { program } = readProgram(code, all);

test('a code that was cut or changed in one letter never opens', () => {
    for (let i = 0; i < code.length; i++) {
        assert.notEqual(readProgram(code.slice(0, i), all).result, 'ok');
        for (const letter of 'Aq9_-z') {
            const other = code.slice(0, i) + letter + code.slice(i + 1);
            assert.ok(other === code || readProgram(other, all).result !== 'ok', `${i} ${letter}`);
        }
    }
});

test('it grows from its week on, each side of two, and repetitions stay', () => {
    const hasSides = number => number === 7;
    assert.equal(countOf(program), 32);
    assert.equal(writeCode(workoutAt(program, 0, hasSides)), codes[0]);
    const third = workoutAt(program, 2 * 4 + 1, hasSides); // the second workout of the third week
    assert.deepEqual([third.rounds, ...third.steps.map(s => s.amount)], [2, 45, 70, 45]);
    const fifth = workoutAt(program, 4 * 4 + 3, hasSides);
    assert.deepEqual([fifth.rounds, ...fifth.steps.map(s => s.unit + s.amount)], [4, 'r10', 's38']);
});

test('a workout that would grow too much stays as it was', () => {
    const long = readCode('1.c.s1800p0.4.14.z', all).workout;
    assert.equal(workoutAt({ ...program, week: [1], workouts: [long], rounds: { from: 2, amount: 1 } }, 3, () => false), long);
});

test('the same workout twice in a week is written once', () => {
    const [a, b] = codes.map(c => readCode(c, all).workout);
    const made = fromWeek([b, a, b], { weeks: 2, name: null, seconds: null, rounds: null });
    assert.deepEqual([made.week, made.workouts.map(writeCode)], [[1, 2, 1], [codes[1], codes[0]]]);
});

test('programs come back from pasted text, once each', () => {
    const { all: brought, found, added } = bringPrograms([{ code, at: 5 }], `x https://example.org/#${code}. ${examples[0].code}\n${codes[0]}`);
    assert.deepEqual([brought, found, added], [[{ code: examples[0].code, at: 0 }, { code, at: 5 }], 2, 1]);
});

test('what is followed is kept once, and broken storage is an empty list', () => {
    const one = place(place([], code, 0), code, 3);
    assert.deepEqual(one, [{ code, at: 3 }]);
    assert.deepEqual(parsePrograms(JSON.stringify([{ code, at: 999 }])), [{ code, at: 32 }]);
    for (const saved of [null, '', '{', '{}', '[1,null]', '[{"code":"2.x","at":1}]', JSON.stringify([{ code, at: -1 }])]) {
        assert.deepEqual(parsePrograms(saved), []);
    }
});
