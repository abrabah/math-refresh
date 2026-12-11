<!--
	@component
	Shared frame for the Boolean-algebra demos: a bordered figure with an optional caption.
-->
<script>
	let { caption = '', children } = $props();
</script>

<figure class="demo">
	{@render children?.()}
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>

<style>
	.demo {
		margin: 1.5rem 0;
		padding: 0.9rem 1rem 0.7rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-ui);
		font-size: 0.92rem;
		overflow-x: auto;
	}
	figcaption {
		margin-top: 0.6rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
	.demo :global(svg) {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 0 auto;
		user-select: none;
	}
	.demo :global(.row) {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		margin: 0.4rem 0;
	}
	.demo :global(.chip) {
		padding: 0.25rem 0.7rem;
		border-radius: 999px;
		border: 1.5px solid var(--border-strong);
		background: var(--surface);
		font: 600 0.85rem var(--font-ui);
		cursor: pointer;
		color: var(--text);
	}
	.demo :global(.chip.on) {
		background: var(--accent);
		border-color: var(--accent);
		color: white;
	}
	.demo :global(.mono) {
		font-family: var(--font-mono);
	}
	.demo :global(.muted) {
		color: var(--text-muted);
	}
	.demo :global(table.tt) {
		border-collapse: collapse;
		margin: 0.5rem auto;
		font-family: var(--font-mono);
		font-size: 0.9rem;
	}
	.demo :global(table.tt th),
	.demo :global(table.tt td) {
		padding: 0.2rem 0.65rem;
		text-align: center;
		border-bottom: 1px solid var(--border);
	}
	.demo :global(table.tt th) {
		font-family: var(--font-ui);
		background: var(--bg-muted);
	}
	.demo :global(table.tt td.one) {
		color: #c0392b;
		font-weight: 700;
	}
	.demo :global(table.tt tr.current td) {
		background: #fff3c4;
	}
	.demo :global(.sep) {
		border-left: 2px solid var(--border-strong);
	}
	.demo :global(input.expr) {
		flex: 1;
		min-width: 12rem;
		font: 1rem var(--font-mono);
		padding: 0.4rem 0.7rem;
		border: 1.5px solid var(--border-strong);
		border-radius: 8px;
		background: var(--bg);
	}
	.demo :global(.err) {
		color: var(--danger);
	}
	.demo :global(.ok) {
		color: var(--success);
		font-weight: 600;
	}
	.demo :global(.bad) {
		color: var(--danger);
		font-weight: 600;
	}
</style>
