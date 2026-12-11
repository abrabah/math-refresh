<!--
	@component
	3D cross product: set the components of u and v with sliders. The parallelogram they span
	is shaded, and u × v (green) sticks out perpendicular to it with length equal to its area.
	Rotate the scene by dragging.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	let u1 = $state(2);
	let u2 = $state(0);
	let u3 = $state(0);
	let v1 = $state(1);
	let v2 = $state(2);
	let v3 = $state(0);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const w = $derived([u2 * v3 - u3 * v2, u3 * v1 - u1 * v3, u1 * v2 - u2 * v1]);
	const area = $derived(Math.hypot(w[0], w[1], w[2]));

	/** @param {number[]} p @param {string} color @param {string} name */
	function arrow(p, color, name) {
		return {
			type: 'scatter3d',
			mode: 'lines+markers',
			name,
			x: [0, p[0]],
			y: [0, p[1]],
			z: [0, p[2]],
			line: { color, width: 7 },
			marker: { size: [0, 6], color, symbol: 'diamond' },
			hoverinfo: 'name'
		};
	}

	const data = $derived([
		{
			type: 'mesh3d',
			name: 'parallelogram',
			x: [0, u1, u1 + v1, v1],
			y: [0, u2, u2 + v2, v2],
			z: [0, u3, u3 + v3, v3],
			i: [0, 0],
			j: [1, 2],
			k: [2, 3],
			color: colors.purple,
			opacity: 0.35,
			hoverinfo: 'skip',
			showlegend: false
		},
		arrow([u1, u2, u3], colors.blue, 'u'),
		arrow([v1, v2, v3], colors.red, 'v'),
		arrow(w, colors.green, 'u × v')
	]);

	const R = 6;
	const layout = {
		uirevision: 'keep',
		margin: { l: 0, r: 0, t: 0, b: 0 },
		legend: { x: 0, y: 1 },
		scene: {
			aspectmode: 'cube',
			xaxis: { range: [-R, R], title: { text: 'x' } },
			yaxis: { range: [-R, R], title: { text: 'y' } },
			zaxis: { range: [-R, R], title: { text: 'z' } },
			camera: { eye: { x: 1.5, y: 1.2, z: 0.9 } }
		}
	};
</script>

<Plotly {data} {layout} height={420} caption="Drag to rotate. The green arrow u × v is perpendicular to both u and v; its length equals the purple area.">
	<div class="grid">
		<div>
			<Slider label="u_1" tex bind:value={u1} min={-3} max={3} step={0.5} />
			<Slider label="u_2" tex bind:value={u2} min={-3} max={3} step={0.5} />
			<Slider label="u_3" tex bind:value={u3} min={-3} max={3} step={0.5} />
		</div>
		<div>
			<Slider label="v_1" tex bind:value={v1} min={-3} max={3} step={0.5} />
			<Slider label="v_2" tex bind:value={v2} min={-3} max={3} step={0.5} />
			<Slider label="v_3" tex bind:value={v3} min={-3} max={3} step={0.5} />
		</div>
	</div>
	<div class="readout">
		<Tex math={`\\mathbf u \\times \\mathbf v = (${fmt(w[0])},\\ ${fmt(w[1])},\\ ${fmt(w[2])})`} />
		<Tex math={`\\text{area} = \\lVert \\mathbf u \\times \\mathbf v \\rVert = ${fmt(area)}`} />
	</div>
</Plotly>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0 1.5rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 1rem;
		margin-top: 0.4rem;
	}
</style>
