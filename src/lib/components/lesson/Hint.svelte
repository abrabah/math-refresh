<!--
	@component
	A hint inside an <Exercise>. Hints are revealed one at a time, in order.

	<Hint>Try factoring the numerator first.</Hint>
-->
<script>
	import { Lightbulb } from '@lucide/svelte';
	import { slide } from 'svelte/transition';
	import { getExerciseContext } from './context.js';

	let { children } = $props();
	const ctx = getExerciseContext();
	const number = ctx.registerHint();

	const open = $derived(ctx.ui.hintsShown >= number);
	// Only the next unopened hint shows its button.
	const available = $derived(ctx.ui.hintsShown >= number - 1);
</script>

{#if open}
	<div class="hint" transition:slide={{ duration: 200 }}>
		<span class="tag"><Lightbulb size={15} /> Hint {number}</span>
		<div class="content">{@render children?.()}</div>
	</div>
{:else if available}
	<button class="hint-button" onclick={() => (ctx.ui.hintsShown = number)}>
		<Lightbulb size={15} /> Show hint {number > 1 ? number : ''}
	</button>
{/if}

<style>
	.hint-button {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0.4rem 0;
		padding: 0.35rem 0.8rem;
		font: 500 0.85rem var(--font-ui);
		color: #8a6100;
		background: var(--warn-soft);
		border: 1px dashed #e0b44c;
		border-radius: 999px;
		cursor: pointer;
	}
	.hint-button:hover {
		background: #fdecc0;
	}
	.hint {
		margin: 0.4rem 0;
		padding: 0.5rem 0.9rem;
		background: var(--warn-soft);
		border-radius: 8px;
		border: 1px solid #f3dc9b;
	}
	.tag {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		font: 600 0.8rem var(--font-ui);
		color: #8a6100;
	}
	.content :global(p:first-child) {
		margin-top: 0.2rem;
	}
	.content :global(p:last-child) {
		margin-bottom: 0;
	}
</style>
