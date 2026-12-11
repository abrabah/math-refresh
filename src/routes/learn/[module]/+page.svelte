<script>
	import { ArrowRight, CircleCheck, Circle, Clock, Bookmark, Compass } from '@lucide/svelte';
	import { progress } from '#lib/state/progress.svelte.js';
	import { lessonHref, href } from '#lib/utils/paths.js';
	import ProgressBar from '#lib/components/layout/ProgressBar.svelte';

	let { data } = $props();
	const module = $derived(data.module);
	const done = $derived(progress.fractionDone(data.lessons.map((l) => l.path)));
	const nextLesson = $derived(data.lessons.find((l) => !progress.isLessonDone(l.path)) ?? data.lessons[0]);
	const started = $derived(data.lessons.some((l) => progress.isLessonDone(l.path)));
</script>

<svelte:head><title>{module.title} · Math Refresh</title></svelte:head>

<div class="page" style="--accent: {module.color}">
	<header>
		<span class="icon"><module.icon size={34} /></span>
		<div>
			<h1>{module.title}</h1>
			<p class="subtitle">{module.subtitle}</p>
		</div>
	</header>
	<p class="description">{module.description}</p>

	<div class="summary">
		<div class="bar">
			<ProgressBar value={done} height={8} />
			<span>{Math.round(done * 100)}% complete · {data.lessons.length} lessons</span>
		</div>
		{#if nextLesson}
			<a class="btn primary" href={lessonHref(nextLesson.path)}>
				{started ? 'Continue' : 'Start'}: {nextLesson.title} <ArrowRight size={16} />
			</a>
		{/if}
		{#if data.hasPlacement}
			<a class="placement" href={href(`/learn/${module.id}/placement`)}>
				<Compass size={16} /> Not sure where to start? Take the placement check
			</a>
		{/if}
	</div>

	<ol class="lessons">
		{#each data.lessons as lesson, i (lesson.path)}
			{#if lesson.section && lesson.section !== data.lessons[i - 1]?.section}
				<li class="section">{lesson.section}</li>
			{/if}
			<li>
				<a href={lessonHref(lesson.path)} class:done={progress.isLessonDone(lesson.path)}>
					<span class="status">
						{#if progress.isLessonDone(lesson.path)}<CircleCheck size={22} /><span class="visually-hidden">Completed:</span>{:else}<Circle size={22} />{/if}
					</span>
					<span class="text">
						<span class="title">{i + 1}. {lesson.title}</span>
						<span class="desc">{lesson.description}</span>
					</span>
					<span class="side">
						{#if progress.isBookmarked(lesson.path)}<Bookmark size={15} />{/if}
						{#if lesson.minutes}<span class="min"><Clock size={13} /> {lesson.minutes}m</span>{/if}
					</span>
				</a>
			</li>
		{:else}
			<li class="empty">Lessons for this module are coming soon.</li>
		{/each}
	</ol>
</div>

<style>
	.page {
		max-width: 900px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	header {
		display: flex;
		align-items: center;
		gap: 1.2rem;
	}
	.icon {
		display: grid;
		place-items: center;
		width: 72px;
		height: 72px;
		border-radius: 18px;
		color: var(--accent);
		background: var(--accent-soft);
	}
	h1 {
		margin: 0;
		font-size: 2.4rem;
	}
	.subtitle {
		margin: 0.1rem 0 0;
		color: var(--accent-strong);
		font-weight: 500;
	}
	.description {
		font-size: 1.1rem;
		color: var(--text-muted);
		max-width: 680px;
	}
	.summary {
		display: flex;
		align-items: center;
		gap: 2rem;
		flex-wrap: wrap;
		margin: 1.5rem 0 2.5rem;
		padding: 1.2rem 1.4rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.bar {
		flex: 1;
		min-width: 220px;
		font-size: 0.82rem;
		color: var(--text-muted);
	}
	.bar span {
		display: block;
		margin-top: 0.4rem;
	}
	.placement {
		flex-basis: 100%;
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
		font-weight: 500;
	}
	.lessons {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.section {
		margin: 2rem 0 0.6rem;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--accent-strong);
	}
	.lessons a {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 0.6rem;
		padding: 0.9rem 1.2rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		color: var(--text);
		text-decoration: none;
		transition: border-color 0.15s, transform 0.15s;
	}
	.lessons a:hover {
		border-color: var(--accent);
		transform: translateX(3px);
	}
	.status {
		color: var(--border-strong);
		display: flex;
	}
	.done .status {
		color: var(--success);
	}
	.text {
		flex: 1;
		display: flex;
		flex-direction: column;
	}
	.title {
		font-weight: 600;
	}
	.desc {
		font-size: 0.88rem;
		color: var(--text-muted);
	}
	.side {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		color: var(--accent);
		font-size: 0.78rem;
	}
	.min {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.empty {
		color: var(--text-muted);
	}
</style>
