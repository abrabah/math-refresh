<!--
	@component
	The plane ax + by + cz = d with its normal vector n = (a, b, c). Change the coefficients:
	a, b, c tilt the plane (they set its normal), d slides it along the normal without tilting.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	let a = $state(1);
	let b = $state(1);
	let c = $state(2);
	let d = $state(4);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	// "+ 2y" or "- 2y" instead of "+ -2y"
	const plus = (/** @type {number} */ x) => (x < 0 ? `- ${fmt(-x)}` : `+ ${fmt(x)}`);
	const nn = $derived(a * a + b * b + c * c);
	const ok = $derived(nn > 1e-9);

	/** @param {number[]} p @param {number[]} q */
	const cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
	/** @param {number[]} p */
	const unit = (p) => {
		const l = Math.hypot(p[0], p[1], p[2]);
		return p.map((x) => x / l);
	};

	const data = $derived.by(() => {
		if (!ok) return [];
		const n = [a, b, c];
		// foot of the perpendicular from the origin: the point of the plane closest to O
		const p0 = n.map((x) => (d * x) / nn);
		const helper = Math.abs(a) < 0.9 * Math.sqrt(nn) ? [1, 0, 0] : [0, 1, 0];
		const s1 = unit(cross(n, helper));
		const s2 = unit(cross(n, s1));
		const L = 4.5;
		const corners = [
			[-L, -L],
			[L, -L],
			[L, L],
			[-L, L]
		].map(([s, t]) => p0.map((x, i) => x + s * s1[i] + t * s2[i]));
		const tip = p0.map((x, i) => x + n[i]);
		return [
			{
				type: 'mesh3d',
				x: corners.map((q) => q[0]),
				y: corners.map((q) => q[1]),
				z: corners.map((q) => q[2]),
				i: [0, 0],
				j: [1, 2],
				k: [2, 3],
				color: colors.blue,
				opacity: 0.45,
				name: 'plane',
				hoverinfo: 'skip'
			},
			{
				type: 'scatter3d',
				mode: 'lines+markers',
				name: 'n = (a, b, c)',
				x: [p0[0], tip[0]],
				y: [p0[1], tip[1]],
				z: [p0[2], tip[2]],
				line: { color: colors.red, width: 7 },
				marker: { size: [3, 6], color: colors.red, symbol: 'diamond' }
			},
			{
				type: 'scatter3d',
				mode: 'lines',
				name: 'shortest path from O',
				x: [0, p0[0]],
				y: [0, p0[1]],
				z: [0, p0[2]],
				line: { color: colors.gray, width: 3, dash: 'dash' }
			}
		];
	});

	const R = 6;
	const layout = {
		uirevision: 'keep',
		margin: { l: 0, r: 0, t: 0, b: 0 },
		legend: { x: 0, y: 1 },
		scene: {
			aspectmode: 'cube',
			xaxis: { range: [-R, R] },
			yaxis: { range: [-R, R] },
			zaxis: { range: [-R, R] },
			camera: { eye: { x: 1.6, y: 1.3, z: 0.8 } }
		}
	};
</script>

<Plotly {data} {layout} height={420} caption="Drag to rotate. The red normal vector is perpendicular to every direction in the plane.">
	<div class="grid">
		<div>
			<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.5} />
			<Slider label="b" tex bind:value={b} min={-3} max={3} step={0.5} />
		</div>
		<div>
			<Slider label="c" tex bind:value={c} min={-3} max={3} step={0.5} />
			<Slider label="d" tex bind:value={d} min={-8} max={8} step={0.5} />
		</div>
	</div>
	<div class="readout">
		{#if ok}
			<Tex math={`${fmt(a)}x ${plus(b)}y ${plus(c)}z = ${fmt(d)}`} />
			<Tex math={`\\text{distance from origin} = \\frac{\\lvert d\\rvert}{\\lVert\\mathbf n\\rVert} = ${fmt(Math.abs(d) / Math.sqrt(nn))}`} />
		{:else}
			<span>a = b = c = 0 is not a plane: the normal vector cannot be zero.</span>
		{/if}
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
