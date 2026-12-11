/**
 * Builds the search index at build time: one entry per lesson section (## heading).
 * The browser downloads this JSON the first time the search box is used.
 */
import { json } from '@sveltejs/kit';
import { lessons } from '#lib/course/lessons.js';
import { getModule } from '#lib/course/modules.js';

export const prerender = true;

/** Plain text of each lesson, split into sections by heading (provided by mdsvex). */
const texts = /** @type {Record<string, import('mdsvex').DocumentText>} */ (
	import.meta.glob('/src/lib/content/*/*.svx', { query: '?text', eager: true, import: 'default' })
);

export function GET() {
	const docs = [];
	for (const lesson of lessons) {
		const moduleTitle = getModule(lesson.module)?.title ?? lesson.module;
		const base = { lesson: lesson.path, lessonTitle: lesson.title, moduleTitle };
		docs.push({
			...base,
			id: lesson.path,
			heading: '',
			text: `${lesson.description} ${lesson.keywords.join(' ')}`
		});
		for (const section of texts[lesson.file]?.sections ?? []) {
			if (section.depth < 2 || !section.id) continue;
			docs.push({
				...base,
				id: `${lesson.path}#${section.id}`,
				anchor: section.id,
				heading: section.heading,
				// math is left out of `text`, LaTeX commands are noise for search
				text: section.text.replace(/\\[a-zA-Z]+|[{}_^$`]/g, ' ').replace(/\s+/g, ' ').slice(0, 2000)
			});
		}
	}
	return json(docs);
}
