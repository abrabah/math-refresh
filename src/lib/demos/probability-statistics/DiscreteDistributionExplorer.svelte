<!--
	@component
	Explore the binomial, geometric and Poisson distributions: parameter sliders,
	the pmf as bars, the cumulative probability P(X ≤ k) highlighted, mean and
	variance, and (for the binomial) an optional Poisson approximation overlay.

	<DiscreteDistributionExplorer initial="poisson" />
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { binomPmf, geomPmf, poissonPmf, range, fmt } from './describe-prob-math.js';

	let { initial = 'binomial' } = $props();
	/** @type {'binomial' | 'geometric' | 'poisson'} */
	let dist = $state(/** @type {any} */ (untrack(() => initial)));

	let n = $state(20);
	let p = $state(0.3);
	let lambda = $state(3);
	let k = $state(5);
	let overlay = $state(false);

	const xs = $derived.by(() => {
		if (dist === 'binomial') return range(0, n);
		if (dist === 'geometric') return range(1, Math.min(150, Math.max(12, Math.ceil(Math.log(0.002) / Math.log(1 - p)))));
		return range(0, Math.max(10, Math.ceil(lambda + 5 * Math.sqrt(lambda) + 2)));
	});
	/** @param {number} x */
	const pmf = (x) => (dist === 'binomial' ? binomPmf(x, n, p) : dist === 'geometric' ? geomPmf(x, p) : poissonPmf(x, lambda));
	const ys = $derived(xs.map(pmf));
	const kk = $derived(Math.min(k, xs[xs.length - 1]));
	const cdf = $derived(ys.reduce((s, y, i) => (xs[i] <= kk ? s + y : s), 0));
	const pk = $derived(pmf(kk));

	const stats = $derived(
		dist === 'binomial'
			? { mean: n * p, var: n * p * (1 - p), name: `X \\sim \\text{Bin}(${n},\\ ${fmt(p, 2)})` }
			: dist === 'geometric'
				? { mean: 1 / p, var: (1 - p) / (p * p), name: `X \\sim \\text{Geom}(${fmt(p, 2)})` }
				: { mean: lambda, var: lambda, name: `X \\sim \\text{Poisson}(${fmt(lambda, 2)})` }
	);

	const data = $derived([
		{
			type: 'bar',
			x: xs,
			y: ys,
			marker: { color: xs.map((x) => (x <= kk ? colors.blue : '#c3cad6')) },
			name: 'pmf',
			hovertemplate: 'P(X = %{x}) = %{y:.4f}<extra></extra>'
		},
		...(dist === 'binomial' && overlay
			? [
					{
						type: 'scatter',
						mode: 'lines+markers',
						x: xs,
						y: xs.map((x) => poissonPmf(x, n * p)),
						name: `Poisson(${fmt(n * p, 2)})`,
						line: { color: colors.red, width: 1.5 },
						marker: { color: colors.red, size: 6 },
						hovertemplate: 'Poisson: %{y:.4f}<extra></extra>'
					}
				]
			: [])
	]);
	const layout = $derived({
		showlegend: dist === 'binomial' && overlay,
		legend: { x: 1, xanchor: 'right', y: 1 },
		bargap: 0.15,
		xaxis: { title: { text: 'x' } },
		yaxis: { title: { text: 'P(X = x)' } },
		shapes: [{ type: 'line', x0: stats.mean, x1: stats.mean, y0: 0, y1: 1, yref: 'paper', line: { color: colors.red, dash: 'dash', width: 1.5 } }],
		annotations: [{ x: stats.mean, y: 1, yref: 'paper', text: 'mean', showarrow: false, xanchor: 'left', font: { color: colors.red } }]
	});

	/** @param {Event} e */
	function choose(e) {
		dist = /** @type {any} */ (/** @type {HTMLSelectElement} */ (e.currentTarget).value);
	}
</script>

<Plotly {data} {layout} height={320} caption="Blue bars make up P(X ≤ k). The dashed line marks the mean.">
	<div class="row">
		<select value={dist} onchange={choose} aria-label="distribution">
			<option value="binomial">Binomial</option>
			<option value="geometric">Geometric</option>
			<option value="poisson">Poisson</option>
		</select>
		<Tex math={stats.name} />
		{#if dist === 'binomial'}
			<label class="check"><input type="checkbox" bind:checked={overlay} /> overlay Poisson(np)</label>
		{/if}
	</div>
	{#if dist === 'binomial'}
		<Slider label="trials n" bind:value={n} min={1} max={100} step={1} digits={0} />
	{/if}
	{#if dist !== 'poisson'}
		<Slider label="success prob. p" bind:value={p} min={0.01} max={0.99} step={0.01} digits={2} />
	{:else}
		<Slider tex label="\lambda" bind:value={lambda} min={0.1} max={25} step={0.1} digits={1} />
	{/if}
	<Slider label="k" bind:value={k} min={0} max={xs[xs.length - 1]} step={1} digits={0} />
	<div class="row readout">
		<Tex math={`P(X = ${kk}) = ${fmt(pk, 4)}`} />
		<Tex math={`P(X \\le ${kk}) = ${fmt(cdf, 4)}`} />
		<Tex math={`E[X] = ${fmt(stats.mean, 3)}`} />
		<Tex math={`\\operatorname{Var}(X) = ${fmt(stats.var, 3)}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		margin: 0.3rem 0;
		font-size: 0.92rem;
	}
	select {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
	}
	.check {
		font-family: var(--font-ui);
		font-size: 0.88rem;
	}
</style>
