/**
 * Placement checks: one optional file per module, src/lib/content/<module>/placement.js, whose
 * default export lists exercises in course order, each tagged with the lesson it tests:
 *   export default [{ key: 'foundations/fractions-decimals-percentages#ex-id', lesson: 'foundations/fractions-decimals-percentages' }]
 * scripts/check-lessons.js checks that every key and lesson exists.
 */

/** @typedef {{ key: string, lesson: string }} PlacementItem */

const files = import.meta.glob('/src/lib/content/*/placement.js', {
	eager: true,
	import: 'default'
});

/**
 * The placement quiz of a module (empty if it has none yet).
 * @param {string} moduleId
 * @returns {PlacementItem[]}
 */
export function placementOf(moduleId) {
	return (
		/** @type {PlacementItem[] | undefined} */ (
			files[`/src/lib/content/${moduleId}/placement.js`]
		) ?? []
	);
}
