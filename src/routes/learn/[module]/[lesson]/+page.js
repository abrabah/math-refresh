import { error } from '@sveltejs/kit';
import { lessons, getLesson, loadLessonComponent } from '#lib/course/lessons.js';
import { getModule } from '#lib/course/modules.js';

/** Every lesson is prerendered to a static HTML page. */
export const entries = () => lessons.map((l) => ({ module: l.module, lesson: l.slug }));

export async function load({ params }) {
	const lesson = getLesson(`${params.module}/${params.lesson}`);
	const module = getModule(params.module);
	if (!lesson || !module) error(404, 'Lesson not found');
	return { lesson, module, component: await loadLessonComponent(lesson) };
}
