/**
 * Merging two copies of the learner's progress (this browser and a sync file, or an imported file).
 *
 * The rule is per item, so the result doesn't depend on which copy is "newer" overall, and
 * merging the same copies again changes nothing:
 *   - lessons, exercises, bookmarks: the entry with the later `at` wins
 *     (an exercise stays solved if either copy solved it, and keeps the larger attempt count)
 *   - review cards: the card with the later `last_review` wins (then the one with more reviews)
 *   - lastVisited: the later one
 *   - removals (a bookmark removed, an exercise reset, a card dropped) are remembered in
 *     `removed` with their time, and win over any copy of the item older than the removal.
 *     This is what stops a removed bookmark from coming back from the other copy.
 * "Reset everything" is not merged: it replaces the sync file (see sync.svelte.js).
 */

/** Sections of the progress data that are maps of items, and the time of each item (ms). */
const sections = {
	lessons: (/** @type {any} */ v) => v?.at ?? 0,
	exercises: (/** @type {any} */ v) => v?.at ?? 0,
	bookmarks: (/** @type {any} */ v) => v?.at ?? 0,
	reviews: (/** @type {any} */ v) => Date.parse(v?.last_review ?? '') || 0
};

/** Key of a removal in `removed`, e.g. "bookmarks:calculus/limits". */
export const removedKey = (
	/** @type {keyof typeof sections} */ section,
	/** @type {string} */ key
) => `${section}:${key}`;

/**
 * @template {Record<string, any>} T
 * @param {T} a progress data (already migrated)
 * @param {T} b progress data (already migrated)
 * @returns {T} a new object; neither input is changed
 */
export function mergeProgress(a, b) {
	/** @type {Record<string, number>} */
	const removed = { ...(a.removed ?? {}) };
	for (const [k, t] of Object.entries(b.removed ?? {})) removed[k] = Math.max(removed[k] ?? 0, t);

	/** @type {Record<string, any>} */
	const out = { ...a, removed };
	for (const [section, timeOf] of Object.entries(sections)) {
		const left = a[section] ?? {};
		const right = b[section] ?? {};
		/** @type {Record<string, any>} */
		const merged = {};
		for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
			const x = left[key];
			const y = right[key];
			let winner = !x
				? y
				: !y
					? x
					: timeOf(y) > timeOf(x) || (timeOf(y) === timeOf(x) && (y.reps ?? 0) > (x.reps ?? 0))
						? y
						: x;
			if (section === 'exercises' && x && y) {
				winner = {
					...winner,
					solved: !!(x.solved || y.solved),
					attempts: Math.max(x.attempts ?? 0, y.attempts ?? 0)
				};
			}
			const removedAt = removed[removedKey(/** @type {any} */ (section), key)];
			if (removedAt !== undefined && removedAt >= timeOf(winner)) continue;
			merged[key] = winner;
		}
		out[section] = merged;
	}
	const [la, lb] = [a.lastVisited, b.lastVisited];
	out.lastVisited = !la ? (lb ?? null) : !lb ? la : lb.at > la.at ? lb : la;
	return /** @type {T} */ (out);
}
