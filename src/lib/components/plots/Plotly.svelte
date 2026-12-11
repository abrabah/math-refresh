<!--
	@component
	A Plotly chart (https://plotly.com/javascript/) — use for statistics charts
	(histograms, scatter, box plots) and 3D surfaces. Loaded only in the browser.

	<Plotly data={[{ type: 'histogram', x: samples }]} layout={{ xaxis: { title: 'x' } }} />

	`data` and `layout` are reactive: pass $state/$derived values and the chart redraws.
-->
<script>
	import { onMount } from 'svelte';
	import { getLessonContext, inExercise } from '../lesson/context.js';

	let { data = [], layout = {}, config = {}, height = 360, caption = undefined, children = undefined } = $props();

	/** @type {HTMLDivElement} */
	let container;
	/** @type {any} */
	let Plotly = $state();

	const baseLayout = {
		margin: { l: 50, r: 20, t: 20, b: 45 },
		paper_bgcolor: 'rgba(0,0,0,0)',
		plot_bgcolor: '#ffffff',
		font: { family: 'Inter Variable, system-ui, sans-serif', size: 13, color: '#2b3445' },
		colorway: ['#3d7dd8', '#e05d5d', '#2a9d8f', '#7b61c9', '#f4a261', '#d4a017'],
		uirevision: 'keep' // keep the learner's zoom/rotation when the data changes
	};

	// On the review page only the exercise is shown, so lesson figures outside it are not drawn.
	const hidden = !!getLessonContext()?.review && !inExercise();

	onMount(() => {
		if (hidden) return;
		let destroyed = false;
		import('plotly.js-dist-min').then((mod) => {
			if (!destroyed) Plotly = mod.default;
		});
		return () => {
			destroyed = true;
			Plotly?.purge(container);
		};
	});

	$effect(() => {
		if (!Plotly) return;
		Plotly.react(
			container,
			$state.snapshot(data),
			{ ...baseLayout, height, ...$state.snapshot(layout) },
			{ displaylogo: false, responsive: true, modeBarButtonsToRemove: ['lasso2d', 'select2d', 'sendDataToCloud'], showSendToCloud: false, ...config }
		);
	});
</script>

{#if !hidden}
<figure class="plot">
	<div bind:this={container} style:min-height="{height}px"></div>
	{#if children}<div class="controls">{@render children()}</div>{/if}
	{#if caption}<figcaption>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
		font-family: var(--font-ui);
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
