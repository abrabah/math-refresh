<!--
	@component
	"Before you start" box at the top of a lesson: links to the lesson's prerequisites (ticked when
	done) and an optional "Check you're ready" quiz made of exercises from earlier lessons.
	Both come from the lesson's frontmatter (`prerequisites`, `warmup`; see AUTHORING.md).

	Warm-up attempts and the review deck: answering a warm-up is real retrieval practice, so if
	the exercise is in the learner's deck and due, the attempt counts as its review (exactly as on
	the Review page). Otherwise nothing is saved: a warm-up must not add new cards to the deck
	(the learner may never have done that lesson here) nor pull a scheduled card forward.
-->
<script>
	import { CircleCheck, Circle, ChevronDown, ChevronRight, RotateCcw } from '@lucide/svelte';
	import { getLesson } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { isDue } from '#lib/state/review.js';
	import { lessonHref } from '#lib/utils/paths.js';
	import QuizRunner from './QuizRunner.svelte';

	/** @type {{ lesson: import('#lib/course/lessons.js').Lesson }} */
	let { lesson } = $props();

	const prerequisites = $derived(
		lesson.prerequisites.map((path) => ({ path, lesson: getLesson(path) })).filter((p) => p.lesson)
	);
	const warmup = $derived(lesson.warmup);

	let open = $state(false);
	/** @type {{ key: string, correct: boolean }[] | null} */
	let results = $state(null);
	let attempt = $state(0); // bumped by "Try again" to restart the quiz
	/** Lessons to revisit: the ones whose warm-up was missed, in order, without repeats. */
	const revisit = $derived(
		[...new Set((results ?? []).filter((r) => !r.correct).map((r) => r.key.split('#')[0]))]
			.map((path) => getLesson(path))
			.filter((l) => !!l)
	);

	/** A warm-up counts as a review only when its card exists and is due. @param {string} key */
	const practice = (key) => {
		const card = progress.card(key);
		return !(card && isDue(card));
	};
</script>

{#if prerequisites.length || warmup.length}
	<aside class="before" aria-label="Before you start">
		<h2>Before you start</h2>
		{#if prerequisites.length}
			<p class="label">This lesson builds on:</p>
			<ul class="prereqs">
				{#each prerequisites as p (p.path)}
					{@const done = progress.isLessonDone(p.path)}
					<li class:done>
						{#if done}<CircleCheck size={16} /><span class="visually-hidden">
								Completed:
							</span>{:else}<Circle size={16} />{/if}
						<a href={lessonHref(p.path)}>{p.lesson?.title}</a>
					</li>
				{/each}
			</ul>
		{/if}

		{#if warmup.length}
			<button class="toggle" aria-expanded={open} onclick={() => (open = !open)}>
				{#if open}<ChevronDown size={16} />{:else}<ChevronRight size={16} />{/if}
				Check you're ready ({warmup.length} quick {warmup.length === 1 ? 'question' : 'questions'})
			</button>
			{#if open}
				<div class="warmup">
					{#if results === null}
						{#key attempt}
							<QuizRunner keys={warmup} {practice} onDone={(r) => (results = r)} />
						{/key}
					{:else}
						<div class="result" role="status">
							{#if results.length === 0}
								<p>These questions are not available right now.</p>
							{:else if revisit.length === 0}
								<p class="ready"><CircleCheck size={18} /> You're ready. Carry on.</p>
							{:else}
								<p>
									You got {results.filter((r) => r.correct).length} of {results.length}. Worth a
									quick look before you go on:
								</p>
								<ul>
									{#each revisit as l (l.path)}<li>
											<a href={lessonHref(l.path)}>{l.title}</a>
										</li>{/each}
								</ul>
							{/if}
							<button class="btn small ghost" onclick={() => ((results = null), attempt++)}>
								<RotateCcw size={14} /> Try again
							</button>
						</div>
					{/if}
				</div>
			{/if}
		{/if}
	</aside>
{/if}

<style>
	.before {
		margin: 0 0 2rem;
		padding: 0.9rem 1.2rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		font-family: var(--font-ui);
		font-size: 0.92rem;
	}
	h2 {
		margin: 0 0 0.4rem;
		font-size: 0.8rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}
	.label {
		margin: 0 0 0.3rem;
	}
	.prereqs {
		list-style: none;
		margin: 0 0 0.5rem;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.3rem 1.2rem;
	}
	.prereqs li {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--border-strong);
	}
	.prereqs li.done {
		color: var(--success);
	}
	.toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		padding: 0.2rem 0;
		border: none;
		background: none;
		font: inherit;
		font-weight: 600;
		color: var(--accent-strong);
		cursor: pointer;
	}
	.warmup {
		margin-top: 0.8rem;
	}
	.result p {
		margin: 0 0 0.5rem;
	}
	.ready {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--success);
		font-weight: 600;
	}
</style>
