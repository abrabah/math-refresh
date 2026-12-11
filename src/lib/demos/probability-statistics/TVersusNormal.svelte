<!--
	@component
	The t distribution against the standard normal as the degrees of freedom change.
	Shows the 95% critical values t* and z* = 1.96, and how much probability the t
	distribution puts beyond ±1.96.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';
	import { normalPdf, tPdf, tCdf, tQuantile, linspace } from './stats-inference.js';

	let df = $state(3);

	const xs = linspace(-5, 5, 401);
	const tStar = $derived(tQuantile(0.975, df));
	const beyond = $derived(2 * (1 - tCdf(1.96, df)));

	/** One shaded tail (left: sign = -1, right: sign = 1). */
	const tail = (/** @type {number} */ sign) => ({
		type: 'scatter',
		mode: 'lines',
		x: xs,
		y: xs.map((x) => (sign * x >= tStar ? tPdf(x, df) : null)),
		fill: 'tozeroy',
		fillcolor: 'rgba(224, 93, 93, 0.25)',
		line: { width: 0 },
		hoverinfo: 'skip',
		showlegend: false
	});

	const data = $derived([
		tail(-1),
		tail(1),
		{ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => normalPdf(x)), name: 'standard normal', line: { color: colors.ink, width: 2, dash: 'dash' } },
		{ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => tPdf(x, df)), name: `t, ${df} df`, line: { color: colors.red, width: 2.5 } },
		{ type: 'scatter', mode: 'lines', x: [-tStar, -tStar, null, tStar, tStar], y: [0, 0.42, null, 0, 0.42], name: 't* (95%)', line: { color: colors.red, width: 1.5, dash: 'dot' } },
		{ type: 'scatter', mode: 'lines', x: [-1.96, -1.96, null, 1.96, 1.96], y: [0, 0.42, null, 0, 0.42], name: 'z* = 1.96', line: { color: colors.ink, width: 1, dash: 'dot' } }
	]);
	const layout = {
		xaxis: { title: { text: 'value' }, range: [-5, 5] },
		yaxis: { title: { text: 'density' }, range: [0, 0.43] },
		legend: { orientation: 'h', y: -0.25 }
	};
</script>

<Plotly {data} {layout} height={340} caption="With few degrees of freedom, the t distribution has heavier tails, so its 95% critical value is further out than 1.96.">
	<Slider label="degrees of freedom" bind:value={df} min={1} max={60} step={1} />
	<div class="readout">
		<Tex math={`t^*_{${df}} = ${tStar.toFixed(3)}\\ \\text{(vs } z^* = 1.960)`} />
		<Tex math={`P(|T| \\ge 1.96) = ${beyond.toFixed(3)}\\ \\text{(vs } 0.050)`} />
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
