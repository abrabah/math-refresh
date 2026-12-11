<!--
	@component
	Renders one lesson: header, the lesson content (the compiled .svx), and the
	"complete" / previous / next footer. Provides the lesson context to exercises.
-->
<script>
	import { untrack } from 'svelte';
	import { ArrowLeft, ArrowRight, Clock, CircleCheck, PencilLine } from '@lucide/svelte';
	import { neighbours } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { lessonHref, moduleHref } from '#lib/utils/paths.js';
	import { setLessonContext } from '../lesson/context.js';
	import BookmarkButton from './BookmarkButton.svelte';
	import BeforeYouStart from './BeforeYouStart.svelte';

	/** @type {{ lesson: import('#lib/course/lessons.js').Lesson, module: any, component: import('svelte').Component }} */
	let { lesson, module, component: Content } = $props();

	let exerciseCount = 0;
	const exerciseKeys = $state(/** @type {string[]} */ ([]));
	// The lesson never changes within this component ({#key} in the page recreates it).
	setLessonContext({ path: untrack(() => lesson.path), nextExerciseNumber: () => ++exerciseCount, exerciseKeys });

	const { prev, next } = $derived(neighbours(lesson));
	const done = $derived(progress.isLessonDone(lesson.path));
	const solved = $derived(exerciseKeys.filter((k) => progress.exercise(k)?.solved).length);

	// Wait for saved progress to load (the root layout loads it after this mounts).
	$effect(() => {
		if (progress.loaded) untrack(() => progress.visit(lesson.path));
	});

	// Finishing every exercise completes the lesson automatically.
	$effect(() => {
		if (progress.loaded && exerciseKeys.length > 0 && solved === exerciseKeys.length && !done) {
			progress.setLessonDone(lesson.path, true);
		}
	});
</script>

<article>
	<header class="lesson-header">
		<a class="module" href={moduleHref(module.id)}>{module.title}</a>
		<h1>{lesson.title}</h1>
		{#if lesson.description}<p class="description">{lesson.description}</p>{/if}
		<div class="meta">
			{#if lesson.minutes}<span><Clock size={15} /> {lesson.minutes} min</span>{/if}
			{#if exerciseKeys.length}<span><PencilLine size={15} /> {solved}/{exerciseKeys.length} exercises solved</span>{/if}
			{#if done}<span class="done"><CircleCheck size={15} /> Completed</span>{/if}
			<span class="spacer"></span>
			<BookmarkButton path={lesson.path} />
		</div>
	</header>

	<BeforeYouStart {lesson} />

	<div class="prose">
		<Content />
	</div>

	<footer class="lesson-footer">
		<div class="complete">
			{#if done}
				<p><CircleCheck size={18} /> You've completed this lesson.</p>
				<button class="btn small ghost" onclick={() => progress.setLessonDone(lesson.path, false)}>Mark as not done</button>
			{:else}
				<p>Finished reading and tried the exercises?</p>
				<button class="btn success" onclick={() => progress.setLessonDone(lesson.path, true)}>
					<CircleCheck size={17} /> Mark lesson complete
				</button>
			{/if}
		</div>
		<nav class="pager">
			{#if prev}
				<a class="prev" href={lessonHref(prev.path)}><ArrowLeft size={16} /><span><small>Previous</small>{prev.title}</span></a>
			{:else}<span></span>{/if}
			{#if next}
				<a class="next" href={lessonHref(next.path)}><span><small>Next</small>{next.title}</span><ArrowRight size={16} /></a>
			{:else}
				<a class="next" href={moduleHref(module.id)}><span><small>Done!</small>Back to {module.title}</span><ArrowRight size={16} /></a>
			{/if}
		</nav>
	</footer>
</article>

<style>
	article {
		min-width: 0;
		max-width: 800px;
	}
	.lesson-header {
		margin-bottom: 2rem;
	}
	.module {
		font-size: 0.8rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	h1 {
		font-size: 2.4rem;
		margin: 0.3rem 0 0.5rem;
	}
	.description {
		font-size: 1.15rem;
		color: var(--text-muted);
		margin: 0 0 1rem;
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.2rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		padding-bottom: 1rem;
		border-bottom: 1px solid var(--border);
	}
	.meta span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.meta .done {
		color: var(--success);
		font-weight: 600;
	}
	.spacer {
		flex: 1;
	}
	.lesson-footer {
		margin-top: 4rem;
	}
	.complete {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		padding: 1.2rem 1.5rem;
		background: var(--success-soft);
		border-radius: var(--radius);
	}
	.complete p {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 500;
	}
	.pager {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 1.5rem;
	}
	.pager a {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		max-width: 48%;
		padding: 0.8rem 1.1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--text);
		font-weight: 600;
		text-decoration: none;
	}
	.pager a:hover {
		border-color: var(--accent);
	}
	.pager .next {
		margin-left: auto;
		text-align: right;
	}
	.pager small {
		display: block;
		font-size: 0.72rem;
		font-weight: 500;
		color: var(--text-muted);
	}
</style>
