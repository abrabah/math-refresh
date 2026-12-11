#!/usr/bin/env node
/**
 * Checks lesson files for common mistakes, without a full site build.
 *
 *   npm run check:lessons                     # all lessons
 *   npm run check:lessons -- calculus         # one module (folder name)
 *   npm run check:lessons -- path/to/file.svx # specific files
 *
 * For each lesson it
 *   1. lints the source (frontmatter, math syntax, exercise ids, stray braces), and
 *   2. compiles and server-renders it through Vite, which catches Svelte syntax errors,
 *      LaTeX errors, broken imports, runtime errors, and exercises whose own answer
 *      does not pass the answer checker (reported by Exercise.svelte in dev mode), and
 *   3. checks the links between lessons: `prerequisites` and `warmup` in the frontmatter and the
 *      module's placement.js must name real lessons and exercises, earlier in the course.
 * Exit code 1 if any error was found.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createServer } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const contentDir = path.join(root, 'src/lib/content');

// ---------- which files ----------
const args = process.argv.slice(2);
let files = [];
if (args.length === 0) args.push(...fs.readdirSync(contentDir));
for (const arg of args) {
	const asDir = path.join(contentDir, arg);
	if (arg.endsWith('.svx')) files.push(path.resolve(arg));
	else if (fs.existsSync(asDir) && fs.statSync(asDir).isDirectory())
		files.push(...fs.readdirSync(asDir).filter((f) => f.endsWith('.svx')).map((f) => path.join(asDir, f)));
	else console.warn(`Skipping unknown argument: ${arg}`);
}
files.sort();

/** @type {Map<string, { errors: string[], warnings: string[] }>} */
const report = new Map();
const add = (/** @type {string} */ file, /** @type {'errors'|'warnings'} */ kind, /** @type {string} */ msg) => {
	if (!report.has(file)) report.set(file, { errors: [], warnings: [] });
	report.get(file)?.[kind].push(msg);
};

// ---------- 1. lint ----------
const moduleIds = [...fs.readFileSync(path.join(root, 'src/lib/course/modules.js'), 'utf8').matchAll(/id: '([^']+)'/g)].map((m) => m[1]);

/** Line number of a character offset. */
const lineOf = (/** @type {string} */ src, /** @type {number} */ i) => src.slice(0, i).split('\n').length;

/**
 * Removes everything where braces/dollars are legitimate (frontmatter, script/style,
 * fences, inline code, math, tag attributes), replacing it with spaces so offsets keep.
 * @param {string} src
 */
function proseOnly(src) {
	const blank = (/** @type {string} */ s) => s.replace(/[^\n]/g, ' ');
	let s = src
		.replace(/^---\n[\s\S]*?\n---\n/, blank)
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, blank)
		.replace(/```[\s\S]*?```/g, blank)
		.replace(/\$`[^`]*`\$/g, blank)
		.replace(/`[^`\n]*`/g, blank);
	// tags: skip to the closing ">" while respecting {...} and quotes in attributes
	let out = '';
	for (let i = 0; i < s.length; i++) {
		if (s[i] === '<' && /[A-Za-z/!]/.test(s[i + 1] ?? '')) {
			let depth = 0;
			let quote = '';
			let j = i;
			for (; j < s.length; j++) {
				const c = s[j];
				if (quote) {
					if (c === quote) quote = '';
				} else if (c === '"' || c === "'") quote = depth === 0 ? c : '';
				else if (c === '{') depth++;
				else if (c === '}') depth--;
				else if (c === '>' && depth === 0) break;
			}
			out += blank(s.slice(i, j + 1));
			i = j;
		} else out += s[i];
	}
	return out;
}

for (const file of files) {
	const rel = path.relative(root, file);
	const src = fs.readFileSync(file, 'utf8');
	const name = path.basename(file);
	const moduleId = path.basename(path.dirname(file));

	if (!/^\d+-[a-z0-9-]+\.svx$/.test(name)) add(rel, 'errors', 'File name must look like 01-some-slug.svx (lowercase, dashes).');
	if (!moduleIds.includes(moduleId)) add(rel, 'errors', `Folder "${moduleId}" is not a module id in src/lib/course/modules.js.`);

	const fm = src.match(/^---\n([\s\S]*?)\n---\n/);
	if (!fm) add(rel, 'errors', 'Missing frontmatter (--- title/description --- at the top).');
	else {
		if (!/^title:/m.test(fm[1])) add(rel, 'errors', 'Frontmatter has no title.');
		if (!/^description:/m.test(fm[1])) add(rel, 'errors', 'Frontmatter has no description.');
	}

	const prose = proseOnly(src);
	// plain $...$ math (must be $`...`$)
	for (const m of prose.matchAll(/\$[^$\n]{1,80}?\$/g)) {
		if (/[\\^_=]|[a-z]\s*[+\-*/]/.test(m[0]) && !/^\$\d/.test(m[0]))
			add(rel, 'errors', `Line ${lineOf(src, m.index)}: looks like math written as ${m[0].slice(0, 40)} — use $\`...\`$ instead.`);
	}
	// braces in prose are Svelte expressions
	for (const m of prose.matchAll(/\{(?![#/:@])/g)) {
		add(rel, 'warnings', `Line ${lineOf(src, m.index)}: "{" in text is a Svelte expression. Put math in $\`...\`$, or write &#123; for a literal brace.`);
	}
	// braces inside a quoted attribute of a component are Svelte expressions too
	for (const m of src.matchAll(/<[A-Z][^>]*?\s[\w:-]+="[^"]*\{[^"]*"/g)) {
		add(rel, 'errors', `Line ${lineOf(src, m.index)}: "{" inside a quoted attribute is a Svelte expression. Use attr={'...'} for LaTeX in props.`);
	}
	// exercises
	const ids = [...src.matchAll(/<Exercise\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]);
	const exerciseTags = (src.match(/<Exercise\b/g) ?? []).length;
	if (ids.length !== exerciseTags) add(rel, 'errors', `Every <Exercise> needs a literal id="..." (${exerciseTags - ids.length} missing).`);
	const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
	if (dupes.length) add(rel, 'errors', `Duplicate exercise ids: ${[...new Set(dupes)].join(', ')}`);
	for (const block of src.matchAll(/<Exercise\b([^>]*?)>([\s\S]*?)<\/Exercise>/g)) {
		const body = block[2];
		if (/<Choice\b/.test(body) && !/<Choice\s+correct\b/.test(body))
			add(rel, 'errors', `Line ${lineOf(src, block.index)}: multiple-choice exercise has no <Choice correct>.`);
		if (!/<Solution\b/.test(body)) add(rel, 'warnings', `Line ${lineOf(src, block.index)}: exercise has no <Solution>.`);
		if (!/<Hint\b/.test(body)) add(rel, 'warnings', `Line ${lineOf(src, block.index)}: exercise has no <Hint>.`);
	}
	if (exerciseTags === 0) add(rel, 'warnings', 'Lesson has no exercises.');
}

// ---------- 2. compile & server-render ----------
const server = await createServer({
	root,
	configFile: path.join(root, 'vite.config.js'),
	cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'vite-check-')), // safe to run several at once
	server: { middlewareMode: true, hmr: false, ws: false, watch: null },
	appType: 'custom',
	logLevel: 'error'
});

try {
	const { render } = await server.ssrLoadModule('svelte/server');
	for (const file of files) {
		const rel = path.relative(root, file);
		const captured = [];
		const origError = console.error;
		const origWarn = console.warn;
		console.error = (...a) => captured.push(['errors', a.join(' ')]);
		console.warn = (...a) => captured.push(['warnings', a.join(' ')]);
		try {
			const mod = await server.ssrLoadModule('/' + path.relative(root, file));
			await render(mod.default, { props: {} }); // render is lazy: awaiting it runs the components
		} catch (err) {
			const e = /** @type {any} */ (err);
			captured.push(['errors', `Compile/render error: ${e.message}${e.frame ? '\n' + e.frame : ''}`]);
		} finally {
			console.error = origError;
			console.warn = origWarn;
		}
		for (const [kind, msg] of captured) add(rel, /** @type {any} */ (kind), msg);
	}

	// ---------- 3. prerequisites, warm-ups, placement ----------
	// The lesson list comes from the app's own registry, so frontmatter is read exactly as the site reads it.
	const { lessons } = await server.ssrLoadModule('/src/lib/course/lessons.js');
	const { placementOf } = await server.ssrLoadModule('/src/lib/course/placement.js');
	/** @type {Map<string, number>} lesson path -> position in the course */
	const position = new Map(lessons.map((/** @type {any} */ l, /** @type {number} */ i) => [l.path, i]));
	/** @type {Map<string, Set<string>>} lesson path -> exercise ids (from the source, as in step 1) */
	const exerciseIds = new Map(
		lessons.map((/** @type {any} */ l) => [
			l.path,
			new Set([...fs.readFileSync(path.join(root, l.file), 'utf8').matchAll(/<Exercise\b[^>]*?\bid="([^"]+)"/g)].map((m) => m[1]))
		])
	);
	/**
	 * Problem with an exercise key "<lesson path>#<id>", or ''.
	 * @param {unknown} key
	 */
	const badKey = (key) => {
		if (typeof key !== 'string' || !key.includes('#')) return `"${key}" is not an exercise key like "calculus/chain-rule#chain-1"`;
		const [lessonPath, id] = key.split('#');
		if (!position.has(lessonPath)) return `"${key}": no lesson "${lessonPath}"`;
		if (!exerciseIds.get(lessonPath)?.has(id)) return `"${key}": lesson "${lessonPath}" has no exercise id="${id}"`;
		return '';
	};
	const checked = new Set(files.map((f) => path.relative(root, f)));
	for (const lesson of lessons) {
		const rel = lesson.file.replace(/^\//, '');
		if (!checked.has(rel)) continue;
		const here = position.get(lesson.path) ?? 0;
		for (const [field, list] of [['prerequisites', lesson.prerequisites], ['warmup', lesson.warmup]]) {
			if (!Array.isArray(list)) add(rel, 'errors', `Frontmatter ${field} must be a list, e.g. ${field}: [a, b].`);
		}
		for (const p of Array.isArray(lesson.prerequisites) ? lesson.prerequisites : []) {
			if (!position.has(p)) add(rel, 'errors', `prerequisites: no lesson "${p}" (write <module>/<slug>, e.g. calculus/chain-rule).`);
			else if (p === lesson.path) add(rel, 'errors', 'prerequisites: a lesson cannot be its own prerequisite.');
			else if (/** @type {number} */ (position.get(p)) > here) add(rel, 'warnings', `prerequisites: "${p}" comes later in the course than this lesson.`);
		}
		const warmup = Array.isArray(lesson.warmup) ? lesson.warmup : [];
		for (const key of warmup) {
			const problem = badKey(key);
			if (problem) add(rel, 'errors', `warmup: ${problem}.`);
			else if (key.split('#')[0] === lesson.path) add(rel, 'errors', `warmup: "${key}" is in this lesson; warm-ups come from earlier lessons.`);
			else if (/** @type {number} */ (position.get(key.split('#')[0])) > here) add(rel, 'warnings', `warmup: "${key}" is from a later lesson.`);
		}
		if (warmup.length > 3) add(rel, 'warnings', `warmup: ${warmup.length} questions; keep it to 2–3.`);
	}
	for (const moduleId of new Set(files.map((f) => path.basename(path.dirname(f))))) {
		const rel = `src/lib/content/${moduleId}/placement.js`;
		const items = placementOf(moduleId);
		if (!Array.isArray(items)) {
			add(rel, 'errors', 'The default export must be a list of { key, lesson }.');
			continue;
		}
		let last = -1;
		for (const item of items) {
			const problem = badKey(item?.key);
			if (problem) add(rel, 'errors', problem);
			if (!position.has(item?.lesson)) add(rel, 'errors', `"${item?.key}": lesson "${item?.lesson}" does not exist.`);
			else if (!item.lesson.startsWith(moduleId + '/')) add(rel, 'warnings', `"${item.key}": lesson "${item.lesson}" is in another module.`);
			else {
				const at = /** @type {number} */ (position.get(item.lesson));
				if (at < last) add(rel, 'warnings', `"${item.key}" is out of course order; list the questions in lesson order.`);
				last = Math.max(last, at);
			}
		}
	}
} finally {
	await server.close();
}

// ---------- report ----------
let errorCount = 0;
let warningCount = 0;
for (const rel of report.keys()) {
	const r = report.get(rel);
	if (!r) continue;
	errorCount += r.errors.length;
	warningCount += r.warnings.length;
	console.log(`\n${rel}`);
	for (const e of r.errors) console.log(`  ✗ ${e}`);
	for (const w of r.warnings) console.log(`  ⚠ ${w}`);
}
console.log(`\nChecked ${files.length} lesson(s): ${errorCount} error(s), ${warningCount} warning(s).`);
process.exit(errorCount ? 1 : 0);
