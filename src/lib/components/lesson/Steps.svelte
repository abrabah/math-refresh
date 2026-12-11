<!--
	@component
	Optional step-by-step parts for a hard <Exercise>, collapsed behind "Break it into steps".
	Opening them counts like a hint. Each <Step> has its own answer box and appears once the
	previous one is right or revealed. The exercise's main answer box still decides the result.

	<Steps>
	<Step answer="3x^2 - 12" vars={['x']}>First, what is $`V'(x)`$?</Step>
	<Step answer={2}>Where is it zero, for $`x > 0`$?</Step>
	</Steps>
-->
<script>
	import { ListOrdered } from '@lucide/svelte';
	import { getExerciseContext } from './context.js';

	let { children } = $props();
	const ctx = getExerciseContext();

	function open() {
		ctx.ui.stepsOpen = true;
		ctx.ui.helpUsed++;
	}
</script>

<div class="steps" class:open={ctx.ui.stepsOpen}>
	{#if !ctx.ui.stepsOpen}
		<button class="steps-button" onclick={open} title="Smaller questions that lead to the answer. Counts like a hint.">
			<ListOrdered size={15} /> Break it into steps
		</button>
	{/if}
	<!-- Always rendered, so every <Step> registers (and self-checks in dev); each hides itself until its turn. -->
	<ol>{@render children?.()}</ol>
</div>

<style>
	.steps-button {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0.4rem 0;
		padding: 0.35rem 0.8rem;
		font: 500 0.85rem var(--font-ui);
		color: var(--accent-strong);
		background: var(--accent-soft);
		border: 1px dashed var(--accent);
		border-radius: 999px;
		cursor: pointer;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.open ol {
		margin: 0.5rem 0;
		padding: 0.2rem 0.9rem 0.5rem;
		border-left: 3px solid var(--accent-soft);
	}
</style>
