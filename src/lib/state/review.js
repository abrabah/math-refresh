/**
 * Spaced repetition for exercises, using FSRS (https://github.com/open-spaced-repetition/ts-fsrs).
 *
 * An exercise joins the review deck the first time the learner gets it right, reveals
 * its solution, or grades it themselves. Each time it is reviewed, FSRS picks the next
 * date so that the learner is likely (90%) but not certain to still remember it: reviews
 * come back after a day or two at first, then weeks, then months.
 *
 * The rating is derived from how the attempt went, so the learner never has to grade
 * an auto-checked exercise:
 *   Again  solution revealed before solving, "Not yet" on a self-checked exercise, or a
 *          multiple-choice question answered right only after a wrong pick (that's elimination)
 *   Hard   solved, but after a wrong answer or a hint
 *   Good   solved first time without help
 * Typos the checker can't read (a missing bracket, an unknown name) don't count as wrong answers.
 */
import { fsrs, createEmptyCard, generatorParameters, Rating, TypeConvert } from 'ts-fsrs';

export { Rating };

const scheduler = fsrs(
	generatorParameters({
		request_retention: 0.9,
		enable_fuzz: true, // spreads reviews out so they don't all fall on the same day
		// Exercises are not flashcards: no repeats within minutes, go straight to day-based intervals.
		enable_short_term: false,
		learning_steps: [],
		relearning_steps: []
	})
);

/**
 * An FSRS card as stored in localStorage: the ts-fsrs Card with its dates as ISO strings.
 * @typedef {{ due: string, last_review?: string, stability: number, difficulty: number, reps: number, lapses: number, state: number } & Record<string, any>} StoredCard
 */

/**
 * The card after a review.
 * @param {StoredCard | undefined} stored previous card, or undefined for a new one
 * @param {import('ts-fsrs').Grade} rating
 * @param {Date} [now]
 * @returns {StoredCard}
 */
export function review(stored, rating, now = new Date()) {
	const card = stored ? TypeConvert.card(stored) : createEmptyCard(now);
	return JSON.parse(JSON.stringify(scheduler.next(card, now, rating).card));
}

/**
 * The rating for one attempt at an exercise.
 * @param {{ correct: boolean, wrongAttempts: number, hintsShown: number, solutionShown: boolean, choice?: boolean }} attempt
 */
export function ratingFor({ correct, wrongAttempts, hintsShown, solutionShown, choice = false }) {
	if (!correct || solutionShown) return Rating.Again;
	if (choice && wrongAttempts > 0) return Rating.Again;
	if (wrongAttempts > 0 || hintsShown > 0) return Rating.Hard;
	return Rating.Good;
}

/** @param {StoredCard} card @param {Date} [now] */
export const isDue = (card, now = new Date()) => new Date(card.due) <= now;

/** "tomorrow", "in 3 days", "in 2 months". @param {StoredCard} card @param {Date} [now] */
export function dueText(card, now = new Date()) {
	const days = Math.round((new Date(card.due).getTime() - now.getTime()) / 86_400_000);
	if (days <= 0) return 'today';
	if (days === 1) return 'tomorrow';
	if (days < 45) return `in ${days} days`;
	if (days < 365) return `in ${Math.round(days / 30)} months`;
	return `in ${(days / 365).toFixed(1).replace(/\.0$/, '')} years`;
}

/**
 * Orders due exercises for a session: most overdue first, then interleaved so that
 * two exercises from the same lesson don't follow each other when it can be avoided.
 * Mixing topics is harder than blocked practice, and that is why it works.
 * @param {[string, StoredCard][]} due  [key "lesson#id", card] pairs
 * @returns {string[]} keys
 */
export function interleave(due) {
	const byLesson = new Map();
	for (const [key, card] of [...due].sort((a, b) => a[1].due.localeCompare(b[1].due))) {
		const lesson = key.split('#')[0];
		if (!byLesson.has(lesson)) byLesson.set(lesson, []);
		byLesson.get(lesson).push(key);
	}
	/** @type {string[]} */
	const out = [];
	let previous = '';
	while (byLesson.size) {
		// the lesson with the most remaining exercises that isn't the one just used
		const lessons = [...byLesson.keys()].sort((a, b) => byLesson.get(b).length - byLesson.get(a).length);
		const lesson = lessons.find((l) => l !== previous) ?? lessons[0];
		const queue = byLesson.get(lesson);
		out.push(queue.shift());
		if (!queue.length) byLesson.delete(lesson);
		previous = lesson;
	}
	return out;
}
