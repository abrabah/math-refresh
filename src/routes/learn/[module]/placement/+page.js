import { error } from '@sveltejs/kit';
import { modules, getModule } from '#lib/course/modules.js';
import { lessonsOf } from '#lib/course/lessons.js';
import { placementOf } from '#lib/course/placement.js';

/** One placement page per module, prerendered (also for modules whose quiz is still empty). */
export const entries = () => modules.map((m) => ({ module: m.id }));

export function load({ params }) {
	const module = getModule(params.module);
	if (!module) error(404, 'Module not found');
	return { module, lessons: lessonsOf(module.id), items: placementOf(module.id) };
}
