<!--
	@component
	Image compression with the SVD. A small greyscale picture (a 48×48 matrix) is rebuilt from
	its k largest singular values: A_k = σ1 u1 v1ᵀ + … + σk uk vkᵀ. Shows storage and error.
-->
<script>
	import { Plotly, Slider, colors } from '#components';
	import { fmt, svd } from './spaces-linalg.js';

	const n = 48;
	/** A little scene: sky gradient, sun, hills, a house with a roof, door and window. */
	function scene() {
		const img = [];
		for (let i = 0; i < n; i++) {
			const row = [];
			for (let j = 0; j < n; j++) {
				const y = i / (n - 1); // 0 at top
				const x = j / (n - 1);
				let v = 0.55 + 0.4 * y; // sky, lighter near the horizon
				if ((x - 0.8) ** 2 + (y - 0.18) ** 2 < 0.01) v = 1; // sun
				const hill = 0.68 + 0.06 * Math.sin(6 * x);
				if (y > hill) v = 0.35 + 0.1 * Math.sin(25 * x + 9 * y); // ground with texture
				// house body
				if (x > 0.2 && x < 0.55 && y > 0.5 && y < 0.82) v = 0.85;
				// roof: triangle above the body
				if (y > 0.3 && y <= 0.5 && Math.abs(x - 0.375) < (y - 0.3) * 1.0) v = 0.15;
				// door and window
				if (x > 0.32 && x < 0.42 && y > 0.64 && y < 0.82) v = 0.25;
				if (x > 0.44 && x < 0.52 && y > 0.56 && y < 0.63) v = 0.45;
				if (x > 0.24 && x < 0.3 && y > 0.56 && y < 0.63) v = 0.45;
				row.push(Math.max(0, Math.min(1, v)));
			}
			img.push(row);
		}
		return img;
	}
	const A = scene();
	const { U, S, V } = svd(A);
	// the tiniest singular values are rounding noise; show the first 30 on the chart
	const shown = S.slice(0, 30).map((x) => Math.max(x, 1e-3));
	const total = S.reduce((t, x) => t + x * x, 0);

	let k = $state(3);

	const Ak = $derived(A.map((_, i) => A[0].map((_, j) => {
		let sum = 0;
		for (let r = 0; r < k; r++) sum += S[r] * U[i][r] * V[j][r];
		return sum;
	})));
	const relErr = $derived(Math.sqrt(S.slice(k).reduce((t, x) => t + x * x, 0) / total));
	const stored = $derived(k * (2 * n + 1));

	const grey = [
		[0, '#000000'],
		[1, '#ffffff']
	];
	const data = $derived([
		{ type: 'heatmap', z: A, colorscale: grey, zmin: 0, zmax: 1, showscale: false, xaxis: 'x', yaxis: 'y', hoverinfo: 'skip' },
		{ type: 'heatmap', z: Ak, colorscale: grey, zmin: 0, zmax: 1, showscale: false, xaxis: 'x2', yaxis: 'y2', hoverinfo: 'skip' },
		{
			type: 'bar',
			x: shown.map((_, i) => i + 1),
			y: shown,
			marker: { color: shown.map((_, i) => (i < k ? colors.blue : '#c9cfd8')) },
			xaxis: 'x3',
			yaxis: 'y3',
			hovertemplate: 'σ%{x} = %{y:.2f}<extra></extra>'
		}
	]);
	const square = { showticklabels: false, showgrid: false, zeroline: false };
	const layout = $derived({
		showlegend: false,
		margin: { l: 10, r: 10, t: 30, b: 35 },
		xaxis: { ...square, domain: [0, 0.3] },
		yaxis: { ...square, autorange: 'reversed', scaleanchor: 'x' },
		xaxis2: { ...square, domain: [0.34, 0.64] },
		yaxis2: { ...square, autorange: 'reversed', scaleanchor: 'x2' },
		xaxis3: { domain: [0.72, 1], title: { text: 'i' } },
		yaxis3: { type: 'log', anchor: 'x3', title: { text: 'σᵢ (log scale)' } },
		annotations: [
			{ text: 'original (48 × 48, rank 25)', x: 0.15, y: 1.07, xref: 'paper', yref: 'paper', showarrow: false },
			{ text: `rank-${k} approximation`, x: 0.49, y: 1.07, xref: 'paper', yref: 'paper', showarrow: false },
			{ text: 'singular values', x: 0.86, y: 1.07, xref: 'paper', yref: 'paper', showarrow: false }
		]
	});
</script>

<Plotly {data} {layout} height={300} caption="Each extra term σᵢuᵢvᵢᵀ adds one 'layer' of detail. Blue bars: the singular values that are kept.">
	<Slider label="rank k" bind:value={k} min={1} max={n} step={1} />
	<p class="readout">
		Stored numbers: k·(m + n + 1) = {stored} instead of {n * n} ({fmt((100 * stored) / (n * n), 1)}%). Relative error: {fmt(100 * relErr, 1)}%.
		Share of "energy" σ₁² + … + σ<sub>k</sub>² kept: {fmt(100 * (1 - relErr * relErr), 2)}%.
	</p>
</Plotly>

<style>
	.readout {
		margin: 0.3rem 0 0;
		font-size: 0.9rem;
	}
</style>
