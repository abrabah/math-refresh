<!--
	@component
	Site-wide search (press "/" or Ctrl/⌘+K to focus).
	Uses MiniSearch (https://lucaong.github.io/minisearch/) over /search.json, which is
	generated at build time from all lessons. The index is loaded on first focus.
-->
<script>
	import MiniSearch from 'minisearch';
	import { goto } from '$app/navigation';
	import { Search } from '@lucide/svelte';
	import { href, lessonHref } from '#lib/utils/paths.js';

	/** @type {MiniSearch | null} */
	let index = $state(null);
	let query = $state('');
	let open = $state(false);
	let active = $state(0);
	/** @type {HTMLInputElement} */
	let inputEl;

	async function ensureIndex() {
		if (index) return;
		const docs = await fetch(href('/search.json')).then((r) => r.json());
		const ms = new MiniSearch({
			fields: ['lessonTitle', 'heading', 'text', 'moduleTitle'],
			storeFields: ['lesson', 'lessonTitle', 'moduleTitle', 'heading', 'anchor', 'text']
		});
		ms.addAll(docs);
		index = ms;
	}

	const results = $derived.by(() => {
		if (!index || query.trim().length < 2) return [];
		return index
			.search(query, {
				prefix: true,
				fuzzy: 0.2,
				boost: { lessonTitle: 4, heading: 2.5, moduleTitle: 1.5 },
				combineWith: 'AND'
			})
			.slice(0, 10);
	});

	/** A short excerpt around the first matching word. @param {any} r */
	function excerpt(r) {
		const text = r.text ?? '';
		const term = r.terms?.[0] ?? '';
		const i = text.toLowerCase().indexOf(term.toLowerCase());
		const start = Math.max(0, i - 50);
		return (start > 0 ? '…' : '') + text.slice(start, start + 140) + '…';
	}

	/** @param {any} r */
	const target = (r) => lessonHref(r.lesson) + (r.anchor ? `#${r.anchor}` : '');

	/** @param {any} r */
	function choose(r) {
		open = false;
		query = '';
		inputEl.blur();
		goto(target(r));
	}

	/** @param {KeyboardEvent} e */
	function onKeydown(e) {
		if (e.key === 'ArrowDown') {
			active = Math.min(active + 1, results.length - 1);
			e.preventDefault();
		} else if (e.key === 'ArrowUp') {
			active = Math.max(active - 1, 0);
			e.preventDefault();
		} else if (e.key === 'Enter' && results[active]) {
			choose(results[active]);
		} else if (e.key === 'Escape') {
			open = false;
			inputEl.blur();
		}
	}

	/** Global shortcut. @param {KeyboardEvent} e */
	function onWindowKeydown(e) {
		const typing = ['INPUT', 'TEXTAREA'].includes(/** @type {HTMLElement} */ (e.target)?.tagName);
		if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
			e.preventDefault();
			inputEl.focus();
		}
	}
</script>

<svelte:window onkeydown={onWindowKeydown} />

<div class="search">
	<Search size={17} class="icon" />
	<input
		bind:this={inputEl}
		bind:value={query}
		type="search"
		placeholder="Search topics…  (press /)"
		aria-label="Search topics"
		onfocus={() => {
			open = true;
			ensureIndex();
		}}
		onblur={() => setTimeout(() => (open = false), 150)}
		oninput={() => (active = 0)}
		onkeydown={onKeydown}
	/>
	{#if open && query.trim().length >= 2}
		<ul class="results" role="listbox">
			{#each results as r, i (r.id)}
				<li role="option" aria-selected={i === active}>
					<a href={target(r)} class:active={i === active} onmousedown={(e) => { e.preventDefault(); choose(r); }}>
						<span class="where">{r.moduleTitle} › {r.lessonTitle}</span>
						<span class="what">{r.heading || r.lessonTitle}</span>
						<span class="excerpt">{excerpt(r)}</span>
					</a>
				</li>
			{:else}
				<li class="empty">{index ? 'No matches. Try another word.' : 'Loading…'}</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.search {
		position: relative;
		flex: 1;
		max-width: 460px;
	}
	.search :global(.icon) {
		position: absolute;
		left: 0.75rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--text-muted);
		pointer-events: none;
	}
	input {
		width: 100%;
		padding: 0.5rem 0.9rem 0.5rem 2.3rem;
		font: 0.92rem var(--font-ui);
		background: var(--bg-muted);
		border: 1.5px solid transparent;
		border-radius: 999px;
	}
	input:focus {
		outline: none;
		background: var(--surface);
		border-color: var(--accent);
	}
	.results {
		position: absolute;
		top: calc(100% + 6px);
		left: 0;
		right: 0;
		z-index: 50;
		margin: 0;
		padding: 0.4rem;
		list-style: none;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-md);
		max-height: 70vh;
		overflow-y: auto;
		min-width: min(520px, 90vw);
	}
	.results a {
		display: flex;
		flex-direction: column;
		padding: 0.5rem 0.7rem;
		border-radius: 8px;
		color: var(--text);
		text-decoration: none;
	}
	.results a.active,
	.results a:hover {
		background: var(--accent-soft);
	}
	.where {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	.what {
		font-weight: 600;
	}
	.excerpt {
		font-size: 0.8rem;
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.empty {
		padding: 0.7rem;
		color: var(--text-muted);
		font-size: 0.9rem;
	}
</style>
