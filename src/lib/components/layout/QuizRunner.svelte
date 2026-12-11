<!--
	@component
	Runs a short list of exercises one at a time, each shown on its own from its lesson
	(the review-page mechanism, ReviewCard), and reports which ones were got right.
	Used by the readiness check at the top of a lesson and by the placement quiz.

	An exercise counts as right if it was solved without opening the solution
	(a hint or a second try is fine). "I don't know" skips it and counts it as missed.
-->
<script>
	import { tick } from 'svelte';
	import { ArrowRight, SkipForward } from '@lucide/svelte';
	import { Rating } from '#lib/state/review.js';
	import ProgressBar from './ProgressBar.svelte';
	import ReviewCard from './ReviewCard.svelte';

	/**
	 * @typedef {{ key: string, correct: boolean }} QuizResult
	 * @type {{
	 *   keys: string[],
	 *   practice?: (key: string) => boolean,
	 *   onDone: (results: QuizResult[]) => void
	 * }}
	 * keys      exercise keys "<lesson path>#<exercise id>"
	 * practice  whether an exercise's attempt is left unsaved (default: always)
	 * onDone    called once after the last exercise; exercises that no longer exist are left out
	 */
	let { keys, practice = () => true, onDone } = $props();

	let index = $state(0);
	/** @type {boolean | null} result of the current exercise, null until graded */
	let outcome = $state(null);
	/** @type {QuizResult[]} */
	const results = [];
	/** @type {HTMLElement | undefined} */
	let statusEl = $state();

	const current = $derived(keys[index]);
	const [path, id] = $derived(current ? current.split('#') : ['', '']);

	/** @param {boolean | null} correct null: the exercise is missing, leave it out */
	async function next(correct) {
		if (correct !== null) results.push({ key: current, correct });
		outcome = null;
		if (index + 1 >= keys.length) {
			onDone(results);
			return;
		}
		index++;
		await tick();
		statusEl?.focus();
	}
</script>

<div class="quiz">
	<div class="status" tabindex="-1" bind:this={statusEl}>
		<span>Question {index + 1} of {keys.length}</span>
		<ProgressBar value={index / keys.length} />
	</div>

	{#key current}
		<ReviewCard
			{path}
			{id}
			practice={practice(current)}
			onReviewed={(rating) => (outcome = rating !== Rating.Again)}
			onMissing={() => next(null)}
		/>
	{/key}

	<div class="controls">
		{#if outcome === null}
			<button class="btn ghost" onclick={() => next(false)}>
				<SkipForward size={16} /> I don't know
			</button>
		{:else}
			<button class="btn primary" onclick={() => next(outcome)}>
				{index + 1 < keys.length ? 'Next' : 'See result'}
				<ArrowRight size={16} />
			</button>
		{/if}
	</div>
</div>

<style>
	.status {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 1rem;
		margin-bottom: 0.8rem;
		font: 600 0.85rem var(--font-ui);
	}
	.status:focus {
		outline: none;
	}
	.controls {
		display: flex;
		justify-content: flex-end;
	}
</style>
