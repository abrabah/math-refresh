<!--
	@component
	P-hacking simulator. Every simulated study compares two groups of 20 people
	where the treatment truly does nothing (H0 is true). Each study measures m
	outcomes and reports only the smallest p-value. Counts how often a "significant"
	result appears, with an optional Bonferroni correction.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { randNormal, normalCdf, histogram } from './stats-inference.js';

	const STUDIES = 1000;
	const N = 20; // people per group
	let m = $state(1);
	let alpha = $state(0.05);
	let bonferroni = $state(false);
	/** @type {number[]} smallest p-value of each study */
	let best = $state([]);

	/** Two-sample z-test (known SD 1) on pure noise: returns a two-sided p-value. */
	function nullStudyP() {
		let a = 0;
		let b = 0;
		for (let i = 0; i < N; i++) {
			a += randNormal();
			b += randNormal();
		}
		const z = (a / N - b / N) / Math.sqrt(2 / N);
		return 2 * (1 - normalCdf(Math.abs(z)));
	}

	function simulate() {
		const out = new Array(STUDIES);
		for (let s = 0; s < STUDIES; s++) {
			let min = 1;
			for (let k = 0; k < m; k++) min = Math.min(min, nullStudyP());
			out[s] = min;
		}
		best = out;
	}
	$effect(() => {
		m;
		untrack(simulate);
	});

	const threshold = $derived(bonferroni ? alpha / m : alpha);
	const hits = $derived(best.filter((p) => p < threshold).length);
	const theory = $derived(1 - (1 - threshold) ** m);
	const hist = $derived(histogram(best, 0, 1, 40));

	const data = $derived([
		{
			type: 'bar',
			x: hist.centres,
			y: hist.counts,
			width: hist.width,
			marker: { color: hist.centres.map((c) => (c < threshold ? colors.red : colors.blue)), opacity: 0.75 },
			hoverinfo: 'skip',
			name: 'reported p-values'
		}
	]);
	const layout = $derived({
		xaxis: { title: { text: m === 1 ? 'p-value of each study' : `smallest of ${m} p-values in each study` }, range: [0, 1] },
		yaxis: { title: { text: 'number of studies' } },
		bargap: 0,
		showlegend: false,
		shapes: [{ type: 'line', x0: threshold, x1: threshold, yref: 'paper', y0: 0, y1: 1, line: { color: colors.red, dash: 'dash', width: 2 } }]
	});
</script>

<Plotly {data} {layout} height={340} caption="1000 studies of a treatment that does nothing. The red dashed line is the significance threshold.">
	<Slider label="outcomes tested per study" bind:value={m} min={1} max={20} step={1} />
	<Slider label="α" tex bind:value={alpha} min={0.01} max={0.1} step={0.01} digits={2} />
	<div class="row">
		<label><input type="checkbox" bind:checked={bonferroni} /> Bonferroni correction (use α / m)</label>
		<button onclick={simulate}>Run 1000 new studies</button>
	</div>
	<div class="readout">
		<span>"Significant" studies: <strong>{hits}</strong> of {STUDIES} ({(hits / 10).toFixed(1)}%)</span>
		<Tex math={`\\text{theory: } 1 - (1 - ${threshold.toFixed(4)})^{${m}} = ${(100 * theory).toFixed(1)}\\%`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
		margin-top: 0.2rem;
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
		margin-top: 0.4rem;
		font-size: 0.9rem;
	}
</style>
