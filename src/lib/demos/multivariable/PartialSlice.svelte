<!--
	@component
	Slice a surface with a vertical plane (y = b, or x = a). The cut is an ordinary curve,
	and the slope of its tangent line at the point is the partial derivative.
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { gridSample, linspace, line3d, scene3d, fmt } from './helpers.js';

	const presets = [
		{ label: 'Hill', tex: 'f(x,y) = 4 - \\tfrac12 x^2 - y^2', f: (x, y) => 4 - x * x / 2 - y * y, fx: (x) => -x, fy: (x, y) => -2 * y, r: 2 },
		{ label: 'Saddle', tex: 'f(x,y) = \\tfrac12(x^2 - y^2)', f: (x, y) => (x * x - y * y) / 2, fx: (x) => x, fy: (x, y) => -y, r: 2 },
		{
			label: 'Waves',
			tex: 'f(x,y) = 2 + \\sin x \\cos y',
			f: (x, y) => 2 + Math.sin(x) * Math.cos(y),
			fx: (x, y) => Math.cos(x) * Math.cos(y),
			fy: (x, y) => -Math.sin(x) * Math.sin(y),
			r: 3
		}
	];

	let choice = $state(0);
	let a = $state(1);
	let b = $state(0.5);
	/** 'x' = vary x (slice y = b); 'y' = vary y (slice x = a) */
	let mode = $state('x');
	const p = $derived(presets[choice]);
	const fa = $derived(p.f(a, b));
	const slope = $derived(mode === 'x' ? p.fx(a, b) : p.fy(a, b));

	const data = $derived.by(() => {
		const r = p.r;
		const g = gridSample(p.f, [-r, r], [-r, r], 41);
		const zs = g.z.flat();
		const zmin = Math.min(...zs);
		const zmax = Math.max(...zs);
		const ts = linspace(-r, r, 120);
		const sliceCurve = mode === 'x' ? ts.map((t) => [t, b, p.f(t, b)]) : ts.map((t) => [a, t, p.f(a, t)]);
		const L = 0.9;
		const dir = mode === 'x' ? [1, 0, slope] : [0, 1, slope];
		const tangent = [-L, L].map((s) => [a + s * dir[0], b + s * dir[1], fa + s * dir[2]]);
		const plane =
			mode === 'x'
				? { x: [[-r, r], [-r, r]], y: [[b, b], [b, b]], z: [[zmin, zmin], [zmax, zmax]] }
				: { x: [[a, a], [a, a]], y: [[-r, r], [-r, r]], z: [[zmin, zmin], [zmax, zmax]] };
		return [
			{ type: 'surface', ...g, colorscale: 'Viridis', showscale: false, opacity: 0.75 },
			{ type: 'surface', ...plane, colorscale: [[0, '#7b61c9'], [1, '#7b61c9']], showscale: false, opacity: 0.2, hoverinfo: 'skip' },
			line3d(sliceCurve, { line: { color: '#7b61c9', width: 6 } }),
			line3d(tangent, { line: { color: '#e05d5d', width: 8 } }),
			{ type: 'scatter3d', mode: 'markers', x: [a], y: [b], z: [fa], marker: { size: 5, color: '#e05d5d' }, hoverinfo: 'skip' }
		];
	});

	const layout = $derived({ ...scene3d(), uirevision: choice });
</script>

<Plotly {data} {layout} height={440} caption="The purple plane holds one variable fixed. The red line is tangent to the purple slice; its slope is the partial derivative.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
		<span class="sep"></span>
		<button class="btn small" class:ghost={mode !== 'x'} onclick={() => (mode = 'x')}>Hold y fixed</button>
		<button class="btn small" class:ghost={mode !== 'y'} onclick={() => (mode = 'y')}>Hold x fixed</button>
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="a" tex bind:value={a} min={-p.r + 0.2} max={p.r - 0.2} step={0.05} />
	<Slider label="b" tex bind:value={b} min={-p.r + 0.2} max={p.r - 0.2} step={0.05} />
	<div class="formula">
		{#if mode === 'x'}
			<Tex math={`\\text{slice } y = ${fmt(b)}:\\quad \\frac{\\partial f}{\\partial x}(${fmt(a)}, ${fmt(b)}) = ${fmt(slope, 3)}`} />
		{:else}
			<Tex math={`\\text{slice } x = ${fmt(a)}:\\quad \\frac{\\partial f}{\\partial y}(${fmt(a)}, ${fmt(b)}) = ${fmt(slope, 3)}`} />
		{/if}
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
		width: 1rem;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
</style>
