<!--
	@component
	A histogram of a fixed data set with a bin-width slider. Pick a data set
	(skewed, symmetric, bimodal) and see how the choice of bins changes the picture.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { mean, median, fmt } from './describe-prob-math.js';

	/** Deterministic pseudo-random numbers, so the data is the same on every visit. @param {number} seed */
	function rng(seed) {
		let a = seed >>> 0;
		return () => {
			a = (a + 0x6d2b79f5) >>> 0;
			let t = a;
			t = Math.imul(t ^ (t >>> 15), t | 1);
			t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}
	/** @param {() => number} u */
	const gauss = (u) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
	const round1 = (/** @type {number} */ x) => Math.round(x * 10) / 10;

	const r1 = rng(7);
	const commute = Array.from({ length: 250 }, () => round1(6 - 7 * Math.log((1 - r1()) * (1 - r1()))));
	const r2 = rng(11);
	const heights = Array.from({ length: 250 }, () => round1(170 + 8 * gauss(r2)));
	const r3 = rng(23);
	const geyser = Array.from({ length: 250 }, () => round1(r3() < 0.35 ? 55 + 6 * gauss(r3) : 80 + 6 * gauss(r3)));

	const datasets = {
		commute: { label: 'Commute times (minutes)', data: commute, width: 5, min: 1, max: 20 },
		heights: { label: 'Adult heights (cm)', data: heights, width: 4, min: 1, max: 20 },
		geyser: { label: 'Minutes between geyser eruptions', data: geyser, width: 4, min: 1, max: 20 }
	};

	let { initial = 'commute' } = $props();
	/** @type {'commute' | 'heights' | 'geyser'} */
	let which = $state(/** @type {any} */ (untrack(() => initial)));
	let width = $state(untrack(() => datasets[/** @type {'commute'} */ (initial)]?.width ?? 5));

	const ds = $derived(datasets[which]);
	const m = $derived(mean(ds.data));
	const med = $derived(median(ds.data));
	const lo = $derived(Math.floor(Math.min(...ds.data) / width) * width);

	function choose(/** @type {Event} */ e) {
		which = /** @type {any} */ (/** @type {HTMLSelectElement} */ (e.currentTarget).value);
		width = datasets[which].width;
	}

	const data = $derived([
		{
			type: 'histogram',
			x: ds.data,
			xbins: { start: lo, end: Math.max(...ds.data) + width, size: width },
			marker: { color: colors.blue, line: { color: 'white', width: 1 } },
			hovertemplate: '%{x}: %{y} values<extra></extra>'
		}
	]);
	const layout = $derived({
		bargap: 0,
		xaxis: { title: { text: ds.label } },
		yaxis: { title: { text: 'frequency (count)' } },
		showlegend: false,
		shapes: [
			{ type: 'line', x0: m, x1: m, y0: 0, y1: 1, yref: 'paper', line: { color: colors.red, width: 2, dash: 'dash' } },
			{ type: 'line', x0: med, x1: med, y0: 0, y1: 1, yref: 'paper', line: { color: colors.green, width: 2 } }
		],
		annotations: [
			{ x: m, y: 1, yref: 'paper', text: 'mean', showarrow: false, xanchor: m >= med ? 'left' : 'right', font: { color: colors.red } },
			{ x: med, y: 0.93, yref: 'paper', text: 'median', showarrow: false, xanchor: m >= med ? 'right' : 'left', font: { color: colors.green } }
		]
	});
</script>

<Plotly {data} {layout} height={340} caption="250 observations. Change the bin width: too narrow is noisy, too wide hides the shape.">
	<div class="row">
		<label>
			Data set
			<select value={which} onchange={choose}>
				{#each Object.entries(datasets) as [key, d] (key)}
					<option value={key}>{d.label}</option>
				{/each}
			</select>
		</label>
		<span class="mean"><Tex math={`\\bar{x} = ${fmt(m, 1)}`} /></span>
		<span class="median"><Tex math={`\\text{median} = ${fmt(med, 1)}`} /></span>
	</div>
	<Slider label="bin width" bind:value={width} min={ds.min} max={ds.max} step={0.5} />
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		margin-bottom: 0.3rem;
		font-size: 0.9rem;
	}
	select {
		font: inherit;
		margin-left: 0.4rem;
		padding: 0.15rem 0.3rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
	.mean {
		color: #e05d5d;
	}
	.median {
		color: #2a9d8f;
	}
</style>
