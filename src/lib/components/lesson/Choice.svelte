<!--
	@component
	One option of a multiple-choice <Exercise>. Mark the right one(s) with `correct`.

	<Choice why="That is the derivative of x², not x³.">$`2x`$</Choice>
	<Choice correct>$`3x^2`$</Choice>

	Props:
	- correct  this option is right
	- why      optional explanation shown after this option is picked (wrong options: what the
	           mistake is; the correct one: why it's right). Plain text with $LaTeX$ math; write it
	           as a JavaScript string when it has braces: why={'... $\\frac{1}{2}$ ...'}
	Options can show param values with <P> and <M> in a parameterised exercise.
-->
<script>
	import { untrack } from 'svelte';
	import { getExerciseContext } from './context.js';

	/** @type {{ correct?: boolean, why?: string, children?: import('svelte').Snippet }} */
	let { correct = false, why = undefined, children } = $props();
	const ctx = getExerciseContext();
	const index = ctx.registerChoice(untrack(() => why));
	if (untrack(() => correct)) ctx.markCorrectChoice(index);

	const letter = String.fromCharCode(65 + index);
	const selected = $derived(ctx.ui.selectedChoice === index);
</script>

<button class="choice" class:selected aria-pressed={selected} onclick={() => (ctx.ui.selectedChoice = index)}>
	<span class="letter">{letter}</span>
	<span class="content">{@render children?.()}</span>
</button>

<style>
	.choice {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		width: 100%;
		margin: 0.25rem 0;
		padding: 0.5rem 0.8rem;
		text-align: left;
		font: inherit;
		color: inherit;
		background: var(--bg);
		border: 1.5px solid var(--border);
		border-radius: 10px;
		cursor: pointer;
		transition: border-color 0.15s, background 0.15s;
	}
	.choice:hover {
		border-color: var(--accent);
	}
	.choice.selected {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.letter {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.8rem;
		height: 1.8rem;
		border-radius: 50%;
		font: 700 0.85rem var(--font-ui);
		background: var(--surface);
		border: 1.5px solid var(--border-strong);
	}
	.selected .letter {
		background: var(--accent);
		border-color: var(--accent);
		color: white;
	}
	.content :global(p) {
		margin: 0;
	}
</style>
