<!--
	@component
	Surfaces with their critical points marked and classified: local minimum, local maximum,
	saddle, and the degenerate cases where the second derivative test is silent (D = 0).
-->
<script>
	import { Plotly, Tex } from '#components';
	import { gridSample, scene3d } from './helpers.js';

	const kinds = {
		min: { color: '#2a9d8f', name: 'local min' },
		max: { color: '#e05d5d', name: 'local max' },
		saddle: { color: '#7b61c9', name: 'saddle' },
		degenerate: { color: '#d4a017', name: 'D = 0: test fails' }
	};

	const presets = [
		{
			label: 'Four critical points',
			tex: 'f(x,y) = x^3 - 3x + y^3 - 3y',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x ** 3 - 3 * x + y ** 3 - 3 * y,
			r: 2.1,
			points: [
				{ x: 1, y: 1, kind: 'min', D: 36 },
				{ x: -1, y: -1, kind: 'max', D: 36 },
				{ x: 1, y: -1, kind: 'saddle', D: -36 },
				{ x: -1, y: 1, kind: 'saddle', D: -36 }
			]
		},
		{
			label: 'Flat-bottomed bowl',
			tex: 'f(x,y) = x^4 + y^4',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x ** 4 + y ** 4,
			r: 1.5,
			points: [{ x: 0, y: 0, kind: 'degenerate', D: 0 }]
		},
		{
			label: 'Monkey saddle',
			tex: 'f(x,y) = x^3 - 3xy^2',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x ** 3 - 3 * x * y * y,
			r: 1.5,
			points: [{ x: 0, y: 0, kind: 'degenerate', D: 0 }]
		}
	];

	let choice = $state(0);
	const p = $derived(presets[choice]);

	const data = $derived.by(() => {
		const g = gridSample(p.f, [-p.r, p.r], [-p.r, p.r], 51);
		return [
			{
				type: 'surface',
				...g,
				colorscale: 'Viridis',
				showscale: false,
				opacity: 0.85,
				contours: { z: { show: true, usecolormap: true, project: { z: true } } }
			},
			{
				type: 'scatter3d',
				mode: 'markers+text',
				x: p.points.map((q) => q.x),
				y: p.points.map((q) => q.y),
				z: p.points.map((q) => p.f(q.x, q.y)),
				text: p.points.map((q) => kinds[/** @type {keyof typeof kinds} */ (q.kind)].name),
				textposition: 'top center',
				marker: { size: 6, color: p.points.map((q) => kinds[/** @type {keyof typeof kinds} */ (q.kind)].color) },
				hoverinfo: 'text'
			}
		];
	});
	const layout = $derived({ ...scene3d(), uirevision: choice });
</script>

<Plotly {data} {layout} height={440} caption="Rotate the surface. Critical points are marked; the contour map is projected on the floor.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<ul class="points">
		{#each p.points as q (q.x + ',' + q.y)}
			<li style:color={kinds[/** @type {keyof typeof kinds} */ (q.kind)].color}>
				<Tex math={`(${q.x}, ${q.y}):\\ D = ${q.D}`} /> → {kinds[/** @type {keyof typeof kinds} */ (q.kind)].name}
			</li>
		{/each}
	</ul>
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
	.points {
		margin: 0.3rem 0;
		padding-left: 1.2rem;
		font-size: 0.9rem;
	}
</style>
