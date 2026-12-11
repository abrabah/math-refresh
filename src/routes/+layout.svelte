<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import favicon from '#lib/assets/favicon.svg';
	import TopBar from '#lib/components/layout/TopBar.svelte';
	import SyncBanner from '#lib/components/layout/SyncBanner.svelte';
	import { progress } from '#lib/state/progress.svelte.js';
	import { sync } from '#lib/state/sync.svelte.js';

	let { children } = $props();

	// Saved progress lives in the browser, so it is read after the page has loaded.
	// The optional sync file (Progress page) is read once the local progress is loaded.
	onMount(() => {
		progress.load();
		sync.init();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<title>Math Refresh</title>
</svelte:head>

<TopBar />
<SyncBanner />
<main>
	{@render children()}
</main>
<footer>
	Math Refresh. Your progress is saved in this browser only.
</footer>

<style>
	main {
		min-height: calc(100vh - var(--header-height) - 80px);
	}
	footer {
		padding: 2rem 1rem;
		text-align: center;
		font-size: 0.8rem;
		color: var(--text-muted);
	}
</style>
