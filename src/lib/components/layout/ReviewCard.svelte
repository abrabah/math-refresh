<!--
	@component
	One exercise on the review page. Loads the exercise's lesson and renders it in review
	mode: <Exercise> shows only the one with this id, figures outside it are not drawn,
	and the rest of the lesson text is hidden.

	Also used by the readiness check at the top of a lesson and by the placement quiz.
	With `practice`, nothing about the attempt is saved (no attempt, no review card): see
	progress.practiceOnly.
-->
<script>
	import { tick, onDestroy, untrack } from 'svelte';
	import { progress } from '#lib/state/progress.svelte.js';
	import { getLesson, loadLessonComponent } from '#lib/course/lessons.js';
	import { setLessonContext } from '../lesson/context.js';

	/** @type {{ path: string, id: string, onReviewed: (rating: number) => void, onMissing: () => void, practice?: boolean }} */
	let { path, id, onReviewed, onMissing, practice = false } = $props();

	let count = 0;
	// The card never changes within this component ({#key} on the review page recreates it).
	const fixed = untrack(() => $state.snapshot({ path, id, practice }));
	if (fixed.practice) onDestroy(progress.practiceOnly(`${fixed.path}#${fixed.id}`));
	setLessonContext({
		path: fixed.path,
		nextExerciseNumber: () => ++count,
		exerciseKeys: [],
		review: { id: fixed.id, onReviewed: (rating) => onReviewed(rating) }
	});

	/** @type {HTMLDivElement} */
	let container;
	/** @type {import('svelte').Component | null} */
	let Content = $state(null);

	const lesson = getLesson(fixed.path);
	if (lesson) {
		loadLessonComponent(lesson).then(async (c) => {
			Content = c;
			await tick();
			// The lesson or exercise was renamed or removed since it was added to the deck.
			if (!container?.querySelector('.exercise')) onMissing();
		});
	} else queueMicrotask(onMissing);
</script>

{#if !Content}<p class="muted">Loading…</p>{/if}
<div class="review-content prose" class:practice={fixed.practice} bind:this={container}>
	{#if Content}<Content />{/if}
</div>

<style>
	/* Only the exercise is shown; the lesson around it is one click away ("In lesson"). */
	.review-content > :global(:not(.exercise):not(:has(.exercise))) {
		display: none;
	}
	.review-content > :global(.exercise) {
		margin-top: 0;
	}
	/* Practice attempts aren't scheduled, so Exercise's "Next review …" line would be wrong. */
	.practice :global(.next-review) {
		display: none;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
