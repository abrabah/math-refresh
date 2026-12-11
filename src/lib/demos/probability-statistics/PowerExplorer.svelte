<!--
	@component
	Power of a one-sided z-test. Shows the distribution of the test statistic under
	H₀ (centred at 0) and under H₁ (centred at d·√n), the critical value, and the
	areas α (type I error), β (type II error) and power = 1 − β.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';
	import { normalPdf, normalCdf, normalQuantile, linspace } from './stats-inference.js';

	let d = $state(0.4);
	let n = $state(25);
	let alpha = $state(0.05);

	const shift = $derived(d * Math.sqrt(n));
	const crit = $derived(normalQuantile(1 - alpha));
	const power = $derived(1 - normalCdf(crit - shift));
	const xmax = $derived(Math.max(4, shift + 3.5));
	const xs = $derived(linspace(-3.5, xmax, 500));

	/** @param {number} centre @param {(x: number) => boolean} inside */
	function region(centre, inside, /** @type {string} */ fill, /** @type {string} */ name) {
		return {
			type: 'scatter',
			mode: 'lines',
			x: xs,
			y: xs.map((x) => (inside(x) ? normalPdf(x, centre) : null)),
			fill: 'tozeroy',
			fillcolor: fill,
			line: { width: 0 },
			name,
			hoverinfo: 'skip'
		};
	}

	const data = $derived([
		region(shift, (x) => x >= crit, 'rgba(42, 157, 143, 0.45)', 'power = 1 − β'),
		region(shift, (x) => x <= crit, 'rgba(244, 162, 97, 0.45)', 'β (type II error)'),
		region(0, (x) => x >= crit, 'rgba(224, 93, 93, 0.6)', 'α (type I error)'),
		{ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => normalPdf(x)), line: { color: colors.ink, width: 2 }, name: 'if H₀ true' },
		{ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => normalPdf(x, shift)), line: { color: colors.green, width: 2, dash: 'dash' }, name: 'if H₁ true' },
		{ type: 'scatter', mode: 'lines', x: [crit, crit], y: [0, 0.45], line: { color: colors.red, width: 1.5, dash: 'dot' }, name: 'critical value', showlegend: false }
	]);
	const layout = $derived({
		xaxis: { title: { text: 'test statistic z' }, range: [-3.5, xmax] },
		yaxis: { title: { text: 'density' }, range: [0, 0.45] },
		legend: { orientation: 'h', y: -0.25 }
	});
</script>

<Plotly {data} {layout} height={360} caption="Reject H₀ when z lands right of the dotted line. Red: false alarms when H₀ is true. Green: detections when the effect is real.">
	<Slider label="effect size d" bind:value={d} min={0} max={1.5} step={0.05} digits={2} />
	<Slider label="sample size n" bind:value={n} min={2} max={200} step={1} />
	<Slider label="\alpha" tex bind:value={alpha} min={0.005} max={0.2} step={0.005} digits={3} />
	<div class="readout">
		<Tex math={`z^* = ${crit.toFixed(3)}`} />
		<Tex math={`\\text{shift } d\\sqrt n = ${shift.toFixed(2)}`} />
		<Tex math={`\\beta = ${(1 - power).toFixed(3)}`} />
		<strong><Tex math={`\\text{power} = ${power.toFixed(3)}`} /></strong>
	</div>
</Plotly>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
</style>
