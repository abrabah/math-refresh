<!--
	@component
	Cylindrical and spherical coordinates. A point is where three "coordinate surfaces" meet:
	in cylindrical coordinates a cylinder, a half-plane and a horizontal plane; in spherical
	coordinates a sphere, a cone and a half-plane.
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { linspace, scene3d, fmt } from './helpers.js';

	let spherical = $state(false);
	let r = $state(1.4);
	let theta = $state(40);
	let z = $state(0.8);
	let rho = $state(1.6);
	let phi = $state(55);

	const th = $derived((theta * Math.PI) / 180);
	const ph = $derived((phi * Math.PI) / 180);
	const P = $derived(
		spherical
			? [rho * Math.sin(ph) * Math.cos(th), rho * Math.sin(ph) * Math.sin(th), rho * Math.cos(ph)]
			: [r * Math.cos(th), r * Math.sin(th), z]
	);

	/**
	 * A parametric surface as a Plotly trace.
	 * @param {(u: number, v: number) => number[]} F @param {[number, number]} ur @param {[number, number]} vr @param {string} color
	 */
	function param(F, ur, vr, color, n = 36) {
		const us = linspace(ur[0], ur[1], n);
		const vs = linspace(vr[0], vr[1], n);
		const pts = vs.map((v) => us.map((u) => F(u, v)));
		return {
			type: 'surface',
			x: pts.map((row) => row.map((q) => q[0])),
			y: pts.map((row) => row.map((q) => q[1])),
			z: pts.map((row) => row.map((q) => q[2])),
			colorscale: [[0, color], [1, color]],
			showscale: false,
			opacity: 0.35,
			hoverinfo: 'skip'
		};
	}

	const T = 2 * Math.PI;
	const data = $derived.by(() => {
		const point = {
			type: 'scatter3d',
			mode: 'markers',
			x: [P[0]],
			y: [P[1]],
			z: [P[2]],
			marker: { size: 6, color: '#2b3445' },
			hoverinfo: 'skip'
		};
		const radial = {
			type: 'scatter3d',
			mode: 'lines',
			x: [0, P[0], P[0], P[0]],
			y: [0, P[1], P[1], P[1]],
			z: [0, 0, 0, P[2]],
			line: { color: '#2b3445', width: 3, dash: 'dash' },
			hoverinfo: 'skip'
		};
		if (!spherical)
			return [
				param((u, v) => [r * Math.cos(u), r * Math.sin(u), v], [0, T], [-2, 2], '#3d7dd8'),
				param((u, v) => [u * Math.cos(th), u * Math.sin(th), v], [0, 2.2], [-2, 2], '#e05d5d', 6),
				param((u, v) => [v * Math.cos(u), v * Math.sin(u), z], [0, T], [0, 2.2], '#2a9d8f'),
				radial,
				point
			];
		return [
			param((u, v) => [rho * Math.sin(v) * Math.cos(u), rho * Math.sin(v) * Math.sin(u), rho * Math.cos(v)], [0, T], [0, Math.PI], '#3d7dd8'),
			param((u, v) => [v * Math.sin(ph) * Math.cos(u), v * Math.sin(ph) * Math.sin(u), v * Math.cos(ph)], [0, T], [0, 2.2], '#2a9d8f'),
			param((u, v) => [u * Math.cos(th), u * Math.sin(th), v], [0, 2.2], [-2.2, 2.2], '#e05d5d', 6),
			{ ...radial, x: [0, P[0]], y: [0, P[1]], z: [0, P[2]] },
			point
		];
	});

	const layout = $derived(
		scene3d({
			xaxis: { title: { text: 'x' }, range: [-2.3, 2.3] },
			yaxis: { title: { text: 'y' }, range: [-2.3, 2.3] },
			zaxis: { title: { text: 'z' }, range: [-2.3, 2.3] }
		})
	);
</script>

<Plotly {data} {layout} height={460} caption="The black point sits where the three coloured coordinate surfaces meet. Rotate the picture to see each surface.">
	<div class="row">
		<button class="btn small" class:ghost={spherical} onclick={() => (spherical = false)}>Cylindrical (r, θ, z)</button>
		<button class="btn small" class:ghost={!spherical} onclick={() => (spherical = true)}>Spherical (ρ, φ, θ)</button>
	</div>
	{#if !spherical}
		<Slider label="r" tex bind:value={r} min={0.1} max={2} step={0.05} />
		<Slider label="\theta" tex bind:value={theta} min={0} max={360} step={1} unit="°" />
		<Slider label="z" tex bind:value={z} min={-2} max={2} step={0.05} />
		<div class="formula">
			<Tex math={`{\\color{#3d7dd8} r = ${fmt(r)}}\\ (\\text{cylinder}),\\quad {\\color{#e05d5d}\\theta = ${theta}^\\circ}\\ (\\text{half-plane}),\\quad {\\color{#2a9d8f} z = ${fmt(z)}}\\ (\\text{plane})`} />
		</div>
	{:else}
		<Slider label="\rho" tex bind:value={rho} min={0.1} max={2} step={0.05} />
		<Slider label="\varphi" tex bind:value={phi} min={0} max={180} step={1} unit="°" />
		<Slider label="\theta" tex bind:value={theta} min={0} max={360} step={1} unit="°" />
		<div class="formula">
			<Tex math={`{\\color{#3d7dd8} \\rho = ${fmt(rho)}}\\ (\\text{sphere}),\\quad {\\color{#2a9d8f}\\varphi = ${phi}^\\circ}\\ (\\text{cone}),\\quad {\\color{#e05d5d}\\theta = ${theta}^\\circ}\\ (\\text{half-plane})`} />
		</div>
	{/if}
	<div class="formula">
		<Tex math={`(x, y, z) = (${fmt(P[0])}, ${fmt(P[1])}, ${fmt(P[2])})`} />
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
</style>
