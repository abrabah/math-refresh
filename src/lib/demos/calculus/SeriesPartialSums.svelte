<!--
	@component
	Terms of a series as bars and its partial sums as a line. Pick a series and the number of
	terms N, and watch the partial sums settle down (converge) or keep going (diverge).
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	let { initial = 'geom' } = $props();

	/** @typedef {{ id: string, label: string, tex: string, term: (n: number, r: number) => number, start: number, sum: (r: number) => number | null, sumTex: (r: number) => string }} Series */
	/** @type {Series[]} */
	const options = [
		{
			id: 'geom',
			label: 'Geometric: sum of r^n',
			tex: '\\sum_{n=0}^{\\infty} r^n',
			term: (n, r) => r ** n,
			start: 0,
			sum: (r) => (Math.abs(r) < 1 ? 1 / (1 - r) : null),
			sumTex: (r) => (Math.abs(r) < 1 ? `\\frac{1}{1-r} = ${(1 / (1 - r)).toFixed(4)}` : '\\text{diverges } (\\lvert r\\rvert \\ge 1)')
		},
		{
			id: 'harm',
			label: 'Harmonic: sum of 1/n',
			tex: '\\sum_{n=1}^{\\infty} \\frac{1}{n}',
			term: (n) => 1 / n,
			start: 1,
			sum: () => null,
			sumTex: () => '\\text{diverges (slowly!)}'
		},
		{
			id: 'p2',
			label: 'Sum of 1/n²',
			tex: '\\sum_{n=1}^{\\infty} \\frac{1}{n^2}',
			term: (n) => 1 / n ** 2,
			start: 1,
			sum: () => Math.PI ** 2 / 6,
			sumTex: () => '\\frac{\\pi^2}{6} \\approx 1.6449'
		},
		{
			id: 'tele',
			label: 'Telescoping: sum of 1/(n(n+1))',
			tex: '\\sum_{n=1}^{\\infty} \\frac{1}{n(n+1)}',
			term: (n) => 1 / (n * (n + 1)),
			start: 1,
			sum: () => 1,
			sumTex: () => '1'
		},
		{
			id: 'altharm',
			label: 'Alternating harmonic',
			tex: '\\sum_{n=1}^{\\infty} \\frac{(-1)^{n+1}}{n}',
			term: (n) => (-1) ** (n + 1) / n,
			start: 1,
			sum: () => Math.LN2,
			sumTex: () => '\\ln 2 \\approx 0.6931'
		},
		{
			id: 'grandi',
			label: '1 − 1 + 1 − 1 + …',
			tex: '\\sum_{n=0}^{\\infty} (-1)^n',
			term: (n) => (-1) ** n,
			start: 0,
			sum: () => null,
			sumTex: () => '\\text{diverges (partial sums flip between 1 and 0)}'
		}
	];

	let choice = $state(initial);
	let N = $state(10);
	let r = $state(0.5);

	const s = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const ns = $derived(Array.from({ length: N }, (_, i) => i + s.start));
	const terms = $derived(ns.map((n) => s.term(n, r)));
	const partial = $derived(terms.reduce((/** @type {number[]} */ acc, t) => [...acc, (acc.at(-1) ?? 0) + t], []));
	const limit = $derived(s.sum(r));

	const data = $derived([
		{ type: 'bar', x: ns, y: terms, name: 'term a_n', marker: { color: colors.blue, opacity: 0.55 } },
		{ type: 'scatter', mode: 'lines+markers', x: ns, y: partial, name: 'partial sum S_N', line: { color: colors.red, width: 2 }, marker: { size: 5 } }
	]);

	const layout = $derived({
		legend: { orientation: 'h', y: 1.12 },
		xaxis: { title: { text: 'n' } },
		yaxis: { zeroline: true },
		shapes: limit === null ? [] : [{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: limit, y1: limit, line: { color: colors.green, dash: 'dash', width: 1.5 } }]
	});
</script>

<Plotly {data} {layout} height={340} caption="Bars: the terms. Red line: the running total (partial sums). Dashed green: the sum of the series, when it exists.">
	<div class="row">
		<label>
			Series:
			<select bind:value={choice}>
				{#each options as o (o.id)}
					<option value={o.id}>{o.label}</option>
				{/each}
			</select>
		</label>
		<Tex math={s.tex} />
	</div>
	<Slider label="N (terms)" bind:value={N} min={1} max={60} step={1} />
	{#if s.id === 'geom'}
		<Slider label="r" tex bind:value={r} min={-1.2} max={1.2} step={0.05} />
	{/if}
	<div class="row">
		<Tex math={`S_{${N}} = ${partial.at(-1)?.toFixed(5)}`} />
		<span class="sum"><Tex math={`\\text{Sum: } ${s.sumTex(r)}`} /></span>
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
	.sum {
		color: #2a9d8f;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
