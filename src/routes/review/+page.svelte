<!--
	Spaced-repetition review: the exercises that are due, one at a time, mixed across lessons.
	Scheduling lives in state/review.js; the grading happens inside <Exercise>.
-->
<script>
	import { untrack, tick } from 'svelte';
	import { ArrowRight, SkipForward, Repeat, CalendarCheck } from '@lucide/svelte';
	import { getLesson } from '#lib/course/lessons.js';
	import { getModule } from '#lib/course/modules.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { interleave, dueText, Rating } from '#lib/state/review.js';
	import { lessonHref, moduleHref } from '#lib/utils/paths.js';
	import ProgressBar from '#lib/components/layout/ProgressBar.svelte';
	import ReviewCard from '#lib/components/layout/ReviewCard.svelte';

	const SESSION_SIZE = 20;

	/** @type {string[] | null} keys of this session, fixed when the page opens */
	let queue = $state(null);
	let index = $state(0);
	let graded = $state(false);
	const tally = $state({ again: 0, hard: 0, good: 0, skipped: 0 });
	/** @type {HTMLElement | undefined} */
	let statusEl = $state();
	/** @type {HTMLElement | undefined} */
	let summaryEl = $state();

	$effect(() => {
		if (progress.loaded && queue === null) {
			untrack(() => {
				const reviews = progress.data.reviews;
				queue = interleave(progress.dueKeys().map((k) => [k, reviews[k]])).slice(0, SESSION_SIZE);
			});
		}
	});

	const deckSize = $derived(Object.keys(progress.data.reviews).length);
	const dueNow = $derived(progress.loaded ? progress.dueKeys().length : 0);
	const soonest = $derived(
		Object.values(progress.data.reviews).reduce(
			(/** @type {any} */ min, c) => (!min || c.due < min.due ? c : min),
			null
		)
	);

	const current = $derived(queue?.[index]);
	const [path, id] = $derived(current ? current.split('#') : ['', '']);
	const lesson = $derived(path ? getLesson(path) : undefined);
	const module = $derived(lesson ? getModule(lesson.module) : undefined);
	const finished = $derived(queue !== null && index >= queue.length);

	/** @param {number} rating */
	function onReviewed(rating) {
		graded = true;
		if (rating === Rating.Again) tally.again++;
		else if (rating === Rating.Hard) tally.hard++;
		else tally.good++;
	}

	/** @param {boolean} [missing] the exercise no longer exists, so it was neither done nor skipped */
	async function next(missing = false) {
		if (!graded && !missing) tally.skipped++;
		graded = false;
		index++;
		// The button that was pressed disappears: move keyboard focus to the new exercise's status line.
		await tick();
		(finished ? summaryEl : statusEl)?.focus();
	}

	function restart() {
		queue = null;
		index = 0;
		tally.again = tally.hard = tally.good = tally.skipped = 0;
	}
</script>

<svelte:head><title>Review · Math Refresh</title></svelte:head>

<div class="page" style={module ? `--accent: ${module.color}` : ''}>
	<h1><Repeat size={26} /> Review</h1>
	<p class="lead">
		Exercises you've solved come back here, one at a time and mixed across topics, when you are likely to be
		on the edge of forgetting them. Answer from memory first. Right without help, and the gap before the next
		review grows (a few days, then weeks, then months). A hint or a wrong try keeps the gap short, and opening
		the solution brings it back in a day or so. Nothing to grade: the app goes by how the attempt went.
	</p>

	{#if !progress.loaded || queue === null}
		<p class="muted">Loading…</p>
	{:else if deckSize === 0}
		<div class="empty">
			<p>Your review deck is empty.</p>
			<p class="muted">An exercise joins it the first time you solve it in a lesson, or open its solution.</p>
			<a class="btn primary" href={moduleHref('foundations')}>Go to the lessons <ArrowRight size={16} /></a>
		</div>
	{:else if queue.length === 0}
		<div class="empty">
			<p><CalendarCheck size={20} /> All caught up.</p>
			<p class="muted">
				{deckSize} {deckSize === 1 ? 'exercise' : 'exercises'} in your deck.{#if soonest} The next one is due {dueText(soonest)}.{/if}
			</p>
		</div>
	{:else if finished}
		<div class="empty" tabindex="-1" bind:this={summaryEl}>
			<p><CalendarCheck size={20} /> Session done: {tally.good + tally.hard + tally.again} reviewed.</p>
			<ul class="tally">
				<li><strong>{tally.good}</strong> right first time, without help</li>
				<li><strong>{tally.hard}</strong> with a hint or a second try</li>
				<li><strong>{tally.again}</strong> to see again soon (solution opened, a wrong pick first, or “Not yet”)</li>
				{#if tally.skipped}<li><strong>{tally.skipped}</strong> skipped, still due</li>{/if}
			</ul>
			{#if dueNow > 0}
				<button class="btn primary" onclick={restart}>Review {Math.min(dueNow, SESSION_SIZE)} more <ArrowRight size={16} /></button>
			{:else}
				<p class="muted">Nothing else is due. Come back {soonest ? dueText(soonest) : 'later'}.</p>
			{/if}
		</div>
	{:else}
		<div class="status" tabindex="-1" bind:this={statusEl}>
			<span>{index + 1} of {queue.length}</span>
			<ProgressBar value={index / queue.length} />
			{#if lesson && module}
				<a class="from" href={lessonHref(lesson.path)}>{module.title} · {lesson.title}</a>
			{/if}
		</div>

		{#key current}
			<ReviewCard {path} {id} {onReviewed} onMissing={() => { if (current) progress.removeCard(current); next(true); }} />
		{/key}

		<div class="controls">
			{#if graded}
				<button class="btn primary" onclick={() => next()}>Next <ArrowRight size={16} /></button>
			{:else}
				<button class="btn ghost" onclick={() => next()} title="Skip for now. It stays due."><SkipForward size={16} /> Skip</button>
			{/if}
		</div>
	{/if}
</div>

<style>
	.page {
		max-width: 820px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	h1 {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.lead {
		color: var(--text-muted);
		max-width: 680px;
	}
	.status:focus,
	.empty:focus {
		outline: none;
	}
	.status {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 0.4rem 1rem;
		margin: 1.5rem 0 1rem;
		font: 600 0.9rem var(--font-ui);
	}
	.from {
		grid-column: 1 / -1;
		font-size: 0.85rem;
		font-weight: 500;
	}
	.controls {
		display: flex;
		justify-content: flex-end;
		margin-top: 0.5rem;
	}
	.empty {
		margin-top: 2rem;
		padding: 1.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.empty p:first-child {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0;
		font-weight: 600;
		font-size: 1.1rem;
	}
	.tally {
		list-style: none;
		padding: 0;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
