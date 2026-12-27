// Adds an exercise to a workout that is kept, and a workout to a program that is kept. Pure, so it is tested in Node; app.js keeps the result.
import { writeCode } from './code.js';
import { fromWeek, writeProgram } from './program.js';

/** The workout with the exercise at its end, in the times of the workout. Where each exercise is done a few times in a row, so is this one. */
export function withExercise(workout, { exercise, revision, sets }) {
    const { unit, amount, rest, rounds, steps } = workout;
    const isInRows = rounds === 1 && steps.some((s, i) => i > 0 && s.exercise === steps[i - 1].exercise);
    return { ...workout, steps: [...steps, ...Array.from({ length: isInRows ? sets : 1 }, () => ({ exercise, revision, unit, amount, rest }))] };
}

/** The program with the workout at the end of its week, and the place in it: the same week and the same workout as before. */
export function withWorkout(program, at, workout) {
    const size = program.week.length;
    const { workouts, week, ...rest } = program;
    return { program: fromWeek([...week.map(place => workouts[place - 1]), workout], rest), at: Math.floor(at / size) * (size + 1) + at % size };
}

/** The list with one code in the place of another. Null when the old one isn't there any more: another tab may have changed it. */
export const swap = (codes, from, to) => codes.includes(from) ? codes.map(c => c === from ? to : c).filter((c, i, all) => all.indexOf(c) === i) : null;
export const swapProgram = (all, from, to) => all.some(p => p.code === from) ? all.filter(p => p.code !== to.code || p.code === from).map(p => p.code === from ? to : p) : null;

/** The new code, or null when it would be too much. */
export const extendWorkout = (workout, added) => writeCode(withExercise(workout, added));
export function extendProgram(program, { at, done }, workout) {
    const more = withWorkout(program, at, workout);
    const code = writeProgram(more.program);
    return code === null ? null : { code, at: more.at, done: done.map(i => withWorkout(program, i, workout).at) };
}
