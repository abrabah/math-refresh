<!-- @component The list of lessons in a module, shown beside a lesson. -->
<script>
	import { CircleCheck, Circle, ChevronLeft, Bookmark } from '@lucide/svelte';
	import { lessonsOf } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { lessonHref, moduleHref } from '#lib/utils/paths.js';
	import ProgressBar from './ProgressBar.svelte';

	/** @type {{ module: { id: string, title: string }, current: string }} */
	let { module, current } = $props();

	const list = $derived(lessonsOf(module.id));
	const done = $derived(progress.fractionDone(list.map((l) => l.path)));
</script>

<nav class="sidebar" aria-label="Lessons in {module.title}">
	<a class="back" href={moduleHref(module.id)}><ChevronLeft size={16} /> {module.title}</a>
	<div class="progress">
		<ProgressBar value={done} />
		<span>{Math.round(done * 100)}% complete</span>
	</div>
	<ol>
		{#each list as lesson, i (lesson.path)}
			{#if lesson.section && lesson.section !== list[i - 1]?.section}
				<li class="section">{lesson.section}</li>
			{/if}
			<li>
				<a href={lessonHref(lesson.path)} class:current={lesson.path === current} aria-current={lesson.path === current ? 'page' : undefined}>
					{#if progress.isLessonDone(lesson.path)}
						<CircleCheck size={16} class="done" />
					{:else}
						<Circle size={16} class="todo" />
					{/if}
					<span>{lesson.title}</span>
					{#if progress.isBookmarked(lesson.path)}<Bookmark size={13} class="bm" />{/if}
				</a>
			</li>
		{/each}
	</ol>
</nav>

<style>
	.sidebar {
		font-size: 0.88rem;
	}
	.back {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		font-weight: 700;
		color: var(--accent-strong);
		margin-bottom: 0.6rem;
	}
	.progress {
		margin-bottom: 1rem;
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.section {
		margin: 1rem 0 0.3rem;
		padding-left: 0.5rem;
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--text-muted);
	}
	a {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.35rem 0.5rem;
		border-radius: 8px;
		color: var(--text);
		text-decoration: none;
		line-height: 1.35;
	}
	a:hover {
		background: var(--bg-muted);
	}
	a.current {
		background: var(--accent-soft);
		color: var(--accent-strong);
		font-weight: 600;
	}
	a :global(svg) {
		flex: none;
		margin-top: 0.1rem;
	}
	a :global(.done) {
		color: var(--success);
	}
	a :global(.todo) {
		color: var(--border-strong);
	}
	a :global(.bm) {
		margin-left: auto;
		color: var(--accent);
	}
</style>
