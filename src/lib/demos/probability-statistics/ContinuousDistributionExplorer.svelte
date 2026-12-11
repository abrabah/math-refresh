<!--
	@component
	Uniform and exponential distributions side by side as pdf and cdf.
	Drag the bounds: the shaded area under the pdf equals the jump F(b) − F(a)
	in the cdf. Optionally overlay a histogram of 1000 random samples.
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { fmt } from './describe-prob-math.js';

	let { initial = 'uniform' } = $props();
	/** @type {'uniform' | 'exponential'} */
	let dist = $state(/** @type {any} */ (untrack(() => initial)));

	const XMAX = 12;
	let a = $state(0);
	let b = $state(10);
	let lambda = $state(0.5);
	let lo = $state(2);
	let hi = $state(5);

	const L = $derived(Math.min(lo, hi));
	const H = $derived(Math.max(lo, hi));

	/** @param {number} x */
	const pdf = (x) => (dist === 'uniform' ? (x >= a && x <= b ? 1 / (b - a) : 0) : x >= 0 ? lambda * Math.exp(-lambda * x) : 0);
	/** @param {number} x */
	const cdf = (x) => (dist === 'uniform' ? Math.min(1, Math.max(0, (x - a) / (b - a))) : x <= 0 ? 0 : 1 - Math.exp(-lambda * x));

	const grid = Array.from({ length: 601 }, (_, i) => (i * XMAX) / 600);
	// the uniform pdf is a step function: draw its corners exactly
	const xs = $derived(dist === 'uniform' ? [0, a, a, b, b, XMAX] : grid);
	const ys = $derived(dist === 'uniform' ? [0, 0, 1 / (b - a), 1 / (b - a), 0, 0] : grid.map(pdf));
	const shadeX = $derived([L, ...grid.filter((x) => x > L && x < H), H]);
	const prob = $derived(cdf(H) - cdf(L));
	const stats = $derived(
		dist === 'uniform'
			? { mean: (a + b) / 2, sd: (b - a) / Math.sqrt(12), name: `X \\sim U(${fmt(a, 1)},\\ ${fmt(b, 1)})` }
			: { mean: 1 / lambda, sd: 1 / lambda, name: `X \\sim \\text{Exp}(${fmt(lambda, 2)})` }
	);
	const key = $derived(`${dist}|${a}|${b}|${lambda}`);

	/** @type {{ key: string, values: number[] } | null} */
	let samples = $state(null);
	function draw() {
		const values = Array.from({ length: 1000 }, () => {
			const u = Math.random();
			return dist === 'uniform' ? a + (b - a) * u : -Math.log(1 - u) / lambda;
		});
		samples = { key, values };
	}
	const showSamples = $derived(samples !== null && samples.key === key);

	const pdfData = $derived([
		...(showSamples && samples
			? [
					{
						type: 'histogram',
						x: samples.values,
						histnorm: 'probability density',
						xbins: { start: 0, end: Math.max(XMAX, ...samples.values), size: 0.5 },
						marker: { color: colors.gray, opacity: 0.35 },
						hoverinfo: 'skip'
					}
				]
			: []),
		{ type: 'scatter', mode: 'lines', x: shadeX, y: shadeX.map(pdf), fill: 'tozeroy', fillcolor: 'rgba(212,160,23,0.4)', line: { width: 0 }, hoverinfo: 'skip' },
		{ type: 'scatter', mode: 'lines', x: xs, y: ys, line: { color: colors.blue, width: 3 }, hovertemplate: 'f(%{x:.2f}) = %{y:.3f}<extra></extra>' }
	]);
	const ymax = $derived(dist === 'uniform' ? 1.3 / (b - a) : lambda * 1.15);
	const pdfLayout = $derived({
		showlegend: false,
		bargap: 0,
		xaxis: { title: { text: 'x' }, range: [0, XMAX] },
		yaxis: { title: { text: 'density f(x)' }, range: [0, ymax] },
		margin: { l: 55, r: 15, t: 15, b: 45 }
	});

	const cdfData = $derived([
		{ type: 'scatter', mode: 'lines', x: grid, y: grid.map(cdf), line: { color: colors.purple, width: 3 }, hovertemplate: 'F(%{x:.2f}) = %{y:.3f}<extra></extra>' },
		{ type: 'scatter', mode: 'markers', x: [L, H], y: [cdf(L), cdf(H)], marker: { color: colors.red, size: 10 }, hoverinfo: 'skip' },
		{ type: 'scatter', mode: 'lines', x: [H, H], y: [cdf(L), cdf(H)], line: { color: colors.gold, width: 6 }, hoverinfo: 'skip' }
	]);
	const cdfLayout = $derived({
		showlegend: false,
		xaxis: { title: { text: 'x' }, range: [0, XMAX] },
		yaxis: { title: { text: 'F(x) = P(X ≤ x)' }, range: [0, 1.05] },
		margin: { l: 55, r: 15, t: 15, b: 45 },
		shapes: [
			{ type: 'line', x0: 0, x1: L, y0: cdf(L), y1: cdf(L), line: { color: colors.gray, dash: 'dot', width: 1 } },
			{ type: 'line', x0: 0, x1: H, y0: cdf(H), y1: cdf(H), line: { color: colors.gray, dash: 'dot', width: 1 } }
		]
	});

	/** @param {Event} e */
	function choose(e) {
		dist = /** @type {any} */ (/** @type {HTMLSelectElement} */ (e.currentTarget).value);
	}
</script>

<div class="wrap">
	<div class="row">
		<select value={dist} onchange={choose} aria-label="distribution">
			<option value="uniform">Uniform</option>
			<option value="exponential">Exponential</option>
		</select>
		<Tex math={stats.name} />
		<Tex math={`E[X] = ${fmt(stats.mean, 3)},\\ \\sigma = ${fmt(stats.sd, 3)}`} />
	</div>
	<div class="plots">
		<Plotly data={pdfData} layout={pdfLayout} height={280} caption="pdf: the shaded area is the probability." />
		<Plotly data={cdfData} layout={cdfLayout} height={280} caption="cdf: the gold jump F(b) − F(a) is the same probability." />
	</div>
	<div class="controls">
		{#if dist === 'uniform'}
			<Slider tex label={'\\text{min } a'} bind:value={a} min={0} max={5} step={0.5} digits={1} />
			<Slider tex label={'\\text{max } b'} bind:value={b} min={5.5} max={12} step={0.5} digits={1} />
		{:else}
			<Slider tex label={'\\text{rate } \\lambda'} bind:value={lambda} min={0.1} max={2} step={0.05} digits={2} />
		{/if}
		<Slider tex label={'\\text{from}'} bind:value={lo} min={0} max={XMAX} step={0.1} digits={1} />
		<Slider tex label={'\\text{to}'} bind:value={hi} min={0} max={XMAX} step={0.1} digits={1} />
		<div class="row">
			<Tex math={`P(${fmt(L, 1)} \\le X \\le ${fmt(H, 1)}) = F(${fmt(H, 1)}) - F(${fmt(L, 1)}) = ${fmt(cdf(H), 4)} - ${fmt(cdf(L), 4)} = ${fmt(prob, 4)}`} />
		</div>
		<div class="row">
			<button onclick={draw}>Draw 1000 random values</button>
			{#if showSamples && samples}
				<span>
					Fraction of samples between {fmt(L, 1)} and {fmt(H, 1)}:
					<Tex math={fmt(samples.values.filter((v) => v >= L && v <= H).length / 1000, 3)} />
				</span>
			{/if}
		</div>
	</div>
</div>

<style>
	.wrap {
		margin: 1.5rem 0;
	}
	.plots {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 0 0.8rem;
	}
	.plots :global(figure) {
		margin: 0.4rem 0;
	}
	.controls {
		padding: 0.5rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		font-family: var(--font-ui);
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		margin: 0.3rem 0;
		font-size: 0.92rem;
		overflow-x: auto;
	}
	select,
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
</style>
