/**
 * Shared state between a lesson page, its exercises and their hints/choices/solutions.
 * Svelte's context API passes it down without props.
 */
import { getContext, setContext } from 'svelte';

const LESSON = Symbol('lesson');
const EXERCISE = Symbol('exercise');

/**
 * @typedef {object} LessonContext
 * @property {string} path                      lesson path "<module>/<slug>"
 * @property {() => number} nextExerciseNumber
 * @property {string[]} exerciseKeys            filled in by each <Exercise>
 * @property {{ id: string, onReviewed: (rating: number) => void }} [review]
 *   Set by the review page: only the exercise with this id is shown, as a fresh attempt,
 *   and onReviewed is called once it has been graded.
 */

/**
 * Set by the lesson page and the review page.
 * @param {LessonContext} value
 */
export const setLessonContext = (value) => setContext(LESSON, value);

/** @returns {LessonContext | undefined} */
export const getLessonContext = () => getContext(LESSON);

/** True inside an <Exercise>: lets figures know whether they belong to the question. */
export const inExercise = () => !!getContext(EXERCISE);

/**
 * Set by <Exercise>.
 * @typedef {object} ExerciseContext
 * @property {() => number} registerHint       returns the hint's number (1, 2, ...)
 * @property {(why?: string) => number} registerChoice  returns the choice's index (0, 1, ...); `why` explains picking it
 * @property {(index: number) => void} markCorrectChoice
 * @property {() => void} registerSolution
 * @property {() => number} registerStep       returns the step's index (0, 1, ...), see <Steps>
 * @property {ExerciseUi} ui
 * @property {{ values: Record<string, number> | null, seed: number | null }} variant
 *   the current param values of a parameterised exercise (null without params), read by <P> and <M>
 * @property {{ params?: Record<string, any>, where?: string }} paramSpec  the exercise's `params` and `where`
 */

/**
 * @typedef {object} ExerciseUi
 * @property {number} hintsShown
 * @property {number | null} selectedChoice
 * @property {boolean} solutionShown
 * @property {boolean} stepsOpen               "Break it into steps" was pressed
 * @property {number} stepsDone                steps solved or revealed, in order
 * @property {{ input: string, feedback: any, revealed: boolean }[]} steps  state of each <Step>
 * @property {number} helpUsed                 other help that counts like a hint for the rating
 *                                             (steps opened, a step revealed, "Explain my mistake")
 */

/** @param {ExerciseContext} value */
export const setExerciseContext = (value) => setContext(EXERCISE, value);

/** @returns {ExerciseContext} */
export const getExerciseContext = () => {
	const ctx = getContext(EXERCISE);
	if (!ctx) throw new Error('<Hint>, <Choice>, <Solution>, <Steps>, <P> and <M> must be placed inside an <Exercise>');
	return /** @type {ExerciseContext} */ (ctx);
};

/** The exercise context, or undefined outside an exercise (<P> and <M> also work in plain text). */
export const findExerciseContext = () => /** @type {ExerciseContext | undefined} */ (getContext(EXERCISE));
