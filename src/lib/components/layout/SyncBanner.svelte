<!--
	@component
	A one-line banner when progress sync is paused because the browser needs permission again
	(browsers forget file permissions after a restart, and asking again needs a click).
-->
<script>
	import { RefreshCw } from '@lucide/svelte';
	import { sync } from '#lib/state/sync.svelte.js';
	import { href } from '#lib/utils/paths.js';
</script>

{#if sync.status === 'paused'}
	<div class="banner" role="status">
		<span>
			Progress sync with <strong>{sync.fileName}</strong> is paused until you allow it again.
		</span>
		<button class="btn small primary" onclick={() => sync.resume()}>
			<RefreshCw size={14} /> Resume sync
		</button>
		<a href={href('/progress#sync')}>Settings</a>
	</div>
{/if}

<style>
	.banner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem 1rem;
		padding: 0.5rem 1rem;
		background: var(--accent-soft);
		font: 0.88rem var(--font-ui);
	}
</style>
