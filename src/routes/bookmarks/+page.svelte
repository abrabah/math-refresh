<script>
	import { Bookmark, X } from '@lucide/svelte';
	import { getLesson } from '#lib/course/lessons.js';
	import { getModule } from '#lib/course/modules.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { lessonHref } from '#lib/utils/paths.js';

	const items = $derived(
		Object.entries(progress.data.bookmarks)
			.sort((a, b) => b[1].at - a[1].at)
			.map(([path, b]) => ({ path, at: b.at, lesson: getLesson(path) }))
			.filter((x) => x.lesson)
	);
</script>

<svelte:head><title>Bookmarks · Math Refresh</title></svelte:head>

<div class="page">
	<h1><Bookmark size={28} /> Bookmarks</h1>
	{#if items.length === 0}
		<p class="muted">No bookmarks yet. Use the <strong>Bookmark</strong> button at the top of any lesson to save it here.</p>
	{:else}
		<ul>
			{#each items as { path, at, lesson } (path)}
				{@const module = getModule(lesson?.module ?? '')}
				<li style="--accent: {module?.color}">
					<a href={lessonHref(path)}>
						<span class="module">{module?.title}</span>
						<span class="title">{lesson?.title}</span>
						<span class="desc">{lesson?.description}</span>
					</a>
					<span class="date">{new Date(at).toLocaleDateString()}</span>
					<button class="btn ghost small" title="Remove bookmark" aria-label="Remove bookmark: {lesson?.title}" onclick={() => progress.toggleBookmark(path)}><X size={16} /></button>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.page {
		max-width: 800px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	h1 {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	ul {
		list-style: none;
		padding: 0;
	}
	li {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 0.7rem;
		padding: 0.9rem 1.1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-left: 4px solid var(--accent);
		border-radius: var(--radius);
	}
	a {
		flex: 1;
		display: flex;
		flex-direction: column;
		color: var(--text);
		text-decoration: none;
	}
	.module {
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--accent);
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}
	.title {
		font-weight: 600;
	}
	.desc,
	.date {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
</style>
