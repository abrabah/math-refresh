#!/usr/bin/env node
/**
 * Opens every page of the built site in a headless browser and reports
 * JavaScript errors (e.g. a demo that crashes in the browser).
 *
 *   npm run build && npm run smoke              # all pages
 *   npm run smoke -- calculus                   # only URLs containing "calculus"
 *   npm run smoke -- --screenshot calculus/the-derivative   # also save screenshots to /tmp
 *
 * Uses Playwright (https://playwright.dev). If the browser is missing, run: npx playwright install chromium
 */
import fs from 'node:fs';
import path from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright';

const root = path.resolve(import.meta.dirname, '..');
const buildDir = path.join(root, 'build');
const args = process.argv.slice(2);
const screenshot = args.includes('--screenshot');
const filters = args.filter((a) => !a.startsWith('--'));

/** All prerendered pages, as URL paths. */
function pages(dir = buildDir, prefix = '') {
	/** @type {string[]} */
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		if (entry.isDirectory() && entry.name !== '_app') out.push(...pages(path.join(dir, entry.name), `${prefix}/${entry.name}`));
		else if (entry.name.endsWith('.html') && entry.name !== '404.html')
			out.push(entry.name === 'index.html' ? prefix || '/' : `${prefix}/${entry.name.replace(/\.html$/, '')}`);
	}
	return out;
}

const urls = pages().filter((u) => filters.length === 0 || filters.some((f) => u.includes(f)));
const server = await preview({ root, configFile: path.join(root, 'vite.config.js'), preview: { port: 4199, strictPort: false }, logLevel: 'error' });
const base = server.resolvedUrls?.local[0]?.replace(/\/$/, '') ?? 'http://localhost:4199';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
/** @type {string[]} */
let errors = [];
page.on('pageerror', (err) => errors.push(err.message));
page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));

let failed = 0;
for (const url of urls) {
	errors = [];
	await page.goto(base + url, { waitUntil: 'networkidle' });
	await page.waitForTimeout(300); // let demos draw
	if (screenshot) {
		const file = `/tmp/smoke${url.replace(/\//g, '_') || '_home'}.png`;
		await page.screenshot({ path: file, fullPage: true });
		console.log(`  screenshot: ${file}`);
	}
	if (errors.length) {
		failed++;
		console.log(`✗ ${url}`);
		for (const e of [...new Set(errors)]) console.log(`    ${e.slice(0, 400)}`);
	} else console.log(`✓ ${url}`);
}

await browser.close();
server.httpServer.close();
console.log(`\n${urls.length - failed}/${urls.length} pages without browser errors.`);
process.exit(failed ? 1 : 0);
