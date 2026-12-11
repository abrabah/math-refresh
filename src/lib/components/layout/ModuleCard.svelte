<script>
	import { lessonsOf } from '#lib/course/lessons.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { moduleHref } from '#lib/utils/paths.js';
	import ProgressBar from './ProgressBar.svelte';

	/** @type {{ module: typeof import('#lib/course/modules.js').modules[number], index: number }} */
	let { module, index } = $props();
	const list = $derived(lessonsOf(module.id));
	const done = $derived(progress.fractionDone(list.map((l) => l.path)));
</script>

<a class="card" href={moduleHref(module.id)} style="--accent: {module.color}">
	<div class="top">
		<span class="icon"><module.icon size={24} /></span>
		<span class="number">Module {index + 1}</span>
	</div>
	<h3>{module.title}</h3>
	<p class="subtitle">{module.subtitle}</p>
	<p class="description">{module.description}</p>
	<div class="footer">
		<span>{list.length} {list.length === 1 ? 'lesson' : 'lessons'}</span>
		{#if done > 0}<span class="pct">{Math.round(done * 100)}%</span>{/if}
	</div>
	<ProgressBar value={done} height={5} />
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		padding: 1.3rem 1.3rem 1.1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-top: 4px solid var(--accent);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		color: var(--text);
		text-decoration: none;
		transition: transform 0.15s, box-shadow 0.15s;
	}
	.card:hover {
		transform: translateY(-3px);
		box-shadow: var(--shadow-md);
		text-decoration: none;
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.icon {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 12px;
		color: var(--accent);
		background: var(--accent-soft);
	}
	.number {
		font-size: 0.75rem;
		font-weight: 600;
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	h3 {
		margin: 0.9rem 0 0.1rem;
		font-size: 1.2rem;
	}
	.subtitle {
		margin: 0;
		color: var(--accent-strong);
		font-size: 0.88rem;
		font-weight: 500;
	}
	.description {
		flex: 1;
		margin: 0.6rem 0 1rem;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
	.footer {
		display: flex;
		justify-content: space-between;
		font-size: 0.78rem;
		color: var(--text-muted);
		margin-bottom: 0.4rem;
	}
	.pct {
		font-weight: 700;
		color: var(--accent-strong);
	}
</style>
