<!--
	@component
	A three-station bike-share Markov chain x_{k+1} = P x_k. Step it forward from different
	starting distributions and watch every start converge to the same steady state,
	the eigenvector of P for eigenvalue 1.
-->
<script>
	import { Plotly, Slider, Tex, series } from '#components';
	import { fmt, texMatrix, texVector } from './spaces-linalg.js';

	const P = [
		[0.8, 0.1, 0.2],
		[0.1, 0.7, 0.3],
		[0.1, 0.2, 0.5]
	];
	const steady = [9 / 22, 8 / 22, 5 / 22];
	const names = ['Station A', 'Station B', 'Station C'];
	const starts = {
		'All at A': [1, 0, 0],
		'All at B': [0, 1, 0],
		'All at C': [0, 0, 1],
		'Evenly spread': [1 / 3, 1 / 3, 1 / 3]
	};
	const N = 25;

	/** @type {keyof typeof starts} */
	let start = $state('All at C');
	let k = $state(0);

	const history = $derived.by(() => {
		const out = [starts[start]];
		for (let i = 0; i < N; i++) {
			const x = out[i];
			out.push(P.map((row) => row[0] * x[0] + row[1] * x[1] + row[2] * x[2]));
		}
		return out;
	});
	const xk = $derived(history[k]);
	const steps = Array.from({ length: N + 1 }, (_, i) => i);

	const data = $derived(
		names.flatMap((name, s) => [
			{
				type: 'scatter',
				mode: 'lines',
				x: steps,
				y: history.map((h) => h[s]),
				line: { color: series[s], width: 1.5 },
				opacity: 0.25,
				hoverinfo: 'skip',
				showlegend: false
			},
			{
				type: 'scatter',
				mode: 'lines+markers',
				x: steps.slice(0, k + 1),
				y: history.slice(0, k + 1).map((h) => h[s]),
				line: { color: series[s], width: 3 },
				marker: { size: 6 },
				name
			},
			{
				type: 'scatter',
				mode: 'lines',
				x: [0, N],
				y: [steady[s], steady[s]],
				line: { color: series[s], width: 1.5, dash: 'dash' },
				hoverinfo: 'skip',
				showlegend: false
			}
		])
	);
	const layout = {
		xaxis: { title: { text: 'step k' }, range: [-0.5, N + 0.5] },
		yaxis: { title: { text: 'fraction of bikes' }, range: [0, 1.02] },
		legend: { orientation: 'h', y: 1.12 }
	};
</script>

<Plotly {data} {layout} height={340} caption="Solid: the distribution so far. Dashed: the steady state, the eigenvector of P with eigenvalue 1.">
	<div class="row">
		<span>Start:</span>
		{#each Object.keys(starts) as s (s)}
			<label><input type="radio" bind:group={start} value={s} /> {s}</label>
		{/each}
	</div>
	<Slider label="step k" bind:value={k} min={0} max={N} step={1} />
	<div class="row">
		<button class="btn small primary" onclick={() => (k = Math.min(N, k + 1))}>Step forward</button>
		<button class="btn small ghost" onclick={() => (k = 0)}>Reset</button>
	</div>
	<div class="readout">
		<Tex math={`\\mathbf{x}_{${k}} = P^{${k}}\\mathbf{x}_0 = ${texVector(xk, 3)}`} />
		<Tex math={`P = ${texMatrix(P, 1)}`} />
		<Tex math={`\\mathbf{q} = \\tfrac{1}{22}\\begin{bmatrix} 9 \\\\ 8 \\\\ 5 \\end{bmatrix} \\approx ${texVector(steady, 3)}`} />
	</div>
	<p class="note">Distance from steady state: {fmt(Math.hypot(...xk.map((v, i) => v - steady[i])), 4)}</p>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1rem;
		margin: 0.3rem 0;
		font-size: 0.9rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.note {
		margin: 0.3rem 0 0;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
</style>
