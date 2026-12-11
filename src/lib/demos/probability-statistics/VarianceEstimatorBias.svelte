<!--
	@component
	Bias of variance estimators: repeatedly draw samples of size n from N(0, 2²),
	and compare the sampling distributions of the variance computed by dividing
	by n and by n − 1. The averages show which estimator is unbiased.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { randNormal, mean, histogram } from './stats-inference.js';

	const SIGMA = 2;
	const TRUE_VAR = SIGMA * SIGMA;
	const REPS = 4000;
	let n = $state(4);
	/** @type {number[]} */
	let byN = $state([]);
	/** @type {number[]} */
	let byN1 = $state([]);

	function simulate() {
		const a = new Array(REPS);
		const b = new Array(REPS);
		for (let r = 0; r < REPS; r++) {
			const xs = Array.from({ length: n }, () => randNormal(0, SIGMA));
			const m = mean(xs);
			const ss = xs.reduce((s, x) => s + (x - m) ** 2, 0);
			a[r] = ss / n;
			b[r] = ss / (n - 1);
		}
		byN = a;
		byN1 = b;
	}
	$effect(() => {
		n;
		untrack(simulate);
	});

	const avgN = $derived(byN.length ? mean(byN) : 0);
	const avgN1 = $derived(byN1.length ? mean(byN1) : 0);
	const hi = 16;
	const hA = $derived(histogram(byN, 0, hi, 48));
	const hB = $derived(histogram(byN1, 0, hi, 48));
	const ymax = $derived(Math.max(1, ...hA.counts, ...hB.counts) * 1.1);

	const data = $derived([
		{ type: 'bar', x: hA.centres, y: hA.counts, width: hA.width, name: 'divide by n', marker: { color: colors.red, opacity: 0.5 } },
		{ type: 'bar', x: hB.centres, y: hB.counts, width: hB.width, name: 'divide by n − 1', marker: { color: colors.blue, opacity: 0.5 } },
		{ type: 'scatter', mode: 'lines', x: [TRUE_VAR, TRUE_VAR], y: [0, ymax], name: 'true σ² = 4', line: { color: colors.ink, width: 2.5 } },
		{ type: 'scatter', mode: 'lines', x: [avgN, avgN], y: [0, ymax], name: 'average (÷ n)', line: { color: colors.red, dash: 'dash', width: 2 } },
		{ type: 'scatter', mode: 'lines', x: [avgN1, avgN1], y: [0, ymax], name: 'average (÷ n − 1)', line: { color: colors.blue, dash: 'dash', width: 2 } }
	]);
	const layout = $derived({
		barmode: 'overlay',
		bargap: 0,
		xaxis: { title: { text: 'estimated variance' }, range: [0, hi] },
		yaxis: { title: { text: `count (of ${REPS} samples)` }, range: [0, ymax] },
		legend: { orientation: 'h', y: -0.25 }
	});
</script>

<Plotly {data} {layout} height={380} caption="4000 samples from a population with variance 4. Each sample gives two estimates of the variance.">
	<div class="row">
		<div class="grow"><Slider label="sample size n" bind:value={n} min={2} max={30} step={1} /></div>
		<button onclick={simulate}>Resample</button>
	</div>
	<div class="readout">
		<span class="red"><Tex math={`\\text{avg of } \\tfrac{1}{n}\\textstyle\\sum (x_i - \\bar x)^2 = ${avgN.toFixed(2)}`} /></span>
		<span class="blue"><Tex math={`\\text{avg of } s^2 = ${avgN1.toFixed(2)}`} /></span>
		<Tex math={`\\text{theory for } \\div n{:}\\ 4\\cdot\\tfrac{n-1}{n} = ${((TRUE_VAR * (n - 1)) / n).toFixed(2)}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	.grow {
		flex: 1;
	}
	button {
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
	.red {
		color: #e05d5d;
	}
	.blue {
		color: #3d7dd8;
	}
</style>
