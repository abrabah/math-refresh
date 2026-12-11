<!--
	@component
	Scatter plot of 200 (x, y) pairs with an adjustable population correlation ρ.
	Shows the sample covariance and correlation. A second mode shows a curved
	pattern where y depends strongly on x but the correlation is near zero.
-->
<script>
	import { onMount } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { randNormal, correlation, mean } from './stats-inference.js';

	const N = 200;
	let rho = $state(0.6);
	let mode = $state('linear');
	/** @type {number[]} */
	let xs = $state([]);
	/** @type {number[]} */
	let zs = $state([]);

	function resample() {
		xs = Array.from({ length: N }, () => randNormal());
		zs = Array.from({ length: N }, () => randNormal());
	}
	onMount(resample);

	const ys = $derived(
		mode === 'linear' ? xs.map((x, i) => rho * x + Math.sqrt(1 - rho * rho) * zs[i]) : xs.map((x, i) => x * x - 1 + 0.25 * zs[i])
	);
	const r = $derived(xs.length ? correlation(xs, ys) : 0);
	const cov = $derived.by(() => {
		if (!xs.length) return 0;
		const mx = mean(xs);
		const my = mean(ys);
		return xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / (N - 1);
	});

	const data = $derived([
		{
			type: 'scatter',
			mode: 'markers',
			x: xs,
			y: ys,
			marker: { color: colors.blue, size: 6, opacity: 0.6 },
			hoverinfo: 'skip'
		}
	]);
	const layout = {
		xaxis: { title: { text: 'x' }, range: [-3.5, 3.5], zeroline: true },
		yaxis: { title: { text: 'y' }, range: [-3.5, 3.5], zeroline: true },
		showlegend: false
	};
</script>

<Plotly {data} {layout} height={380} caption="Each dot is one (x, y) pair. Drag ρ and watch the cloud stretch into a line.">
	<div class="modes">
		<label><input type="radio" bind:group={mode} value="linear" /> straight-line pattern</label>
		<label><input type="radio" bind:group={mode} value="curve" /> curved pattern</label>
		<button onclick={resample}>New sample</button>
	</div>
	{#if mode === 'linear'}
		<Slider label="\rho" tex bind:value={rho} min={-1} max={1} step={0.05} digits={2} />
	{/if}
	<div class="readout">
		<Tex math={`\\text{sample covariance} = ${cov.toFixed(2)}`} />
		<Tex math={`\\text{sample correlation } r = ${r.toFixed(2)}`} />
	</div>
</Plotly>

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	button {
		margin-left: auto;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.3rem;
	}
</style>
