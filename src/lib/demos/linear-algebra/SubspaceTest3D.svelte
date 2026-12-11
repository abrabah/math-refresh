<!--
	@component
	The subspace test in 3D. Pick a surface W (a plane x + y − z = d, or a paraboloid),
	two vectors u, v in W, and a scalar c. Is 0 in W? Are u + v and c·u still in W?
-->
<script>
	import { Plotly, Slider, colors } from '#components';
	import { fmt } from './spaces-linalg.js';

	let shape = $state('plane');
	let d = $state(0);
	let c = $state(2);

	const inW = $derived((/** @type {number[]} */ p) =>
		shape === 'plane' ? Math.abs(p[0] + p[1] - p[2] - d) < 1e-9 : Math.abs(p[0] ** 2 + p[1] ** 2 - p[2]) < 1e-9
	);
	const u = $derived(shape === 'plane' ? [1, 0, 1 - d] : [1, 0, 1]);
	const v = $derived(shape === 'plane' ? [0, 1, 1 - d] : [-1, 1, 2]);
	const sum = $derived(u.map((x, i) => x + v[i]));
	const cu = $derived(u.map((x) => c * x));

	const grid = Array.from({ length: 21 }, (_, i) => -2 + (i * 4) / 20);
	const surface = $derived({
		type: 'surface',
		x: grid,
		y: grid,
		z: grid.map((y) => grid.map((x) => (shape === 'plane' ? x + y - d : x * x + y * y))),
		opacity: 0.45,
		showscale: false,
		colorscale: [
			[0, '#9cc0ef'],
			[1, '#3d7dd8']
		],
		hoverinfo: 'skip',
		name: 'W'
	});

	/** @param {number[]} p @param {string} col @param {string} name */
	function arrow(p, col, name) {
		const len = Math.hypot(...p) || 1;
		return [
			{ type: 'scatter3d', mode: 'lines', x: [0, p[0]], y: [0, p[1]], z: [0, p[2]], line: { color: col, width: 7 }, name, hoverinfo: 'name' },
			{
				type: 'cone',
				x: [p[0]],
				y: [p[1]],
				z: [p[2]],
				u: [p[0] / len],
				v: [p[1] / len],
				w: [p[2] / len],
				anchor: 'tip',
				sizemode: 'absolute',
				sizeref: 0.45,
				showscale: false,
				colorscale: [
					[0, col],
					[1, col]
				],
				hoverinfo: 'skip',
				name
			}
		];
	}

	const data = $derived([
		surface,
		{ type: 'scatter3d', mode: 'markers', x: [0], y: [0], z: [0], marker: { size: 5, color: inW([0, 0, 0]) ? colors.green : colors.red }, name: 'origin' },
		...arrow(u, colors.blue, 'u'),
		...arrow(v, colors.green, 'v'),
		...arrow(sum, colors.red, 'u + v'),
		...arrow(cu, colors.purple, 'c·u')
	]);
	const layout = {
		uirevision: 'keep',
		showlegend: true,
		legend: { x: 0, y: 1 },
		margin: { l: 0, r: 0, t: 0, b: 0 },
		scene: {
			xaxis: { range: [-2.5, 2.5] },
			yaxis: { range: [-2.5, 2.5] },
			zaxis: { range: [-5, 6.5] },
			aspectmode: 'manual',
			aspectratio: { x: 1, y: 1, z: 1.1 },
			camera: { eye: { x: 1.6, y: -1.6, z: 0.9 } }
		}
	};

	const vec = (/** @type {number[]} */ p) => `(${p.map((x) => fmt(x)).join(', ')})`;
	const mark = (/** @type {boolean} */ ok) => (ok ? '✔ in W' : '✘ not in W');
</script>

<Plotly {data} {layout} height={420} caption="Drag to rotate. A subspace must contain the origin and be closed under addition and scaling.">
	<div class="pick">
		<label><input type="radio" bind:group={shape} value="plane" /> Plane x + y − z = d</label>
		<label><input type="radio" bind:group={shape} value="paraboloid" /> Paraboloid z = x² + y²</label>
	</div>
	{#if shape === 'plane'}
		<Slider label="d" bind:value={d} min={-2} max={2} step={0.5} />
	{/if}
	<Slider label="c" bind:value={c} min={-2} max={2} step={0.25} />
	<ul class="checks">
		<li class:ok={inW([0, 0, 0])}>origin (0, 0, 0): {mark(inW([0, 0, 0]))}</li>
		<li class:ok={inW(u)}>u = {vec(u)}: {mark(inW(u))}</li>
		<li class:ok={inW(v)}>v = {vec(v)}: {mark(inW(v))}</li>
		<li class:ok={inW(sum)}>u + v = {vec(sum)}: {mark(inW(sum))}</li>
		<li class:ok={inW(cu)}>c·u = {vec(cu)}: {mark(inW(cu))}</li>
	</ul>
	<p class="verdict">
		{#if shape === 'plane' && d === 0}
			All tests pass for every choice: this plane through the origin is a subspace.
		{:else}
			At least one test fails (try several values of c): W is not a subspace.
		{/if}
	</p>
</Plotly>

<style>
	.pick {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	.checks {
		margin: 0.5rem 0 0;
		padding-left: 1.1rem;
		font-size: 0.9rem;
		color: #c0392b;
	}
	.checks li.ok {
		color: #2a9d8f;
	}
	.verdict {
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
		font-weight: 600;
	}
</style>
