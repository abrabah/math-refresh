<!--
	@component
	Chi-square goodness-of-fit test for a die. Roll a (possibly loaded) die n times,
	compare observed and expected counts, and see the statistic on the χ² curve
	with 5 degrees of freedom, with the p-value shaded. "Repeat 1000 times" shows
	how often the test rejects fairness at the 5% level.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { randCategory, chiSquarePdf, chiSquareCdf, linspace } from './stats-inference.js';

	const DF = 5;
	const CRIT = 11.07; // 95th percentile of chi-square with 5 df

	let pSix = $state(1 / 6);
	let n = $state(120);
	/** @type {number[]} */
	let counts = $state([]);
	/** @type {number | null} */
	let rejectRate = $state(null);

	const probs = $derived([...Array(5).fill((1 - pSix) / 5), pSix]);

	function rollCounts() {
		const c = [0, 0, 0, 0, 0, 0];
		for (let i = 0; i < n; i++) c[randCategory(probs)]++;
		return c;
	}
	const statOf = (/** @type {number[]} */ c) => c.reduce((s, o) => s + (o - n / 6) ** 2 / (n / 6), 0);

	function roll() {
		counts = rollCounts();
		rejectRate = null;
	}
	function repeat() {
		let rejects = 0;
		for (let r = 0; r < 1000; r++) if (statOf(rollCounts()) > CRIT) rejects++;
		rejectRate = rejects / 1000;
	}
	$effect(() => {
		pSix;
		n;
		untrack(roll);
	});

	const stat = $derived(counts.length ? statOf(counts) : 0);
	const pValue = $derived(1 - chiSquareCdf(stat, DF));
	const xMax = $derived(Math.max(25, stat * 1.1));
	const xs = $derived(linspace(0.01, xMax, 300));
	const tail = $derived(xs.filter((x) => x >= stat));

	const barData = $derived([
		{ type: 'bar', name: 'observed', x: [1, 2, 3, 4, 5, 6], y: counts, marker: { color: colors.blue } },
		{ type: 'bar', name: 'expected if fair', x: [1, 2, 3, 4, 5, 6], y: Array(6).fill(n / 6), marker: { color: colors.gray, opacity: 0.6 } }
	]);
	const barLayout = {
		barmode: 'group',
		xaxis: { title: { text: 'face' }, dtick: 1 },
		yaxis: { title: { text: 'count' } },
		legend: { orientation: 'h', y: -0.3 },
		margin: { l: 50, r: 20, t: 10, b: 45 }
	};

	const curveData = $derived([
		{
			type: 'scatter',
			mode: 'lines',
			x: tail,
			y: tail.map((x) => chiSquarePdf(x, DF)),
			fill: 'tozeroy',
			fillcolor: 'rgba(224, 93, 93, 0.35)',
			line: { width: 0 },
			name: 'p-value area',
			hoverinfo: 'skip'
		},
		{
			type: 'scatter',
			mode: 'lines',
			x: xs,
			y: xs.map((x) => chiSquarePdf(x, DF)),
			line: { color: colors.ink, width: 2 },
			name: 'χ² density, df = 5'
		},
		{
			type: 'scatter',
			mode: 'lines',
			x: [CRIT, CRIT],
			y: [0, 0.16],
			line: { color: colors.gold, dash: 'dash', width: 2 },
			name: '5% critical value 11.07'
		},
		{
			type: 'scatter',
			mode: 'lines',
			x: [stat, stat],
			y: [0, 0.16],
			line: { color: colors.red, width: 2.5 },
			name: 'your statistic'
		}
	]);
	const curveLayout = $derived({
		xaxis: { title: { text: 'χ² statistic' }, range: [0, xMax] },
		yaxis: { title: { text: 'density' }, range: [0, 0.17] },
		legend: { orientation: 'h', y: -0.3 },
		margin: { l: 50, r: 20, t: 10, b: 45 }
	});
</script>

<div class="demo">
	<Plotly data={barData} layout={barLayout} height={260} />
	<Plotly data={curveData} layout={curveLayout} height={280} caption="The red area to the right of your statistic is the p-value. Beyond the gold line, fairness is rejected at the 5% level.">
		<Slider label="P(six)" bind:value={pSix} min={1 / 6} max={0.4} step={0.01} digits={3} />
		<Slider label="rolls n" bind:value={n} min={30} max={1200} step={30} />
		<div class="row">
			<Tex math={`\\chi^2 = ${stat.toFixed(2)}`} />
			<Tex math={`p\\text{-value} = ${pValue < 0.0001 ? '< 0.0001' : pValue.toFixed(4)}`} />
			<span class="verdict" class:reject={stat > CRIT}>{stat > CRIT ? 'Reject "fair" at 5%' : 'No evidence against "fair" at 5%'}</span>
		</div>
		<div class="row">
			<button onclick={roll}>Roll again</button>
			<button onclick={repeat}>Repeat 1000 times</button>
			{#if rejectRate !== null}
				<span>Rejected fairness in <strong>{(rejectRate * 100).toFixed(1)}%</strong> of 1000 experiments.</span>
			{/if}
		</div>
	</Plotly>
</div>

<style>
	.demo :global(.plot) {
		margin: 0.6rem 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.2rem;
		align-items: center;
		margin-top: 0.4rem;
		font-size: 0.9rem;
	}
	.verdict {
		font-weight: 600;
		color: var(--text-muted);
	}
	.verdict.reject {
		color: #e05d5d;
	}
	button {
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
</style>
