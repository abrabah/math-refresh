<script>
	import { ArrowRight } from '@lucide/svelte';
	import { modules, getModule } from '#lib/course/modules.js';
	import { getLesson } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { href, lessonHref } from '#lib/utils/paths.js';
	import ModuleCard from '#lib/components/layout/ModuleCard.svelte';

	const last = $derived(progress.data.lastVisited ? getLesson(progress.data.lastVisited.path) : undefined);
	const lastModule = $derived(last ? getModule(last.module) : undefined);
	const dueCount = $derived(progress.loaded ? progress.dueKeys().length : 0);
</script>

<svelte:head><title>Math Refresh</title></svelte:head>

<div class="page">
	{#if dueCount || (last && lastModule)}
		<div class="resume">
			{#if last && lastModule}
				<a class="btn primary" href={lessonHref(last.path)} style="--accent: {lastModule.color}">
					Continue: {last.title} <ArrowRight size={16} />
				</a>
			{/if}
			{#if dueCount}
				<a class="btn" href={href('/review')}>Review {dueCount} due {dueCount === 1 ? 'exercise' : 'exercises'}</a>
			{/if}
		</div>
	{/if}

	<h1>Modules</h1>
	<div class="grid">
		{#each modules as module, i (module.id)}
			<ModuleCard {module} index={i} />
		{/each}
	</div>
</div>

<style>
	.page {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem 1.5rem 3rem;
	}
	.resume {
		display: flex;
		flex-wrap: wrap;
		gap: 0.8rem;
		margin-bottom: 2rem;
	}
	h1 {
		font-size: 1.6rem;
		margin: 0 0 1.2rem;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1.3rem;
	}
</style>
