<!--
	@component
	A surface and its tangent plane at (a, b). Shrink the window and the surface becomes
	indistinguishable from the plane: that is what "differentiable" means. The pinched saddle has both partials (zero) at the origin
	and is still not differentiable there.
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { gridSample, scene3d, fmt } from './helpers.js';

	const presets = [
		{ label: 'Hill', tex: 'f(x,y) = 4 - \\tfrac12 x^2 - y^2', f: (x, y) => 4 - x * x / 2 - y * y, fx: (x) => -x, fy: (x, y) => -2 * y },
		{
			label: 'Waves',
			tex: 'f(x,y) = 2 + \\sin x \\cos y',
			f: (x, y) => 2 + Math.sin(x) * Math.cos(y),
			fx: (x, y) => Math.cos(x) * Math.cos(y),
			fy: (x, y) => -Math.sin(x) * Math.sin(y)
		},
		{
			label: 'Pinched saddle',
			tex: 'f(x,y) = \\dfrac{xy}{\\sqrt{x^2 + y^2}},\\ f(0,0) = 0',
			f: (x, y) => (Math.hypot(x, y) ? (x * y) / Math.hypot(x, y) : 0),
			fx: (x, y) => (Math.hypot(x, y) ? y ** 3 / Math.hypot(x, y) ** 3 : 0),
			fy: (x, y) => (Math.hypot(x, y) ? x ** 3 / Math.hypot(x, y) ** 3 : 0)
		}
	];

	let choice = $state(0);
	let a = $state(1);
	let b = $state(0.5);
	let w = $state(1.5);
	const p = $derived(presets[choice]);
	const f0 = $derived(p.f(a, b));
	const A = $derived(p.fx(a, b));
	const B = $derived(p.fy(a, b));
	const L = $derived((/** @type {number} */ x, /** @type {number} */ y) => f0 + A * (x - a) + B * (y - b));

	const maxErr = $derived.by(() => {
		let m = 0;
		const g = gridSample((x, y) => Math.abs(p.f(x, y) - L(x, y)), [a - w, a + w], [b - w, b + w], 21);
		for (const row of g.z) for (const v of row) m = Math.max(m, v ?? 0);
		return m;
	});

	const data = $derived.by(() => {
		const xr = /** @type {[number, number]} */ ([a - w, a + w]);
		const yr = /** @type {[number, number]} */ ([b - w, b + w]);
		const surf = gridSample(p.f, xr, yr, 41);
		const plane = gridSample(L, xr, yr, 2);
		return [
			{ type: 'surface', ...surf, colorscale: 'Viridis', showscale: false, opacity: 0.9 },
			{ type: 'surface', ...plane, colorscale: [[0, '#e05d5d'], [1, '#e05d5d']], showscale: false, opacity: 0.45, hoverinfo: 'skip' },
			{ type: 'scatter3d', mode: 'markers', x: [a], y: [b], z: [f0], marker: { size: 5, color: '#e05d5d' }, hoverinfo: 'skip' }
		];
	});

	const layout = $derived({
		...scene3d({
			aspectmode: 'manual',
			aspectratio: { x: 1, y: 1, z: 1 },
			xaxis: { title: { text: 'x' }, range: [a - w, a + w] },
			yaxis: { title: { text: 'y' }, range: [b - w, b + w] },
			zaxis: { title: { text: 'z' }, range: [f0 - 2 * w, f0 + 2 * w] }
		}),
		uirevision: choice
	});

	const sign = (/** @type {number} */ v) => (v < 0 ? '-' : '+');
</script>

<Plotly {data} {layout} height={440} caption="The red plane is the tangent plane at the red point. Shrink the window: a differentiable surface flattens onto its tangent plane. The pinched saddle at (0, 0) never does, although both its partials exist there.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="a" tex bind:value={a} min={-2} max={2} step={0.05} />
	<Slider label="b" tex bind:value={b} min={-2} max={2} step={0.05} />
	<Slider label={'\\text{window}'} tex bind:value={w} min={0.02} max={2} step={0.01} />
	<div class="formula">
		<Tex math={`z = ${fmt(f0, 3)} ${sign(A)} ${fmt(Math.abs(A), 3)}(x ${a < 0 ? '+' : '-'} ${fmt(Math.abs(a))}) ${sign(B)} ${fmt(Math.abs(B), 3)}(y ${b < 0 ? '+' : '-'} ${fmt(Math.abs(b))})`} />
	</div>
	<div class="formula muted">
		<Tex math={`\\max |f - L| \\text{ in window} \\approx ${maxErr < 0.001 ? maxErr.toExponential(1) : fmt(maxErr, 4)}`} />
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
