<!--
	@component
	Ratio test explorer: plots the ratios a_{n+1}/a_n (and the n-th roots of a_n) for a chosen series,
	next to the critical value 1. Below 1 means convergence, above 1 divergence, and a limit of
	exactly 1 means the test says nothing.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	/** log-factorial via summation (n is small here) @param {number} n */
	const lnFact = (n) => {
		let s = 0;
		for (let k = 2; k <= n; k++) s += Math.log(k);
		return s;
	};

	// each series is given by ln(a_n), so huge factorials do not overflow
	const options = [
		{ id: 'fact', label: '1/n!', tex: '\\sum \\frac{1}{n!}', lnA: (/** @type {number} */ n) => -lnFact(n), L: '0', verdict: 'converges' },
		{ id: 'pow-fact', label: '5^n/n!', tex: '\\sum \\frac{5^n}{n!}', lnA: (/** @type {number} */ n) => n * Math.log(5) - lnFact(n), L: '0', verdict: 'converges' },
		{ id: 'n-2n', label: 'n/2^n', tex: '\\sum \\frac{n}{2^n}', lnA: (/** @type {number} */ n) => Math.log(n) - n * Math.log(2), L: '\\tfrac12', verdict: 'converges' },
		{ id: 'n2-3n', label: 'n²/3^n', tex: '\\sum \\frac{n^2}{3^n}', lnA: (/** @type {number} */ n) => 2 * Math.log(n) - n * Math.log(3), L: '\\tfrac13', verdict: 'converges' },
		{ id: 'fact-nn', label: 'n!/n^n', tex: '\\sum \\frac{n!}{n^n}', lnA: (/** @type {number} */ n) => lnFact(n) - n * Math.log(n), L: '\\tfrac1e \\approx 0.368', verdict: 'converges' },
		{ id: '3n-n2', label: '3^n/n²', tex: '\\sum \\frac{3^n}{n^2}', lnA: (/** @type {number} */ n) => n * Math.log(3) - 2 * Math.log(n), L: '3', verdict: 'diverges' },
		{ id: 'harm', label: '1/n', tex: '\\sum \\frac{1}{n}', lnA: (/** @type {number} */ n) => -Math.log(n), L: '1', verdict: 'inconclusive (this one diverges)' },
		{ id: 'p2', label: '1/n²', tex: '\\sum \\frac{1}{n^2}', lnA: (/** @type {number} */ n) => -2 * Math.log(n), L: '1', verdict: 'inconclusive (this one converges)' }
	];

	let choice = $state('n-2n');
	let nmax = $state(30);

	const s = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const ns = $derived(Array.from({ length: nmax }, (_, i) => i + 1));
	const ratios = $derived(ns.map((n) => Math.exp(s.lnA(n + 1) - s.lnA(n))));
	const roots = $derived(ns.map((n) => Math.exp(s.lnA(n) / n)));

	const data = $derived([
		{ type: 'scatter', mode: 'lines+markers', x: ns, y: ratios, name: 'ratio a(n+1)/a(n)', line: { color: colors.blue }, marker: { size: 5 } },
		{ type: 'scatter', mode: 'lines+markers', x: ns, y: roots, name: 'root a(n)^(1/n)', line: { color: colors.purple, dash: 'dot' }, marker: { size: 4 } }
	]);

	const layout = $derived({
		legend: { orientation: 'h', y: 1.12 },
		xaxis: { title: { text: 'n' } },
		yaxis: { range: [0, Math.max(2, Math.min(4, Math.max(...ratios.slice(2)) * 1.1))] },
		shapes: [
			{ type: 'rect', xref: 'paper', x0: 0, x1: 1, y0: 0, y1: 1, fillcolor: colors.green, opacity: 0.08, line: { width: 0 } },
			{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: 1, y1: 1, line: { color: colors.red, width: 2 } }
		]
	});
</script>

<Plotly {data} {layout} height={330} caption="Ratios settling below the red line (in the green zone) mean convergence; above it, divergence; exactly at 1, the test is silent.">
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
	<Slider label="terms shown" bind:value={nmax} min={5} max={80} step={1} />
	<div class="row">
		<Tex math={`\\frac{a_{${nmax + 1}}}{a_{${nmax}}} \\approx ${ratios.at(-1)?.toFixed(4)}`} />
		<Tex math={`\\lim \\frac{a_{n+1}}{a_n} = ${s.L}`} />
		<strong>Verdict: {s.verdict}</strong>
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
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
