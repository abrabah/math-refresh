<script>
	import { Download, Upload, RotateCcw, FilePlus, FolderOpen, RefreshCw, Unlink } from '@lucide/svelte';
	import { modules } from '#lib/course/modules.js';
	import { lessons, lessonsOf } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { sync } from '#lib/state/sync.svelte.js';
	import { moduleHref } from '#lib/utils/paths.js';
	import ProgressBar from '#lib/components/layout/ProgressBar.svelte';

	const doneCount = $derived(lessons.filter((l) => progress.isLessonDone(l.path)).length);
	let message = $state('');

	function exportProgress() {
		const blob = new Blob([progress.exportJson()], { type: 'application/json' });
		const a = document.createElement('a');
		a.href = URL.createObjectURL(blob);
		a.download = `math-refresh-progress-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		// revoking at once can cancel the download in some browsers
		setTimeout(() => URL.revokeObjectURL(a.href), 1000);
	}

	/**
	 * @param {Event} e
	 * @param {boolean} merge combine with the progress here (most recent wins per item) instead of replacing it
	 */
	async function importProgress(e, merge) {
		const fileInput = /** @type {HTMLInputElement} */ (e.target);
		const file = fileInput.files?.[0];
		if (!file) return;
		if (!merge && !confirm('Replace the progress in this browser with the progress in this file?')) {
			fileInput.value = '';
			return;
		}
		try {
			progress.importJson(await file.text(), { merge });
			// A replacing import must also replace the sync file, or the next sync would merge the old progress back.
			if (!merge) await sync.overwrite();
			message = merge ? 'Progress merged.' : 'Progress restored.';
		} catch (err) {
			message = `Could not import: ${/** @type {Error} */ (err).message}`;
		}
		fileInput.value = ''; // so the same file can be chosen again
	}

	/** Runs a sync action from a button and reports errors. @param {() => Promise<void>} action */
	async function syncAction(action) {
		try {
			await action();
		} catch (err) {
			sync.error = `Could not set up the sync file: ${/** @type {Error} */ (err).message}`;
		}
	}

	function reset() {
		if (confirm('Delete all progress, your review deck and bookmarks? This cannot be undone.')) {
			progress.reset();
			sync.overwrite();
			message = 'Progress reset.';
		}
	}
</script>

<svelte:head><title>Progress · Math Refresh</title></svelte:head>

<div class="page">
	<h1>Your progress</h1>
	<div class="totals">
		<div><strong>{doneCount}</strong><span>of {lessons.length} lessons completed</span></div>
		<div><strong>{progress.solvedCount()}</strong><span>exercises solved</span></div>
		<div><strong>{Object.keys(progress.data.reviews).length}</strong><span>in your review deck ({progress.loaded ? progress.dueKeys().length : 0} due)</span></div>
		<div><strong>{Object.keys(progress.data.bookmarks).length}</strong><span>bookmarks</span></div>
	</div>

	<ul class="modules">
		{#each modules as m (m.id)}
			{@const list = lessonsOf(m.id)}
			{@const fraction = progress.fractionDone(list.map((l) => l.path))}
			<li style="--accent: {m.color}">
				<a href={moduleHref(m.id)}><m.icon size={18} /> {m.title}</a>
				<ProgressBar value={fraction} />
				<span class="pct">{Math.round(fraction * 100)}%</span>
				<span class="ex">{progress.solvedCount(m.id + '/')} solved</span>
			</li>
		{/each}
	</ul>

	<section class="backup">
		<h2>Backup</h2>
		<p class="muted">
			Progress, your review schedule and bookmarks are stored in this browser only, and clearing the browser's
			site data deletes them. Export them to a file to keep a backup or to move to another computer or browser.
			<strong>Import and merge</strong> combines a file with what is here (for each lesson, exercise and review,
			the most recent wins); <strong>Import and replace</strong> throws away what is here.
		</p>
		<div class="buttons">
			<button class="btn" onclick={exportProgress}><Download size={16} /> Export progress</button>
			<label class="btn">
				<Upload size={16} /> Import and merge
				<input type="file" accept=".json,application/json" class="visually-hidden" onchange={(e) => importProgress(e, true)} />
			</label>
			<label class="btn">
				<Upload size={16} /> Import and replace
				<input type="file" accept=".json,application/json" class="visually-hidden" onchange={(e) => importProgress(e, false)} />
			</label>
			<button class="btn ghost" onclick={reset}><RotateCcw size={16} /> Reset everything</button>
		</div>
		<p class="message" role="status">{message}</p>
	</section>

	<section class="backup" id="sync">
		<h2>Sync between devices</h2>
		{#if sync.supported === false}
			<p class="muted">
				This browser can't keep a sync file up to date (it needs the File System Access API, which Chrome, Edge
				and other Chromium browsers have on computers; Safari and Firefox don't). To move progress between
				devices, export it on one and use <strong>Import and merge</strong> on the other.
			</p>
		{:else if sync.supported}
			<p class="muted">
				Keep your progress in a file in a folder your cloud drive syncs (iCloud Drive, Dropbox, OneDrive, Google
				Drive). This browser saves to it a few seconds after each change and reads it when you open the site, so
				devices that use the same file stay in step. Nothing is sent to a server. On your first device, create
				the file; on the others, choose the existing file. After a browser restart you may be asked to allow
				access again.
			</p>
			{#if sync.status === 'off'}
				<div class="buttons">
					<button class="btn" onclick={() => syncAction(() => sync.create())}><FilePlus size={16} /> Create a sync file…</button>
					<button class="btn" onclick={() => syncAction(() => sync.open())}><FolderOpen size={16} /> Use an existing sync file…</button>
				</div>
			{:else}
				<p class="sync-status">
					Syncing with <strong>{sync.fileName}</strong>:
					{#if sync.status === 'paused'}paused until you allow access again.
					{:else if sync.status === 'syncing'}saving…
					{:else if sync.status === 'error'}not working.
					{:else}up to date{#if sync.lastSync}&nbsp;({sync.lastSync.toLocaleTimeString()}){/if}.{/if}
				</p>
				<div class="buttons">
					{#if sync.status === 'paused'}
						<button class="btn primary" onclick={() => syncAction(() => sync.resume())}><RefreshCw size={16} /> Resume sync</button>
					{:else}
						<button class="btn" onclick={() => syncAction(() => sync.syncNow())}><RefreshCw size={16} /> Sync now</button>
					{/if}
					<button class="btn" onclick={() => syncAction(() => sync.open())}><FolderOpen size={16} /> Choose another file…</button>
					<button class="btn ghost" onclick={() => sync.disconnect()}><Unlink size={16} /> Stop syncing</button>
				</div>
			{/if}
		{/if}
		{#if sync.error}<p class="message error" role="alert">{sync.error}</p>{/if}
	</section>
</div>

<style>
	.page {
		max-width: 820px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	.totals {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
		gap: 1rem;
	}
	.totals div {
		padding: 1.2rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.totals strong {
		display: block;
		font-size: 2rem;
		color: var(--accent);
	}
	.totals span {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	.modules {
		list-style: none;
		padding: 0;
		margin: 2rem 0;
	}
	.modules li {
		display: grid;
		grid-template-columns: 260px 1fr 3rem 6rem;
		align-items: center;
		gap: 1rem;
		padding: 0.6rem 0;
		border-bottom: 1px solid var(--border);
	}
	.modules a {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--text);
		font-weight: 600;
	}
	.modules a :global(svg) {
		color: var(--accent);
	}
	.pct {
		font-weight: 600;
		font-size: 0.85rem;
		text-align: right;
	}
	.ex {
		font-size: 0.8rem;
		color: var(--text-muted);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
	}
	/* the hidden file input still takes keyboard focus: show it on its label */
	label.btn:focus-within {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.message:empty {
		display: none;
	}
	.message {
		margin-top: 1rem;
		font-weight: 500;
	}
	.message.error {
		color: var(--danger);
	}
	.backup + .backup {
		margin-top: 2.5rem;
	}
	@media (max-width: 640px) {
		.modules li {
			grid-template-columns: 1fr 3rem;
		}
		.modules li :global(.bar),
		.ex {
			display: none;
		}
	}
</style>
