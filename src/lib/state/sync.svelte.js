/**
 * Optional progress sync through a file, for learners who use several devices. No server:
 * the learner picks a file in a folder their cloud drive syncs (iCloud Drive, Dropbox,
 * OneDrive, Google Drive), and the app keeps that file and this browser's progress merged.
 *
 * Uses the File System Access API (Chromium browsers: Chrome, Edge, Opera; desktop only).
 * The file handle is kept in IndexedDB (idb-keyval), so the same file is used on the next
 * visit. Browsers ask again for permission to write to it after a restart; that needs a click,
 * so the status becomes "paused" and a banner offers "Resume sync" (see SyncBanner.svelte).
 *
 * When it syncs:
 *   - on page load (once permission is there), and when the tab becomes visible again
 *   - a couple of seconds after each change to the progress (debounced)
 * Each sync reads the file, merges it with the progress here (per item, the most recent
 * wins; see merge.js), takes the result locally if it differs, and writes it back if the file
 * differs. So it doesn't matter which side is "newer": both end up with the union.
 * "Reset everything" and "Import (replace)" overwrite the file instead (see `overwrite`).
 *
 * The file has the same format as "Export progress", so either can be imported anywhere.
 */
import { browser } from '$app/env';
import { get, set, del } from 'idb-keyval';
import { progress, parseProgress } from './progress.svelte.js';
import { mergeProgress } from './merge.js';

const HANDLE_KEY = 'math-refresh:sync-file';
const DEBOUNCE_MS = 2000;
const FILE_TYPES = [
	{ description: 'Math Refresh progress', accept: { 'application/json': ['.json'] } }
];

/** @typedef {'off' | 'paused' | 'syncing' | 'ok' | 'error'} SyncStatus */

class Sync {
	/**
	 * The browser can do it (Chromium on desktop). Null until init() has run in the browser, so the
	 * prerendered page and the first client render agree.
	 * @type {boolean | null}
	 */
	supported = $state(null);
	/** @type {SyncStatus} */
	status = $state('off');
	/** @type {string} name of the sync file */
	fileName = $state('');
	/** @type {string} last error, shown on the Progress page */
	error = $state('');
	/** @type {Date | null} */
	lastSync = $state(null);

	/** @type {any} FileSystemFileHandle (not in every TypeScript lib yet) */
	#handle = null;
	/** @type {ReturnType<typeof setTimeout> | undefined} */
	#timer;
	/** Syncs run one after another, never at the same time. */
	#queue = Promise.resolve();
	/** @type {(() => void) | null} */
	#stop = null;
	/** Set while this module itself saves merged data, so that save doesn't schedule another sync. */
	#applying = false;

	/** Call once in the browser, after progress.load() (done in the root layout). */
	async init() {
		if (!browser) return;
		this.supported = 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
		if (!this.supported) return;
		try {
			const handle = await get(HANDLE_KEY);
			if (!handle) return;
			this.#handle = handle;
			this.fileName = handle.name;
			if ((await handle.queryPermission({ mode: 'readwrite' })) === 'granted') await this.#start();
			else this.status = 'paused';
		} catch (err) {
			this.#fail(err);
		}
	}

	/** "Create a sync file": a new file (or replace one) via the save dialog. Needs a click. */
	async create() {
		const handle = await pick(() =>
			/** @type {any} */ (window).showSaveFilePicker({
				suggestedName: 'math-refresh-progress.json',
				types: FILE_TYPES
			})
		);
		if (handle) await this.#connect(handle);
	}

	/** "Use an existing sync file", e.g. the one another device created. Needs a click. */
	async open() {
		const [handle] =
			(await pick(() => /** @type {any} */ (window).showOpenFilePicker({ types: FILE_TYPES }))) ??
			[];
		if (!handle) return;
		if ((await handle.requestPermission({ mode: 'readwrite' })) !== 'granted') {
			this.error = 'Math Refresh needs permission to save to that file.';
			return;
		}
		await this.#connect(handle);
	}

	/** Asks for permission again after a browser restart. Must be called from a click. */
	async resume() {
		if (!this.#handle) return;
		try {
			if ((await this.#handle.requestPermission({ mode: 'readwrite' })) === 'granted')
				await this.#start();
		} catch (err) {
			this.#fail(err);
		}
	}

	/** Stops syncing and forgets the file (the file itself is left as it is). */
	async disconnect() {
		this.#stop?.();
		this.#stop = null;
		this.#handle = null;
		this.status = 'off';
		this.fileName = this.error = '';
		await del(HANDLE_KEY);
	}

	/** Reads, merges and writes now. */
	syncNow() {
		return this.#enqueue(async () => {
			const file = await this.#handle.getFile();
			const text = await file.text();
			const local = $state.snapshot(progress.data);
			// An empty file is a new sync file: it just receives this browser's progress.
			const merged = text.trim() ? mergeProgress(local, parseProgress(text)) : local;
			if (JSON.stringify(merged) !== JSON.stringify(local)) {
				this.#applying = true;
				try {
					progress.replaceData(merged);
				} finally {
					this.#applying = false;
				}
			}
			const out = JSON.stringify(merged, null, 2);
			if (out !== text) await this.#write(out);
		});
	}

	/** Writes this browser's progress over the file, without merging (after a reset or a replacing import). */
	overwrite() {
		if (this.status !== 'ok' && this.status !== 'syncing') return Promise.resolve();
		return this.#enqueue(() => this.#write(progress.exportJson()));
	}

	// ----- internals -----

	/** @param {any} handle */
	async #connect(handle) {
		this.#stop?.();
		this.#handle = handle;
		this.fileName = handle.name;
		await set(HANDLE_KEY, handle);
		await this.#start();
	}

	async #start() {
		this.error = '';
		this.#stop?.();
		const unsubscribe = progress.onSave(() => {
			if (this.#applying) return;
			clearTimeout(this.#timer);
			this.#timer = setTimeout(() => this.syncNow(), DEBOUNCE_MS);
		});
		// Another device may have synced while this tab was in the background.
		const onVisible = () => document.visibilityState === 'visible' && this.syncNow();
		document.addEventListener('visibilitychange', onVisible);
		this.#stop = () => {
			unsubscribe();
			clearTimeout(this.#timer);
			document.removeEventListener('visibilitychange', onVisible);
		};
		await this.syncNow();
	}

	/** @param {string} text */
	async #write(text) {
		const writable = await this.#handle.createWritable();
		await writable.write(text);
		await writable.close();
	}

	/** @param {() => Promise<void>} job */
	#enqueue(job) {
		const run = async () => {
			if (!this.#handle) return;
			this.status = 'syncing';
			try {
				await job();
				this.status = 'ok';
				this.error = '';
				this.lastSync = new Date();
			} catch (err) {
				this.#fail(err);
			}
		};
		this.#queue = this.#queue.then(run, run);
		return this.#queue;
	}

	/** @param {unknown} err */
	#fail(err) {
		const e = /** @type {Error} */ (err);
		if (e?.name === 'NotAllowedError' || e?.name === 'SecurityError') {
			// Permission expired (e.g. the browser was restarted): a click on "Resume sync" fixes it.
			this.status = 'paused';
			return;
		}
		this.status = 'error';
		this.error =
			e?.name === 'NotFoundError'
				? `The sync file "${this.fileName}" was moved or deleted. Choose it again, or create a new one.`
				: `Sync failed: ${e?.message ?? e}`;
		console.warn('Progress sync failed', err);
	}
}

/**
 * Runs a file picker; returns undefined if the learner cancelled it.
 * @template T @param {() => Promise<T>} show @returns {Promise<T | undefined>}
 */
async function pick(show) {
	try {
		return await show();
	} catch (err) {
		if (/** @type {Error} */ (err)?.name === 'AbortError') return undefined;
		throw err;
	}
}

export const sync = new Sync();
