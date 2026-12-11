<!--
	Placement check for a module: a few exercises from its lessons, in course order, one at a time.
	The first lesson whose question was missed is where to start; the lessons before it can be skimmed.

	Nothing is saved: the attempts are practice only (no review cards, no solved exercises), and no
	lesson is marked done or skimmed. A right answer to one question doesn't mean the lesson is
	learned, so the result is a recommendation with links, not a change to the learner's progress.
-->
<script>
	import { ArrowRight, CircleCheck, CircleX, Compass, RotateCcw } from '@lucide/svelte';
	import { getLesson } from '#lib/course/lessons.js';
	import { modules } from '#lib/course/modules.js';
	import { lessonHref, moduleHref } from '#lib/utils/paths.js';
	import QuizRunner from '#lib/components/layout/QuizRunner.svelte';

	let { data } = $props();
	const module = $derived(data.module);

	let started = $state(false);
	/** @type {{ key: string, correct: boolean }[] | null} */
	let results = $state(null);
	let attempt = $state(0);

	const lessonOfKey = $derived(new Map(data.items.map((i) => [i.key, i.lesson])));
	const answered = $derived(
		(results ?? []).map((r) => ({
			...r,
			lesson: getLesson(lessonOfKey.get(r.key) ?? r.key.split('#')[0])
		}))
	);
	const firstMiss = $derived(answered.find((r) => !r.correct));
	const start = $derived(firstMiss?.lesson);
	const startIndex = $derived(start ? data.lessons.findIndex((l) => l.path === start.path) : -1);
	const skim = $derived(startIndex > 0 ? data.lessons.slice(0, startIndex) : []);
	const mixed = $derived(data.lessons.find((l) => l.slug === 'mixed-problems'));
	const nextModule = $derived(modules[modules.findIndex((m) => m.id === module.id) + 1]);
</script>

<svelte:head><title>Placement check · {module.title} · Math Refresh</title></svelte:head>

<div class="page" style="--accent: {module.color}">
	<a class="back" href={moduleHref(module.id)}>{module.title}</a>
	<h1><Compass size={28} /> Not sure where to start?</h1>

	{#if data.items.length === 0}
		<p class="lead">
			The placement check for this module isn't ready yet. Start with the first lesson, and skim
			what you already know.
		</p>
		<a class="btn primary" href={moduleHref(module.id)}>
			Back to {module.title}
			<ArrowRight size={16} />
		</a>
	{:else if !started}
		<p class="lead">
			{data.items.length} questions from across {module.title}, easiest first. Answer from memory;
			if you don't know, press “I don't know” rather than guessing. At the end you get a suggested
			starting lesson. Nothing is saved and it doesn't change your progress.
		</p>
		<button class="btn primary" onclick={() => (started = true)}>
			Start the check <ArrowRight size={16} />
		</button>
	{:else if results === null}
		{#key attempt}
			<QuizRunner keys={data.items.map((i) => i.key)} onDone={(r) => (results = r)} />
		{/key}
	{:else}
		<section class="result" role="status">
			{#if answered.length === 0}
				<p>These questions are not available right now. Start with the first lesson.</p>
			{:else if start}
				<p class="headline">
					Start at <a href={lessonHref(start.path)}>{start.title}</a>.
				</p>
				{#if skim.length}
					<p>
						You can skim the lessons before it: read the summaries, try an exercise or two, and move
						on.
					</p>
					<ul class="skim">
						{#each skim as l (l.path)}<li><a href={lessonHref(l.path)}>{l.title}</a></li>{/each}
					</ul>
				{/if}
				<a class="btn primary" href={lessonHref(start.path)}>
					Go to {start.title}
					<ArrowRight size={16} />
				</a>
			{:else}
				<p class="headline">You got every question right.</p>
				<p>
					Skim the lessons for anything that looks new{mixed
						? ', and try the mixed problems to be sure'
						: ''}.
				</p>
				{#if mixed}
					<a class="btn primary" href={lessonHref(mixed.path)}>
						Mixed problems <ArrowRight size={16} />
					</a>
				{:else if nextModule}
					<a class="btn primary" href={moduleHref(nextModule.id)}>
						Next: {nextModule.title}
						<ArrowRight size={16} />
					</a>
				{/if}
			{/if}

			{#if answered.length}
				<h2>Your answers</h2>
				<ul class="answers">
					{#each answered as r (r.key)}
						<li class:correct={r.correct}>
							{#if r.correct}<CircleCheck size={16} /><span class="visually-hidden">
									Right:
								</span>{:else}<CircleX size={16} /><span class="visually-hidden">Missed:</span>{/if}
							{#if r.lesson}<a href={lessonHref(r.lesson.path)}>
									{r.lesson.title}
								</a>{:else}{r.key}{/if}
						</li>
					{/each}
				</ul>
			{/if}
			<button class="btn small ghost" onclick={() => ((results = null), attempt++)}>
				<RotateCcw size={14} /> Take it again
			</button>
		</section>
	{/if}
</div>

<style>
	.page {
		max-width: 820px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	.back {
		font-size: 0.8rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	h1 {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.3rem;
	}
	.lead {
		color: var(--text-muted);
		max-width: 680px;
	}
	.result {
		padding: 1.5rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.headline {
		margin-top: 0;
		font-size: 1.2rem;
		font-weight: 600;
	}
	h2 {
		margin: 1.8rem 0 0.5rem;
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--text-muted);
	}
	.answers {
		list-style: none;
		padding: 0;
		margin: 0 0 1rem;
	}
	.answers li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.2rem 0;
		color: var(--danger);
	}
	.answers li.correct {
		color: var(--success);
	}
</style>
