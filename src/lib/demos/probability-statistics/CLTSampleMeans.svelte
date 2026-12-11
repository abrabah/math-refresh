<!--
	@component
	Central limit theorem: draw many samples of size n from a (possibly very skewed)
	population, and plot the histogram of their means against the normal curve
	N(μ, σ²/n) predicted by the CLT.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { randExp, mean, sd, histogram, normalPdf, linspace } from './stats-inference.js';

	let { start = 'exponential', startN = 2 } = $props();

	/** Populations: a sampler plus the true mean and SD and the support. */
	const populations = {
		exponential: { label: 'skewed (exponential, waiting times)', draw: () => randExp(1), mu: 1, sigma: 1, lo: 0, hi: 6 },
		uniform: { label: 'flat (uniform on 0 to 1)', draw: () => Math.random(), mu: 0.5, sigma: Math.sqrt(1 / 12), lo: 0, hi: 1 },
		die: { label: 'die roll (1 to 6)', draw: () => 1 + Math.floor(Math.random() * 6), mu: 3.5, sigma: Math.sqrt(35 / 12), lo: 0.5, hi: 6.5, step: 1 },
		lottery: { label: 'very skewed (0 or 10, 10% chance of 10)', draw: () => (Math.random() < 0.1 ? 10 : 0), mu: 1, sigma: 3, lo: -0.5, hi: 10.5, step: 10 }
	};
	/** @type {keyof typeof populations} */
	let popKey = $state(/** @type {any} */ (start));
	let n = $state(startN);
	const REPS = 4000;
	/** @type {number[]} */
	let means = $state([]);

	const pop = $derived(populations[popKey]);

	function simulate() {
		const p = populations[popKey];
		const out = new Array(REPS);
		for (let r = 0; r < REPS; r++) {
			let s = 0;
			for (let i = 0; i < n; i++) s += p.draw();
			out[r] = s / n;
		}
		means = out;
	}
	$effect(() => {
		popKey;
		n;
		untrack(simulate);
	});

	const se = $derived(pop.sigma / Math.sqrt(n));
	const range = $derived.by(() => {
		const lo = Math.max(pop.lo, pop.mu - 4.5 * se);
		const hi = Math.min(pop.hi, pop.mu + 4.5 * se);
		return [lo, hi];
	});
	// For discrete populations the means live on a grid of spacing step/n: make the bins
	// a whole number of grid steps wide, with edges between grid points, to avoid empty gaps.
	const hist = $derived.by(() => {
		const [lo, hi] = range;
		const step = 'step' in pop ? /** @type {number} */ (pop.step) / n : 0;
		if (!step) return histogram(means, lo, hi, 45);
		const w = Math.max(1, Math.ceil((hi - lo) / 45 / step)) * step;
		const edge = (Math.floor(lo / step) - 0.5) * step;
		const bins = Math.ceil((hi - edge) / w);
		return histogram(means, edge, edge + bins * w, bins);
	});
	const curveX = $derived(linspace(range[0], range[1], 200));

	const data = $derived([
		{
			type: 'bar',
			x: hist.centres,
			y: hist.counts.map((c) => c / (REPS * hist.width)),
			width: hist.width,
			marker: { color: colors.blue, opacity: 0.65 },
			name: `means of ${REPS} samples`,
			hoverinfo: 'skip'
		},
		{
			type: 'scatter',
			mode: 'lines',
			x: curveX,
			y: curveX.map((x) => normalPdf(x, pop.mu, se)),
			line: { color: colors.red, width: 2.5 },
			name: 'CLT normal curve'
		}
	]);
	const layout = $derived({
		xaxis: { title: { text: n === 1 ? 'single observation' : `sample mean of n = ${n}` }, range },
		yaxis: { title: { text: 'density' } },
		bargap: 0,
		legend: { orientation: 'h', y: -0.25 }
	});
</script>

<Plotly {data} {layout} height={380} caption="Blue: histogram of 4000 sample means. Red: the normal curve the CLT predicts. Increase n and watch them merge.">
	<div class="row">
		<label>
			Population:
			<select bind:value={popKey}>
				{#each Object.entries(populations) as [key, p] (key)}
					<option value={key}>{p.label}</option>
				{/each}
			</select>
		</label>
		<button onclick={simulate}>Resample</button>
	</div>
	<Slider label="n" tex bind:value={n} min={1} max={60} step={1} />
	<div class="readout">
		<Tex math={`\\mu = ${pop.mu.toFixed(2)},\\ \\sigma = ${pop.sigma.toFixed(2)}`} />
		<Tex math={`\\text{SD of means} = ${means.length > 1 ? sd(means).toFixed(3) : '…'}`} />
		<Tex math={`\\sigma/\\sqrt{n} = ${se.toFixed(3)}`} />
		<Tex math={`\\text{average of means} = ${means.length ? mean(means).toFixed(3) : '…'}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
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
		gap: 0.6rem 1rem;
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
</style>
