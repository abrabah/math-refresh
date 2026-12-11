<!--
	@component
	Three datasets, each fitted with a straight line: the scatter plot with the
	line (left) and the residual plot (right). Shows what a healthy residual plot
	looks like, and the tell-tale curve and fan shapes. Data are deterministic.
-->
<script>
	import { Plotly, colors } from '#components';
	import { leastSquares } from './stats-inference.js';

	// deterministic pseudo-random noise (same on server and browser)
	function noise(/** @type {number} */ n, seed = 7) {
		let s = seed;
		const out = [];
		for (let i = 0; i < n; i++) {
			// sum of uniforms is roughly normal
			let t = 0;
			for (let k = 0; k < 4; k++) {
				s = (s * 16807) % 2147483647;
				t += s / 2147483647 - 0.5;
			}
			out.push(t * 1.7);
		}
		return out;
	}

	const xs = Array.from({ length: 40 }, (_, i) => 0.5 + i * 0.25);
	const e = noise(xs.length);
	const datasets = {
		good: { label: 'straight line fits', y: xs.map((x, i) => 2 + 0.8 * x + 0.8 * e[i]) },
		curved: { label: 'curved relationship', y: xs.map((x, i) => 1 + 0.12 * (x - 1) ** 2 + 0.35 * e[i]) },
		fan: { label: 'spread grows with x', y: xs.map((x, i) => 2 + 0.8 * x + 0.28 * x * e[i]) }
	};
	/** @type {keyof typeof datasets} */
	let key = $state('good');

	const fit = $derived(leastSquares(xs, datasets[key].y));
	const resid = $derived(datasets[key].y.map((y, i) => y - fit.a - fit.b * xs[i]));

	const data = $derived([
		{ type: 'scatter', mode: 'markers', x: xs, y: datasets[key].y, marker: { color: colors.blue, size: 6 }, name: 'data' },
		{
			type: 'scatter',
			mode: 'lines',
			x: [0, 11],
			y: [fit.a, fit.a + 11 * fit.b],
			line: { color: colors.red, width: 2 },
			name: 'least-squares line'
		},
		{ type: 'scatter', mode: 'markers', x: xs, y: resid, xaxis: 'x2', yaxis: 'y2', marker: { color: colors.purple, size: 6 }, name: 'residuals' },
		{ type: 'scatter', mode: 'lines', x: [0, 11], y: [0, 0], xaxis: 'x2', yaxis: 'y2', line: { color: colors.gray, dash: 'dash' }, showlegend: false }
	]);
	const layout = $derived({
		xaxis: { title: { text: 'x' }, domain: [0, 0.46], range: [0, 11] },
		yaxis: { title: { text: 'y' } },
		xaxis2: { title: { text: 'x' }, domain: [0.56, 1], range: [0, 11], anchor: 'y2' },
		yaxis2: { title: { text: 'residual' }, anchor: 'x2', zeroline: false },
		legend: { orientation: 'h', y: -0.25 },
		annotations: [
			{ text: `R² = ${fit.r2.toFixed(2)}`, x: 0.02, y: 0.98, xref: 'paper', yref: 'paper', showarrow: false, xanchor: 'left' }
		]
	});
</script>

<Plotly {data} {layout} height={360} caption="Left: data and fitted line. Right: residuals against x. A good fit leaves a shapeless band around zero.">
	<div class="row">
		{#each Object.entries(datasets) as [k, d] (k)}
			<label><input type="radio" bind:group={key} value={k} /> {d.label}</label>
		{/each}
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.9rem;
	}
</style>
