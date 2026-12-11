<!--
	@component
	The span of up to three vectors in R³: a point, a line, a plane, or all of space,
	depending on how many of the vectors are independent (the rank).
-->
<script>
	import { Plotly, Slider, colors } from '#components';

	const v1 = [1, 0, 1];
	let x2 = $state(0);
	let y2 = $state(1);
	let z2 = $state(1);
	let useThird = $state(false);
	let x3 = $state(1);
	let y3 = $state(1);
	let z3 = $state(2);

	const v2 = $derived([x2, y2, z2]);
	const v3 = $derived([x3, y3, z3]);
	const vectors = $derived(useThird ? [v1, v2, v3] : [v1, v2]);

	const dot = (/** @type {number[]} */ p, /** @type {number[]} */ q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
	/** Gram–Schmidt with a tolerance: returns an orthonormal basis of the span. */
	const basis = $derived.by(() => {
		/** @type {number[][]} */
		const out = [];
		for (const v of vectors) {
			let w = v.slice();
			for (const q of out) {
				const k = dot(w, q);
				w = w.map((x, i) => x - k * q[i]);
			}
			const n = Math.hypot(...w);
			if (n > 1e-6 * Math.max(1, Math.hypot(...v))) out.push(w.map((x) => x / n));
		}
		return out;
	});
	const rank = $derived(basis.length);

	const R = 3;
	const spanTrace = $derived.by(() => {
		const style = { opacity: 0.35, showscale: false, hoverinfo: 'skip', name: 'span' };
		if (rank === 1) {
			const e = basis[0];
			return { type: 'scatter3d', mode: 'lines', x: [-R * e[0], R * e[0]], y: [-R * e[1], R * e[1]], z: [-R * e[2], R * e[2]], line: { color: colors.gold, width: 10 }, name: 'span (a line)' };
		}
		if (rank === 2) {
			const [e, f] = basis;
			const ts = Array.from({ length: 11 }, (_, i) => -R + (i * 2 * R) / 10);
			const comp = (/** @type {number} */ k) => ts.map((s) => ts.map((t) => s * e[k] + t * f[k]));
			return { type: 'surface', x: comp(0), y: comp(1), z: comp(2), colorscale: [[0, '#f6d47a'], [1, colors.gold]], ...style, name: 'span (a plane)' };
		}
		if (rank === 3) {
			const c = [-R, R];
			const xs = [], ys = [], zs = [];
			for (const a of c) for (const b of c) for (const d of c) (xs.push(a), ys.push(b), zs.push(d));
			return { type: 'mesh3d', x: xs, y: ys, z: zs, alphahull: 0, color: colors.gold, opacity: 0.12, hoverinfo: 'skip', name: 'span (all of R³)' };
		}
		return { type: 'scatter3d', mode: 'markers', x: [0], y: [0], z: [0], marker: { size: 6, color: colors.gold }, name: 'span (just 0)' };
	});

	/** @param {number[]} p @param {string} col @param {string} name */
	function arrow(p, col, name) {
		const len = Math.hypot(...p);
		const line = { type: 'scatter3d', mode: 'lines', x: [0, p[0]], y: [0, p[1]], z: [0, p[2]], line: { color: col, width: 7 }, name };
		if (len < 1e-9) return [line];
		return [
			line,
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
				sizeref: 0.4,
				showscale: false,
				colorscale: [[0, col], [1, col]],
				hoverinfo: 'skip',
				showlegend: false
			}
		];
	}

	const data = $derived([
		spanTrace,
		...arrow(v1, colors.blue, 'v₁'),
		...arrow(v2, colors.red, 'v₂'),
		...(useThird ? arrow(v3, colors.green, 'v₃') : [])
	]);
	const layout = {
		uirevision: 'keep',
		legend: { x: 0, y: 1 },
		margin: { l: 0, r: 0, t: 0, b: 0 },
		scene: {
			xaxis: { range: [-R, R] },
			yaxis: { range: [-R, R] },
			zaxis: { range: [-R, R] },
			aspectmode: 'cube',
			camera: { eye: { x: 1.5, y: -1.5, z: 0.9 } }
		}
	};
	const words = ['only the zero vector', 'a line through the origin', 'a plane through the origin', 'all of ℝ³'];
</script>

<Plotly {data} {layout} height={420} caption="Drag to rotate. The gold set is the span: every combination of the arrows.">
	<p class="fixed">v₁ = ({v1.join(', ')}) is fixed. Set v₂ = (2, 0, 2) to make it parallel to v₁.</p>
	<div class="cols">
		<div>
			<strong class="red">v₂</strong>
			<Slider label="x" bind:value={x2} min={-2} max={2} step={0.5} />
			<Slider label="y" bind:value={y2} min={-2} max={2} step={0.5} />
			<Slider label="z" bind:value={z2} min={-2} max={2} step={0.5} />
		</div>
		<div>
			<label class="toggle"><input type="checkbox" bind:checked={useThird} /> <strong class="green">add v₃</strong></label>
			{#if useThird}
				<Slider label="x" bind:value={x3} min={-2} max={2} step={0.5} />
				<Slider label="y" bind:value={y3} min={-2} max={2} step={0.5} />
				<Slider label="z" bind:value={z3} min={-2} max={2} step={0.5} />
			{/if}
		</div>
	</div>
	<p class="verdict">
		{vectors.length} vectors, {rank} independent direction{rank === 1 ? '' : 's'}: the span is {words[rank]}.
		{#if rank < vectors.length}<span class="dep">The vectors are linearly dependent.</span>{:else}<span class="ind">The vectors are linearly independent.</span>{/if}
	</p>
	{#if useThird}<p class="hint">The starting v₃ = (1, 1, 2) is v₁ + v₂, so it adds nothing new. Change it to fill space.</p>{/if}
</Plotly>

<style>
	.fixed,
	.hint {
		margin: 0 0 0.3rem;
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	.cols {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
	}
	@media (max-width: 600px) {
		.cols {
			grid-template-columns: 1fr;
		}
	}
	.toggle {
		display: block;
		margin-bottom: 0.2rem;
	}
	.red {
		color: #e05d5d;
	}
	.green {
		color: #2a9d8f;
	}
	.verdict {
		margin: 0.5rem 0 0.2rem;
		font-weight: 600;
		font-size: 0.92rem;
	}
	.dep {
		color: #e05d5d;
		margin-left: 0.3rem;
	}
	.ind {
		color: #2a9d8f;
		margin-left: 0.3rem;
	}
</style>
