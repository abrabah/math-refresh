<!--
	@component
	Flux through a dome z = h(1 − x² − y²) over the unit disc, oriented upward.
	For F = (x, y, z) the flux grows with the volume under the dome (divergence theorem).
	For G = curl(−y, x, 0) = (0, 0, 2) the flux is the same for every dome (Stokes' theorem).
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { linspace, simpson, line3d, scene3d, fmt } from './helpers.js';

	const presets = [
		{ label: 'Source F = (x, y, z)', tex: '\\mathbf F = (x,\\ y,\\ z),\\quad \\nabla\\cdot\\mathbf F = 3', F: (x, y, z) => [x, y, z] },
		{ label: 'Curl field G = (0, 0, 2)', tex: '\\mathbf G = (0,\\ 0,\\ 2) = \\nabla\\times(-y,\\ x,\\ 0)', F: () => [0, 0, 2] }
	];

	let choice = $state(0);
	let h = $state(1);
	const p = $derived(presets[choice]);

	const flux = $derived(
		simpson(
			(rho) =>
				simpson(
					(t) => {
						const x = rho * Math.cos(t);
						const y = rho * Math.sin(t);
						const [u, v, w] = p.F(x, y, h * (1 - rho * rho));
						const N = [2 * h * rho * rho * Math.cos(t), 2 * h * rho * rho * Math.sin(t), rho];
						return u * N[0] + v * N[1] + w * N[2];
					},
					0,
					2 * Math.PI,
					60
				),
			0,
			1,
			60
		)
	);

	const data = $derived.by(() => {
		const rs = linspace(0, 1, 25);
		const ts = linspace(0, 2 * Math.PI, 49);
		const X = rs.map((r) => ts.map((t) => r * Math.cos(t)));
		const Y = rs.map((r) => ts.map((t) => r * Math.sin(t)));
		const Z = rs.map((r) => ts.map(() => h * (1 - r * r)));
		/** sample points for the arrows */
		const pts = [];
		for (const r of [0, 0.45, 0.85]) for (const t of r === 0 ? [0] : linspace(0, 2 * Math.PI, r < 0.5 ? 6 : 11).slice(0, -1)) pts.push([r * Math.cos(t), r * Math.sin(t), h * (1 - r * r)]);
		const vecs = pts.map(([x, y, z]) => p.F(x, y, z));
		return [
			{ type: 'surface', x: X, y: Y, z: Z, colorscale: 'Blues', reversescale: true, showscale: false, opacity: 0.6, hoverinfo: 'skip' },
			line3d(
				ts.map((t) => [Math.cos(t), Math.sin(t), 0]),
				{ line: { color: '#e05d5d', width: 7 } }
			),
			{
				type: 'cone',
				x: pts.map((q) => q[0]),
				y: pts.map((q) => q[1]),
				z: pts.map((q) => q[2]),
				u: vecs.map((v) => v[0]),
				v: vecs.map((v) => v[1]),
				w: vecs.map((v) => v[2]),
				anchor: 'tail',
				sizemode: 'scaled',
				sizeref: 0.6,
				colorscale: [[0, '#f4a261'], [1, '#f4a261']],
				showscale: false,
				hoverinfo: 'skip'
			}
		];
	});

	const layout = scene3d({
		xaxis: { title: { text: 'x' }, range: [-1.6, 1.6] },
		yaxis: { title: { text: 'y' }, range: [-1.6, 1.6] },
		zaxis: { title: { text: 'z' }, range: [-0.2, 3] }
	});
</script>

<Plotly {data} {layout} height={440} caption="The dome sits on the unit circle (red). Orange cones show the field on the dome. Change the height h: the boundary circle stays the same.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="h" tex bind:value={h} min={0} max={2.5} step={0.05} />
	<div class="formula">
		<Tex math={`\\text{flux through the dome} = \\iint_S \\mathbf F\\cdot d\\mathbf S \\approx ${fmt(flux, 4)}`} />
	</div>
	<div class="formula muted">
		{#if choice === 0}
			<Tex math={`\\iiint_E \\nabla\\cdot\\mathbf F\\,dV = 3\\cdot\\text{volume} = 3\\cdot\\frac{\\pi h}{2} = ${fmt((3 * Math.PI * h) / 2, 4)}\\quad(\\text{flux through the flat base is } 0)`} />
		{:else}
			<Tex math={`\\oint_C (-y, x, 0)\\cdot d\\mathbf r = 2\\pi \\approx ${fmt(2 * Math.PI, 4)}\\quad\\text{for every } h`} />
		{/if}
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
		overflow-x: auto;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
