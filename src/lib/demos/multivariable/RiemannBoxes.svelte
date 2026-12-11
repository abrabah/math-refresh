<!--
	@component
	A double Riemann sum: the rectangle is cut into n × n small squares, and over each one
	we stand a box whose height is f at a sample point. Increase n and the total volume of
	the boxes approaches the double integral.
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { gridSample, scene3d, fmt } from './helpers.js';

	const presets = [
		{ label: 'Dome', tex: 'f(x,y) = 4 - \\tfrac12 x^2 - \\tfrac12 y^2', f: (x, y) => 4 - x * x / 2 - y * y / 2, exact: 32 / 3, exactTex: '\\tfrac{32}{3}' },
		{ label: 'Twisted plane', tex: 'f(x,y) = 1 + xy', f: (x, y) => 1 + x * y, exact: 8, exactTex: '8' }
	];
	const samples = [
		{ label: 'Midpoint', dx: 0.5, dy: 0.5 },
		{ label: 'Lower-left corner', dx: 0, dy: 0 },
		{ label: 'Upper-right corner', dx: 1, dy: 1 }
	];

	let choice = $state(0);
	let sample = $state(0);
	let n = $state(4);
	let showSurface = $state(true);
	const p = $derived(presets[choice]);

	// R = [0, 2] × [0, 2]
	const result = $derived.by(() => {
		const h = 2 / n;
		const s = samples[sample];
		/** @type {number[]} */ const X = [];
		/** @type {number[]} */ const Y = [];
		/** @type {number[]} */ const Z = [];
		/** @type {number[]} */ const I = [];
		/** @type {number[]} */ const J = [];
		/** @type {number[]} */ const K = [];
		/** @type {(number|null)[][]} */ const edges = [[], [], []];
		const faces = [
			[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4],
			[1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]
		];
		let sum = 0;
		for (let i = 0; i < n; i++)
			for (let j = 0; j < n; j++) {
				const x0 = i * h;
				const y0 = j * h;
				const x1 = x0 + h;
				const y1 = y0 + h;
				const z = p.f(x0 + s.dx * h, y0 + s.dy * h);
				sum += z * h * h;
				const base = X.length;
				X.push(x0, x1, x1, x0, x0, x1, x1, x0);
				Y.push(y0, y0, y1, y1, y0, y0, y1, y1);
				Z.push(0, 0, 0, 0, z, z, z, z);
				for (const [a, b, c] of faces) {
					I.push(base + a);
					J.push(base + b);
					K.push(base + c);
				}
				if (n <= 12) {
					// outline of the top face and the four vertical edges
					const top = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
					for (const [x, y] of top) edges[0].push(x), edges[1].push(y), edges[2].push(z);
					edges[0].push(null), edges[1].push(null), edges[2].push(null);
					for (const [x, y] of top.slice(0, 4)) edges[0].push(x, x, null), edges[1].push(y, y, null), edges[2].push(0, z, null);
				}
			}
		return { sum, mesh: { X, Y, Z, I, J, K }, edges };
	});

	const data = $derived.by(() => {
		const { mesh, edges } = result;
		/** @type {any[]} */
		const traces = [
			{
				type: 'mesh3d',
				x: mesh.X,
				y: mesh.Y,
				z: mesh.Z,
				i: mesh.I,
				j: mesh.J,
				k: mesh.K,
				color: '#3d7dd8',
				flatshading: true,
				lighting: { ambient: 0.55, diffuse: 0.8, specular: 0.1 },
				opacity: 1,
				hoverinfo: 'skip'
			},
			{ type: 'scatter3d', mode: 'lines', x: edges[0], y: edges[1], z: edges[2], line: { color: '#1d3f75', width: 2 }, hoverinfo: 'skip' }
		];
		if (showSurface) traces.push({ type: 'surface', ...gridSample(p.f, [0, 2], [0, 2], 31), colorscale: 'Viridis', showscale: false, opacity: 0.45, hoverinfo: 'skip' });
		return traces;
	});

	const layout = $derived({ ...scene3d({ zaxis: { title: { text: 'z' }, rangemode: 'tozero' } }), uirevision: 'keep' });
</script>

<Plotly {data} {layout} height={440} caption="Each box has base ΔA = (2/n)² and height f at the chosen sample point. The total volume of the boxes is the Riemann sum.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
		<span class="sep"></span>
		{#each samples as s, i (s.label)}
			<button class="btn small" class:ghost={i !== sample} onclick={() => (sample = i)}>{s.label}</button>
		{/each}
		<label class="check"><input type="checkbox" bind:checked={showSurface} /> surface</label>
	</div>
	<div class="formula"><Tex math={`${p.tex},\\quad R = [0,2]\\times[0,2]`} /></div>
	<Slider label="n" tex bind:value={n} min={1} max={24} step={1} />
	<div class="formula">
		<Tex math={`\\sum_{i,j} f(x_i^*, y_j^*)\\,\\Delta A = ${fmt(result.sum, 4)}\\qquad \\iint_R f\\,dA = ${p.exactTex} \\approx ${fmt(p.exact, 4)}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
		margin-bottom: 0.4rem;
	}
	.sep {
		width: 0.8rem;
	}
	.check {
		font-size: 0.85rem;
		display: inline-flex;
		gap: 0.3rem;
		align-items: center;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
