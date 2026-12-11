#!/usr/bin/env node
/**
 * Screenshots the figures of one or more lessons, so you can look at a diagram while drawing it.
 * Runs its own dev server (no build needed), so several can run at once.
 *
 *   npm run figures -- foundations/polynomials-and-rational-functions
 *   npm run figures -- calculus/optimization --all     # also the interactive plots
 *
 * Opens every hint and solution first, so figures inside them are captured too.
 * Saves /tmp/figures/<module>-<slug>-<n>.png (one per <Figure>, in page order) and prints the paths.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const all = args.includes('--all');
const lessons = args.filter((a) => !a.startsWith('--')).map((a) => a.replace(/^\/?(learn\/)?/, ''));
if (!lessons.length) {
	console.error('Usage: npm run figures -- <module>/<slug> [...] [--all]');
	process.exit(1);
}
const outDir = '/tmp/figures';
fs.mkdirSync(outDir, { recursive: true });

const server = await createServer({
	root,
	configFile: path.join(root, 'vite.config.js'),
	cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'vite-figures-')),
	server: { port: 0, strictPort: false, hmr: false },
	// bundle the browser-only libraries up front, so the first page load doesn't trigger a re-bundle
	optimizeDeps: { include: ['jsxgraph', 'plotly.js-dist-min', 'mathjs', 'katex', 'ts-fsrs'] },
	logLevel: 'error'
});
await server.listen();
const base = server.resolvedUrls?.local[0]?.replace(/\/$/, '');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

for (const lesson of lessons) {
	await page.goto(`${base}/learn/${lesson}`, { waitUntil: 'networkidle', timeout: 120000 });
	// On a fresh cache Vite may re-bundle dependencies during the first load; load again once.
	if (errors.some((e) => /Outdated Optimize Dep|dynamically imported module/.test(e))) {
		errors.length = 0;
		await page.reload({ waitUntil: 'networkidle', timeout: 120000 });
	}
	await page.waitForTimeout(800);
	// open hints (one at a time: each reveals the next button) and solutions
	for (let i = 0; i < 200; i++) {
		const button = page.locator('button.hint-button, .exercise button:has-text("Show solution")').first();
		if (!(await button.count())) break;
		await button.click();
	}
	await page.waitForTimeout(400);
	const figures = page.locator(all ? 'figure.diagram, figure.plot' : 'figure.diagram');
	const n = await figures.count();
	for (let i = 0; i < n; i++) {
		const file = path.join(outDir, `${lesson.replace('/', '-')}-${i + 1}.png`);
		await figures.nth(i).scrollIntoViewIfNeeded();
		await figures.nth(i).screenshot({ path: file });
		console.log(file);
	}
	if (!n) console.log(`${lesson}: no figures found`);
}
if (errors.length) console.log('Browser errors:\n  ' + [...new Set(errors)].join('\n  '));
await browser.close();
await server.close();
