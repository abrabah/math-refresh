<script>
	import { Bookmark, ChartPie, CircleHelp, Repeat, Sigma } from '@lucide/svelte';
	import SearchBox from './SearchBox.svelte';
	import { href } from '#lib/utils/paths.js';
	import { progress } from '#lib/state/progress.svelte.js';

	const bookmarkCount = $derived(Object.keys(progress.data.bookmarks).length);
	const dueCount = $derived(progress.loaded ? progress.dueKeys().length : 0);
</script>

<header class="topbar">
	<a class="logo" href={href('/')}>
		<span class="mark"><Sigma size={20} strokeWidth={2.5} /></span>
		<span class="name">Math Refresh</span>
	</a>
	<SearchBox />
	<nav>
		<a href={href('/review')} title="Review exercises that are due">
			<Repeat size={18} /><span class="label">Review</span>
			{#if dueCount}<span class="count">{dueCount}</span>{/if}
		</a>
		<a href={href('/bookmarks')} title="Bookmarks">
			<Bookmark size={18} /><span class="label">Bookmarks</span>
			{#if bookmarkCount}<span class="count">{bookmarkCount}</span>{/if}
		</a>
		<a href={href('/progress')} title="Progress"><ChartPie size={18} /><span class="label">Progress</span></a>
		<a href={href('/help')} title="Help"><CircleHelp size={18} /><span class="label">Help</span></a>
	</nav>
</header>

<style>
	.topbar {
		position: sticky;
		top: 0;
		z-index: 40;
		display: flex;
		align-items: center;
		gap: 1.5rem;
		height: var(--header-height);
		padding: 0 1.25rem;
		background: color-mix(in srgb, var(--surface) 88%, transparent);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--border);
	}
	.logo {
		display: flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--text);
		font-weight: 700;
		font-size: 1.05rem;
		text-decoration: none;
		white-space: nowrap;
	}
	.mark {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border-radius: 10px;
		color: white;
		background: linear-gradient(135deg, #3d7dd8, #7b61c9);
	}
	nav {
		margin-left: auto;
		display: flex;
		gap: 0.25rem;
	}
	nav a {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.45rem 0.7rem;
		border-radius: 8px;
		color: var(--text-muted);
		font-size: 0.9rem;
		font-weight: 500;
		text-decoration: none;
	}
	nav a:hover {
		background: var(--bg-muted);
		color: var(--text);
	}
	.count {
		font-size: 0.7rem;
		font-weight: 700;
		padding: 0 0.4rem;
		border-radius: 999px;
		background: var(--accent);
		color: white;
	}
	@media (max-width: 820px) {
		.label,
		.name {
			display: none;
		}
		.topbar {
			gap: 0.75rem;
		}
	}
</style>
