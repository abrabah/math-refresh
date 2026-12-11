<!--
	@component
	The worked solution of an <Exercise>. Hidden until the learner clicks "Show solution".
	It always appears below the answer box, wherever it is written.
-->
<script>
	import { slide } from 'svelte/transition';
	import { getExerciseContext } from './context.js';

	let { children } = $props();
	const ctx = getExerciseContext();
	ctx.registerSolution();
</script>

{#if ctx.ui.solutionShown}
	<div class="solution" transition:slide={{ duration: 200 }}>
		<div class="tag">Solution</div>
		{@render children?.()}
	</div>
{/if}

<style>
	.solution {
		margin-top: 0.9rem;
		padding: 0.6rem 1rem;
		border-radius: 8px;
		background: var(--bg-muted);
		border: 1px solid var(--border);
	}
	.tag {
		font: 700 0.75rem var(--font-ui);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}
</style>
