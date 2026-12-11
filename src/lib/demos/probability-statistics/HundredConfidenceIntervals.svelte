<!--
	@component
	Draws 100 random samples from a population with known mean μ = 50, builds a
	t confidence interval from each, and highlights the intervals that miss μ.
	Keeps a running tally across clicks to show the long-run coverage rate.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, colors } from '#components';
	import { randNormal, mean, sd, tQuantile } from './stats-inference.js';

	const MU = 50;
	const SIGMA = 10;
	const K = 100;

	let level = $state(95);
	let n = $state(10);
	/** @type {{ lo: number, hi: number, centre: number }[]} */
	let intervals = $state([]);
	let totalDrawn = $state(0);
	let totalMissed = $state(0);

	const tStar = $derived(tQuantile(1 - (1 - level / 100) / 2, n - 1));

	function simulate() {
		const out = [];
		for (let k = 0; k < K; k++) {
			const xs = Array.from({ length: n }, () => randNormal(MU, SIGMA));
			const m = mean(xs);
			const me = (tStar * sd(xs)) / Math.sqrt(n);
			out.push({ lo: m - me, hi: m + me, centre: m });
		}
		intervals = out;
		totalDrawn += K;
		totalMissed += out.filter((iv) => iv.lo > MU || iv.hi < MU).length;
	}

	function resetTally() {
		totalDrawn = 0;
		totalMissed = 0;
	}

	// new settings: start a fresh tally and redraw (effects only run in the browser)
	$effect(() => {
		level;
		n;
		untrack(() => {
			resetTally();
			simulate();
		});
	});

	const misses = $derived(intervals.filter((iv) => iv.lo > MU || iv.hi < MU).length);

	/** Build one line trace with gaps (null) between segments. */
	function segments(/** @type {boolean} */ missed) {
		const x = [];
		const y = [];
		intervals.forEach((iv, i) => {
			const isMiss = iv.lo > MU || iv.hi < MU;
			if (isMiss !== missed) return;
			x.push(iv.lo, iv.hi, null);
			y.push(i + 1, i + 1, null);
		});
		return { x, y };
	}

	const data = $derived.by(() => {
		const hit = segments(false);
		const miss = segments(true);
		return [
			{ type: 'scatter', mode: 'lines', ...hit, name: 'captures μ', line: { color: colors.blue, width: 2 }, hoverinfo: 'skip' },
			{ type: 'scatter', mode: 'lines', ...miss, name: 'misses μ', line: { color: colors.red, width: 3 }, hoverinfo: 'skip' },
			{
				type: 'scatter',
				mode: 'markers',
				x: intervals.map((iv) => iv.centre),
				y: intervals.map((_, i) => i + 1),
				marker: { color: colors.ink, size: 3 },
				name: 'sample mean',
				hoverinfo: 'skip'
			},
			{ type: 'scatter', mode: 'lines', x: [MU, MU], y: [0, K + 1], name: 'true μ = 50', line: { color: colors.green, width: 2.5, dash: 'dash' } }
		];
	});
	// keep the x-axis wide enough for the widest typical interval
	const half = $derived(Math.max(12, 2 * tStar * SIGMA / Math.sqrt(n)));
	const layout = $derived({
		xaxis: { title: { text: 'value' }, range: [MU - half, MU + half] },
		yaxis: { title: { text: 'sample number' }, range: [0, K + 1] },
		legend: { orientation: 'h', y: -0.15 },
		margin: { l: 50, r: 20, t: 10, b: 40 }
	});
</script>

<Plotly {data} {layout} height={520} caption="100 confidence intervals from 100 independent samples. The true mean is the dashed green line; red intervals missed it.">
	<div class="row">
		<label>
			Confidence level:
			<select bind:value={level}>
				<option value={80}>80%</option>
				<option value={90}>90%</option>
				<option value={95}>95%</option>
				<option value={99}>99%</option>
			</select>
		</label>
		<button onclick={simulate}>Draw 100 more</button>
	</div>
	<Slider label="sample size n" bind:value={n} min={3} max={100} step={1} />
	<div class="readout">
		<span>This batch: <strong class="miss">{misses}</strong> of 100 missed</span>
		<span>All batches so far: {totalDrawn - totalMissed} of {totalDrawn} captured μ ({totalDrawn ? ((100 * (totalDrawn - totalMissed)) / totalDrawn).toFixed(1) : '0'}%)</span>
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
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
	.miss {
		color: #e05d5d;
	}
</style>
