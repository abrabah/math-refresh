<!--
	@component
	A die you can load: set the weight of each face, see its probability mass
	function, the expected value as the balance point and the ±1 SD band.
	Then roll it many times and watch the running average approach E[X].
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';
	import { fmt, range } from './describe-prob-math.js';

	const faces = range(1, 6);
	let w = $state([1, 1, 1, 1, 1, 1]);

	const total = $derived(w.reduce((a, b) => a + b, 0));
	const probs = $derived(w.map((x) => (total ? x / total : 0)));
	const ex = $derived(faces.reduce((s, x, i) => s + x * probs[i], 0));
	const ex2 = $derived(faces.reduce((s, x, i) => s + x * x * probs[i], 0));
	const vr = $derived(Math.max(0, ex2 - ex * ex));
	const sd = $derived(Math.sqrt(vr));

	/** @type {number[]} */
	let running = $state([]);
	/** @param {number} n */
	function roll(n) {
		if (!total) return;
		const out = [...running];
		let sum = out.length ? out[out.length - 1] * out.length : 0;
		for (let i = 0; i < n; i++) {
			let u = Math.random();
			let face = 6;
			for (let j = 0; j < 6; j++) {
				u -= probs[j];
				if (u < 0) {
					face = j + 1;
					break;
				}
			}
			sum += face;
			out.push(sum / (out.length + 1));
		}
		running = out;
	}
	/** @param {number[]} preset */
	function setWeights(preset) {
		w = preset;
	}
	// a different die means a new experiment: forget the old rolls
	$effect(() => {
		w.join();
		running = [];
	});

	const pmfData = $derived([
		{ type: 'bar', x: faces, y: probs, marker: { color: colors.blue }, width: 0.5, hovertemplate: 'P(X = %{x}) = %{y:.3f}<extra></extra>' },
		{ type: 'scatter', mode: 'markers', x: [ex], y: [0], marker: { symbol: 'triangle-up', size: 22, color: colors.red }, cliponaxis: false, hoverinfo: 'skip' }
	]);
	const pmfLayout = $derived({
		showlegend: false,
		xaxis: { title: { text: 'x (face)' }, range: [0.3, 6.7], dtick: 1 },
		yaxis: { title: { text: 'P(X = x)' }, range: [0, Math.max(0.35, ...probs) * 1.1] },
		shapes: [{ type: 'rect', x0: ex - sd, x1: ex + sd, y0: 0, y1: 1, yref: 'paper', fillcolor: colors.red, opacity: 0.08, line: { width: 0 } }],
		annotations: [{ x: ex, y: 1, yref: 'paper', text: `E[X] = ${fmt(ex, 3)}`, showarrow: false, font: { color: colors.red } }]
	});

	const runData = $derived([
		{ type: 'scatter', mode: 'lines', x: running.map((_, i) => i + 1), y: running, line: { color: colors.blue, width: 2 }, name: 'running average' },
		{ type: 'scatter', mode: 'lines', x: [1, Math.max(10, running.length)], y: [ex, ex], line: { color: colors.red, dash: 'dash' }, name: 'E[X]' }
	]);
	const runLayout = $derived({
		showlegend: false,
		xaxis: { title: { text: 'number of rolls' }, type: 'log' },
		yaxis: { title: { text: 'average so far' }, range: [1, 6] }
	});
</script>

<Plotly data={pmfData} layout={pmfLayout} height={280} caption="The pmf of your die. The triangle is the balance point E[X]; the shaded band is E[X] ± one standard deviation.">
	<div class="sliders">
		{#each faces as f, i (f)}
			<Slider label={`weight ${f}`} bind:value={w[i]} min={0} max={10} step={1} digits={0} />
		{/each}
	</div>
	<div class="row">
		<button onclick={() => setWeights([1, 1, 1, 1, 1, 1])}>Fair die</button>
		<button onclick={() => setWeights([1, 1, 1, 1, 1, 5])}>Loaded toward 6</button>
		<button onclick={() => setWeights([5, 0, 0, 0, 0, 5])}>Only 1s and 6s</button>
		<button onclick={() => setWeights([0, 0, 1, 1, 0, 0])}>Only 3s and 4s</button>
	</div>
	<div class="row">
		<Tex math={`E[X] = \\sum x\\,p(x) = ${fmt(ex, 3)}`} />
		<Tex math={`\\operatorname{Var}(X) = ${fmt(vr, 3)}`} />
		<Tex math={`\\sigma = ${fmt(sd, 3)}`} />
	</div>
</Plotly>

<Plotly data={runData} layout={runLayout} height={260} caption="Running average of the rolls (log scale on the horizontal axis). It wanders early on, then settles near E[X].">
	<div class="row">
		<button onclick={() => roll(10)}>Roll 10</button>
		<button onclick={() => roll(100)}>Roll 100</button>
		<button onclick={() => roll(1000)}>Roll 1000</button>
		<button onclick={() => (running = [])}>Clear</button>
		{#if running.length}
			<Tex math={`\\bar{x}_{${running.length}} = ${fmt(running[running.length - 1], 3)}`} />
		{/if}
	</div>
</Plotly>

<style>
	.sliders {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: 0 1.5rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1.5rem;
		margin: 0.4rem 0;
		font-size: 0.92rem;
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
</style>
