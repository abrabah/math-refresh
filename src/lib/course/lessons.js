/**
 * The lesson registry.
 *
 * Every file src/lib/content/<module>/NN-slug.svx is a lesson.
 *   - <module> must match an id in modules.js
 *   - NN is a number that sets the order inside the module
 *   - slug becomes the URL: /learn/<module>/<slug>
 *
 * Frontmatter (between --- lines at the top of the file):
 *   title:       Lesson title (required)
 *   description: One sentence shown in lists and search (required)
 *   keywords:    Extra search words, e.g. [slope, tangent]
 *   minutes:     Estimated reading time
 *   section:     Optional group heading in the module's lesson list, e.g. "Derivatives"
 *   prerequisites: Lessons to know first, as paths: [foundations/functions, calculus/limits-intuitively]
 *   warmup:      2–3 exercises from earlier lessons for "Check you're ready", as keys:
 *                ['foundations/functions#composition-basic']  (quote them: # starts a YAML comment)
 */
import { modules } from './modules.js';

// Only the frontmatter is loaded here (cheap); the lesson body is loaded on demand.
const metadataFiles = import.meta.glob('/src/lib/content/*/*.svx', {
	query: '?metadata',
	eager: true,
	import: 'default'
});

const lessonLoaders = import.meta.glob('/src/lib/content/*/*.svx');

/**
 * @typedef {object} Lesson
 * @property {string} module   module id
 * @property {string} slug     URL slug
 * @property {string} path     "<module>/<slug>", used as the key for progress and bookmarks
 * @property {string} file     source file path
 * @property {number} order
 * @property {string} title
 * @property {string} description
 * @property {string[]} keywords
 * @property {number} [minutes]
 * @property {string} [section]
 * @property {string[]} prerequisites  lesson paths to know first
 * @property {string[]} warmup         exercise keys "<lesson path>#<exercise id>" for the readiness check
 */

/** @type {Lesson[]} */
export const lessons = Object.entries(metadataFiles)
	.map(([file, meta]) => {
		const [, , , , module, name] = file.split('/'); // /src/lib/content/<module>/<name>
		const match = name.match(/^(\d+)-(.+)\.svx$/);
		if (!match) throw new Error(`Lesson file name must look like 01-some-slug.svx: ${file}`);
		const m = /** @type {Record<string, any>} */ (meta ?? {});
		return {
			module,
			slug: match[2],
			path: `${module}/${match[2]}`,
			file,
			order: Number(match[1]),
			title: m.title ?? match[2],
			description: m.description ?? '',
			keywords: m.keywords ?? [],
			minutes: m.minutes,
			section: m.section,
			prerequisites: m.prerequisites ?? [],
			warmup: m.warmup ?? []
		};
	})
	.sort(
		(a, b) =>
			modules.findIndex((m) => m.id === a.module) - modules.findIndex((m) => m.id === b.module) ||
			a.order - b.order
	);

/** @param {string} moduleId */
export function lessonsOf(moduleId) {
	return lessons.filter((l) => l.module === moduleId);
}

/** @param {string} path "<module>/<slug>" */
export function getLesson(path) {
	return lessons.find((l) => l.path === path);
}

/** Position of a lesson in the whole course (module order, then file number), or -1. @param {string} path */
export function courseIndex(path) {
	return lessons.findIndex((l) => l.path === path);
}

/** Previous and next lesson within the same module. @param {Lesson} lesson */
export function neighbours(lesson) {
	const list = lessonsOf(lesson.module);
	const i = list.indexOf(lesson);
	return { prev: list[i - 1], next: list[i + 1] };
}

/** Loads the compiled lesson component. @param {Lesson} lesson */
export async function loadLessonComponent(lesson) {
	const mod = /** @type {{ default: import('svelte').Component }} */ (
		await lessonLoaders[lesson.file]()
	);
	return mod.default;
}
