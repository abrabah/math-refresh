<!--
	@component
	The standard normal null distribution with an adjustable observed z statistic.
	Shades the p-value (one- or two-sided) and the rejection region for a chosen α.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';
	import { normalPdf, normalCdf, normalQuantile, linspace } from './stats-inference.js';

	let { startZ = 2.2 } = $props();

	let z = $state(startZ);
	let tails = $state('two');
	let alpha = $state(0.05);

	const xs = linspace(-4, 4, 401);
	const pValue = $derived(tails === 'two' ? 2 * (1 - normalCdf(Math.abs(z))) : tails === 'upper' ? 1 - normalCdf(z) : normalCdf(z));
	const crit = $derived(tails === 'two' ? normalQuantile(1 - alpha / 2) : normalQuantile(1 - alpha));
	const reject = $derived(pValue <= alpha);

	/** Area trace for the region where `inside(x)` holds. */
	function area(/** @type {(x: number) => boolean} */ inside, /** @type {string} */ color, /** @type {string} */ name) {
		return {
			type: 'scatter',
			mode: 'lines',
			x: xs,
			y: xs.map((x) => (inside(x) ? normalPdf(x) : null)),
			fill: 'tozeroy',
			fillcolor: color,
			line: { width: 0 },
			name,
			hoverinfo: 'skip',
			connectgaps: false
		};
	}

	const inPValue = $derived(
		tails === 'two' ? (/** @type {number} */ x) => Math.abs(x) >= Math.abs(z) : tails === 'upper' ? (/** @type {number} */ x) => x >= z : (/** @type {number} */ x) => x <= z
	);
	const inReject = $derived(tails === 'two' ? (/** @type {number} */ x) => Math.abs(x) >= crit : tails === 'upper' ? (/** @type {number} */ x) => x >= crit : (/** @type {number} */ x) => x <= -crit);

	// the two-sided regions are split in two pieces, so draw each tail separately
	const data = $derived.by(() => {
		const traces = [];
		const leftRight = tails === 'two' ? [(/** @type {number} */ x) => x < 0, (/** @type {number} */ x) => x > 0] : [() => true];
		for (const side of leftRight) {
			traces.push(area((x) => side(x) && inReject(x), 'rgba(224, 93, 93, 0.18)', 'rejection region (area α)'));
			traces.push(area((x) => side(x) && inPValue(x), 'rgba(61, 125, 216, 0.5)', 'p-value'));
		}
		traces.forEach((t, i) => (t.showlegend = i < 2));
		traces.push({ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => normalPdf(x)), line: { color: colors.ink, width: 2 }, name: 'null distribution', showlegend: false });
		traces.push({ type: 'scatter', mode: 'lines', x: [z, z], y: [0, 0.42], line: { color: colors.blue, width: 2.5 }, name: 'observed z', showlegend: true });
		return traces;
	});
	const layout = {
		xaxis: { title: { text: 'test statistic z (if H₀ is true)' }, range: [-4, 4] },
		yaxis: { title: { text: 'density' }, range: [0, 0.45] },
		legend: { orientation: 'h', y: -0.25 }
	};
</script>

<Plotly {data} {layout} height={340} caption="Blue: the p-value, the chance of a result at least this extreme if H₀ is true. Pink: the rejection region, of total area α.">
	<div class="row">
		<span>Alternative:</span>
		<label><input type="radio" bind:group={tails} value="two" /> two-sided (≠)</label>
		<label><input type="radio" bind:group={tails} value="upper" /> upper (&gt;)</label>
		<label><input type="radio" bind:group={tails} value="lower" /> lower (&lt;)</label>
	</div>
	<Slider label="observed z" bind:value={z} min={-4} max={4} step={0.01} digits={2} />
	<Slider label="\alpha" tex bind:value={alpha} min={0.01} max={0.2} step={0.01} digits={2} />
	<div class="readout">
		<Tex math={`p\\text{-value} = ${pValue < 0.0001 ? pValue.toExponential(1) : pValue.toFixed(4)}`} />
		<span class:reject>{reject ? `p ≤ α: reject H₀ at level ${alpha.toFixed(2)}` : `p > α: do not reject H₀ at level ${alpha.toFixed(2)}`}</span>
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		font-size: 0.9rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
	.reject {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
