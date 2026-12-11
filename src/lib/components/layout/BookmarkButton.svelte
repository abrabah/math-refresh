<script>
	import { Bookmark, BookmarkCheck } from '@lucide/svelte';
	import { progress } from '#lib/state/progress.svelte.js';

	/** @type {{ path: string }} */
	let { path } = $props();
	const marked = $derived(progress.isBookmarked(path));
</script>

<button class="btn small" class:marked onclick={() => progress.toggleBookmark(path)} aria-pressed={marked}>
	{#if marked}<BookmarkCheck size={16} /> Bookmarked{:else}<Bookmark size={16} /> Bookmark{/if}
</button>

<style>
	.marked {
		color: var(--accent-strong);
		border-color: var(--accent);
		background: var(--accent-soft);
	}
</style>
