/**
 * Learner progress and bookmarks, saved in the browser's localStorage.
 *
 * Usage in a component:
 *   import { progress } from '#lib/state/progress.svelte.js';
 *   progress.isLessonDone('calculus/limits')
 *   progress.toggleBookmark('calculus/limits')
 *
 * The state is reactive (Svelte 5 runes), so the UI updates automatically.
 * Everything is stored under one key as JSON; see `emptyData()` for the shape.
 */
import { browser } from '$app/env';
import { review, isDue, Rating } from './review.js';
import { mergeProgress, removedKey } from './merge.js';

const STORAGE_KEY = 'math-refresh:progress';
const VERSION = 1;

function emptyData() {
	return {
		version: VERSION,
		/** @type {Record<string, { done: boolean, at: number }>} lesson path -> status */
		lessons: {},
		/** @type {Record<string, { solved: boolean, attempts: number, at: number }>} "lesson#exerciseId" -> status */
		exercises: {},
		/** @type {Record<string, import('./review.js').StoredCard>} "lesson#exerciseId" -> spaced-repetition card (see review.js) */
		reviews: {},
		/** @type {Record<string, { at: number }>} lesson path -> bookmark */
		bookmarks: {},
		/** @type {{ path: string, at: number } | null} the lesson opened most recently */
		lastVisited: null,
		/** @type {Record<string, number>} "section:key" -> when it was removed, so merging doesn't bring it back (see merge.js) */
		removed: {}
	};
}

/** @typedef {ReturnType<typeof emptyData>} ProgressData */

/**
 * Saved data in the current shape. Progress saved before spaced repetition existed has no
 * `reviews`: its solved exercises join the deck as if reviewed (Good) when they were solved,
 * so they come back over the next days instead of never.
 * @param {any} parsed
 * @returns {ProgressData}
 */
function migrate(parsed) {
	const data = { ...emptyData(), ...parsed };
	for (const key of ['lessons', 'exercises', 'reviews', 'bookmarks', 'removed']) {
		if (!data[key] || typeof data[key] !== 'object') data[key] = {};
	}
	if (!parsed.reviews) {
		for (const [key, ex] of Object.entries(data.exercises)) {
			if (/** @type {any} */ (ex)?.solved && !key.startsWith('preview#')) {
				data.reviews[key] = review(undefined, Rating.Good, new Date(/** @type {any} */ (ex).at || Date.now()));
			}
		}
	}
	data.version = VERSION;
	return data;
}

/**
 * Reads a progress file (export or sync file) into the current shape.
 * @param {string} json
 * @returns {ProgressData}
 */
export function parseProgress(json) {
	let parsed;
	try {
		parsed = JSON.parse(json);
	} catch {
		throw new Error('this file is not a Math Refresh progress file.');
	}
	if (!parsed || typeof parsed !== 'object' || typeof parsed.lessons !== 'object' || !parsed.lessons)
		throw new Error('this file is not a Math Refresh progress file.');
	return migrate(parsed);
}

class Progress {
	/** @type {ProgressData} */
	data = $state(emptyData());
	/** True once data has been read from localStorage (it is empty during server rendering). */
	loaded = $state(false);
	/** @type {Set<(data: ProgressData) => void>} called after every save (the sync file listens) */
	#listeners = new Set();
	/** @type {Map<string, number>} exercise keys whose attempts are not saved (see practiceOnly) */
	#practice = new Map();

	/** Call once in the browser (done in the root layout). */
	load() {
		if (!browser) return;
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) this.data = migrate(JSON.parse(raw));
		} catch (err) {
			console.warn('Could not read saved progress', err);
		}
		// Another tab saved: take its data, so this tab doesn't overwrite it with an older copy.
		window.addEventListener('storage', (e) => {
			if (e.key !== STORAGE_KEY) return;
			try {
				this.data = e.newValue ? migrate(JSON.parse(e.newValue)) : emptyData();
			} catch {
				/* ignore a broken value */
			}
		});
		this.loaded = true;
	}

	save() {
		// Child components mount before the root layout calls load(); saving then would
		// overwrite the stored progress with empty data.
		if (!browser || !this.loaded) return;
		localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
		for (const fn of this.#listeners) fn(this.data);
	}

	/**
	 * Calls fn after every save. Returns a function that stops it.
	 * @param {(data: ProgressData) => void} fn
	 */
	onSave(fn) {
		this.#listeners.add(fn);
		return () => this.#listeners.delete(fn);
	}

	/**
	 * Replaces all data (after merging in a sync file) and saves it.
	 * @param {any} data
	 */
	replaceData(data) {
		this.data = migrate(data);
		this.save();
	}

	/**
	 * Attempts at this exercise are not saved until the returned function is called: no attempt,
	 * no solved flag, no review card. Used by the readiness check and the placement quiz, which
	 * show exercises with the review-page mechanism but are not (always) reviews.
	 * <Exercise> still calls recordAttempt/recordReview as usual; they just don't store anything.
	 * @param {string} key "lessonPath#exerciseId"
	 */
	practiceOnly(key) {
		this.#practice.set(key, (this.#practice.get(key) ?? 0) + 1);
		return () => {
			const n = (this.#practice.get(key) ?? 1) - 1;
			if (n > 0) this.#practice.set(key, n);
			else this.#practice.delete(key);
		};
	}

	// ----- lessons -----

	/** @param {string} path */
	isLessonDone(path) {
		return !!this.data.lessons[path]?.done;
	}

	/** @param {string} path @param {boolean} done */
	setLessonDone(path, done) {
		this.data.lessons[path] = { done, at: Date.now() };
		this.save();
	}

	/** @param {string} path */
	visit(path) {
		this.data.lastVisited = { path, at: Date.now() };
		this.save();
	}

	/** @param {string[]} paths fraction (0..1) of the given lessons that are done */
	fractionDone(paths) {
		if (paths.length === 0) return 0;
		return paths.filter((p) => this.isLessonDone(p)).length / paths.length;
	}

	// ----- exercises -----

	/** @param {string} key "lessonPath#exerciseId" */
	exercise(key) {
		return this.data.exercises[key];
	}

	/** @param {string} key @param {boolean} correct */
	recordAttempt(key, correct) {
		if (this.#practice.has(key)) return;
		const prev = this.data.exercises[key] ?? { solved: false, attempts: 0, at: 0 };
		this.data.exercises[key] = {
			solved: prev.solved || correct,
			attempts: prev.attempts + 1,
			at: Date.now()
		};
		this.save();
	}

	/** @param {string} key */
	resetExercise(key) {
		delete this.data.exercises[key];
		delete this.data.reviews[key];
		this.data.removed[removedKey('exercises', key)] = this.data.removed[removedKey('reviews', key)] = Date.now();
		this.save();
	}

	/** Number of solved exercises whose key starts with the given prefix (e.g. a module id). */
	solvedCount(prefix = '') {
		return Object.entries(this.data.exercises).filter(
			([key, value]) => value.solved && key.startsWith(prefix)
		).length;
	}

	// ----- spaced repetition -----

	/** @param {string} key "lessonPath#exerciseId" */
	card(key) {
		return this.data.reviews[key];
	}

	/**
	 * Records a review of an exercise and schedules the next one.
	 * @param {string} key @param {import('ts-fsrs').Grade} rating
	 */
	recordReview(key, rating) {
		// Practice only: the card this review would give, not saved.
		if (this.#practice.has(key)) return review(this.data.reviews[key], rating);
		this.data.reviews[key] = review(this.data.reviews[key], rating);
		this.save();
		return this.data.reviews[key];
	}

	/** Takes an exercise out of the review deck (e.g. it no longer exists). @param {string} key */
	removeCard(key) {
		delete this.data.reviews[key];
		this.data.removed[removedKey('reviews', key)] = Date.now();
		this.save();
	}

	/** Keys of the exercises due for review now. */
	dueKeys(now = new Date()) {
		return Object.keys(this.data.reviews).filter((key) => isDue(this.data.reviews[key], now));
	}

	// ----- bookmarks -----

	/** @param {string} path */
	isBookmarked(path) {
		return path in this.data.bookmarks;
	}

	/** @param {string} path */
	toggleBookmark(path) {
		if (this.isBookmarked(path)) {
			delete this.data.bookmarks[path];
			this.data.removed[removedKey('bookmarks', path)] = Date.now();
		} else this.data.bookmarks[path] = { at: Date.now() };
		this.save();
	}

	// ----- backup -----

	exportJson() {
		return JSON.stringify(this.data, null, 2);
	}

	/**
	 * Loads progress from an exported (or sync) file.
	 * @param {string} json
	 * @param {{ merge?: boolean }} [options] merge: combine with the progress here (see merge.js) instead of replacing it
	 */
	importJson(json, { merge = false } = {}) {
		const incoming = parseProgress(json);
		this.data = merge ? mergeProgress($state.snapshot(this.data), incoming) : incoming;
		this.save();
	}


	reset() {
		this.data = emptyData();
		this.save();
	}
}

export const progress = new Progress();
