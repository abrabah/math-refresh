import { mdsvex } from 'mdsvex';
import { anchors } from '@mdsvex/plugin-anchors';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

/*
 * Lessons are Markdown files (.svx) in src/lib/content/<module>/.
 * mdsvex turns them into Svelte components:
 *   - inline math:   $`\frac{a}{b}`$
 *   - display math:  a ```math fenced block
 * Math is rendered with KaTeX at build time.
 */
export const mdsvexOptions = {
	extensions: ['.svx'],
	heading_ids: true,
	plugins: [anchors()],
	math: { renderer: 'katex', options: { trust: false, strict: false } },
	text: { code_blocks: false }, // search index: skip math blocks
	// root links like /learn/calculus/limits get the base path (BASE_PATH) added
	links: { base: { import: 'resolve', from: '$app/paths' } }
};

export default defineConfig({
	plugins: [
		mdsvex(mdsvexOptions),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Set BASE_PATH (e.g. "/math-refresh") when hosting in a sub-folder, such as GitHub Pages.
			paths: { base: process.env.BASE_PATH ?? '' },
			adapter: adapter({ fallback: '404.html' })
		})
	]
});
