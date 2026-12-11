<!--
	@component
	A surface z = f(x, y) next to its contour map. A horizontal plane z = c cuts the
	surface; the cut is drawn in red on both pictures, so you can see that a level curve
	is a horizontal slice of the graph, viewed from above.
-->
<script>
	import { Plotly, Slider, Tex } from '#components';
	import { gridSample, contourLines, fmt } from './helpers.js';

	const presets = [
		{ label: 'Hill', tex: 'f(x,y) = 4 - x^2 - y^2', f: (x, y) => 4 - x * x - y * y, range: 2, levels: [-4, 4, 1], c: 2 },
		{ label: 'Elliptic bowl', tex: 'f(x,y) = x^2 + 3y^2', f: (x, y) => x * x + 3 * y * y, range: 2, levels: [0, 16, 1], c: 3 },
		{ label: 'Saddle', tex: 'f(x,y) = x^2 - y^2', f: (x, y) => x * x - y * y, range: 2, levels: [-4, 4, 0.5], c: 1 },
		{
			label: 'Two peaks',
			tex: 'f(x,y) = 3e^{-(x-1)^2 - y^2} + 2e^{-(x+1.2)^2 - (y-0.8)^2}',
			f: (x, y) => 3 * Math.exp(-((x - 1) ** 2) - y * y) + 2 * Math.exp(-((x + 1.2) ** 2) - (y - 0.8) ** 2),
			range: 3,
			levels: [0.25, 3.25, 0.25],
			c: 1
		},
		{ label: 'Egg crate', tex: 'f(x,y) = \\sin x \\cos y', f: (x, y) => Math.sin(x) * Math.cos(y), range: 4, levels: [-1, 1, 0.2], c: 0.5 }
	];

	let choice = $state(0);
	let c = $state(2);
	const p = $derived(presets[choice]);
	const zRange = $derived.by(() => {
		const g = gridSample(p.f, [-p.range, p.range], [-p.range, p.range], 31);
		const all = g.z.flat().filter((v) => v !== null);
		return [Math.min(...all), Math.max(...all)];
	});

	function pick(/** @type {number} */ i) {
		choice = i;
		c = presets[i].c;
	}

	const data = $derived.by(() => {
		const r = p.range;
		const g = gridSample(p.f, [-r, r], [-r, r], 51);
		const [start, end, size] = p.levels;
		const cut = contourLines(p.f, [-r, r], [-r, r], [c], 90);
		const nul = (/** @type {number[]} */ a) => a.map((v) => (Number.isFinite(v) ? v : null));
		return [
			{
				type: 'surface',
				...g,
				colorscale: 'Viridis',
				showscale: false,
				opacity: 0.92,
				contours: { z: { show: true, start, end, size, usecolormap: true, width: 2 } },
				hoverinfo: 'x+y+z',
				scene: 'scene'
			},
			{
				type: 'surface',
				x: [-r, r],
				y: [-r, r],
				z: [
					[c, c],
					[c, c]
				],
				colorscale: [
					[0, '#e05d5d'],
					[1, '#e05d5d']
				],
				showscale: false,
				opacity: 0.25,
				hoverinfo: 'skip',
				scene: 'scene'
			},
			{
				type: 'scatter3d',
				mode: 'lines',
				x: nul(cut.x),
				y: nul(cut.y),
				z: cut.x.map((v) => (Number.isFinite(v) ? c : null)),
				line: { color: '#e05d5d', width: 6 },
				hoverinfo: 'skip',
				scene: 'scene'
			},
			{
				type: 'contour',
				...g,
				colorscale: 'Viridis',
				showscale: false,
				contours: { start, end, size, coloring: 'lines', showlabels: true, labelfont: { size: 10 } },
				line: { width: 1.5 },
				xaxis: 'x',
				yaxis: 'y'
			},
			{
				type: 'scatter',
				mode: 'lines',
				x: nul(cut.x),
				y: nul(cut.y),
				line: { color: '#e05d5d', width: 3.5 },
				hoverinfo: 'skip',
				xaxis: 'x',
				yaxis: 'y'
			}
		];
	});

	const layout = $derived({
		margin: { l: 10, r: 10, t: 10, b: 40 },
		uirevision: choice,
		showlegend: false,
		scene: {
			domain: { x: [0, 0.55], y: [0, 1] },
			aspectmode: 'cube',
			camera: { eye: { x: 1.5, y: -1.5, z: 1.1 } },
			xaxis: { title: { text: 'x' } },
			yaxis: { title: { text: 'y' } },
			zaxis: { title: { text: 'z' } }
		},
		xaxis: { domain: [0.62, 1], title: { text: 'x' }, range: [-p.range, p.range] },
		yaxis: { anchor: 'x', scaleanchor: 'x', range: [-p.range, p.range], title: { text: 'y' } }
	});
</script>

<Plotly {data} {layout} height={420} caption="Left: the surface, which you can rotate. Right: its contour map. The red curve is where the plane z = c cuts the surface: a level curve.">
	<div class="presets">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => pick(i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="c" tex bind:value={c} min={Math.floor(zRange[0] * 10) / 10} max={Math.ceil(zRange[1] * 10) / 10} step={0.05} />
	<div class="formula"><Tex math={`\\text{level curve: } f(x,y) = ${fmt(c)}`} /></div>
</Plotly>

<style>
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
</style>
