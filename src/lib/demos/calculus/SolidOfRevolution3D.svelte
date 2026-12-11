<!--
	@component
	Solids of revolution in 3D (Plotly). Three examples: discs, washers and shells.
	Sweep the region around the axis with the angle slider; the slice slider highlights
	one disc / washer / shell, whose volume is the integrand of the volume formula.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	/** @type {Record<string, any>} */
	const examples = {
		disc: {
			name: 'Discs',
			about: 'x',
			range: [0, 4],
			outer: (/** @type {number} */ x) => Math.sqrt(x),
			inner: null,
			region: 'y = \\sqrt{x},\\ 0 \\le x \\le 4 \\text{ about the } x\\text{-axis}',
			formula: 'V = \\int_0^4 \\pi\\,(\\sqrt{x})^2\\,dx = 8\\pi \\approx 25.13',
			slice: (/** @type {number} */ x) => `\\pi\\,(\\sqrt{${x.toFixed(2)}})^2\\,\\Delta x = ${(Math.PI * x).toFixed(3)}\\,\\Delta x`
		},
		washer: {
			name: 'Washers',
			about: 'x',
			range: [0, 4],
			outer: (/** @type {number} */ x) => Math.sqrt(x),
			inner: (/** @type {number} */ x) => x / 2,
			region: '\\tfrac{x}{2} \\le y \\le \\sqrt{x},\\ 0 \\le x \\le 4 \\text{ about the } x\\text{-axis}',
			formula: 'V = \\int_0^4 \\pi\\big[(\\sqrt{x})^2 - (\\tfrac{x}{2})^2\\big]dx = \\tfrac{8\\pi}{3} \\approx 8.38',
			slice: (/** @type {number} */ x) => `\\pi\\big[${x.toFixed(2)} - ${((x * x) / 4).toFixed(2)}\\big]\\Delta x = ${(Math.PI * (x - (x * x) / 4)).toFixed(3)}\\,\\Delta x`
		},
		shell: {
			name: 'Shells',
			about: 'y',
			range: [0, 2],
			outer: (/** @type {number} */ x) => 2 * x - x * x,
			inner: null,
			region: '0 \\le y \\le 2x - x^2,\\ 0 \\le x \\le 2 \\text{ about the } y\\text{-axis}',
			formula: 'V = \\int_0^2 2\\pi x\\,(2x - x^2)\\,dx = \\tfrac{8\\pi}{3} \\approx 8.38',
			slice: (/** @type {number} */ x) => `2\\pi (${x.toFixed(2)})(${(2 * x - x * x).toFixed(2)})\\,\\Delta x = ${(2 * Math.PI * x * (2 * x - x * x)).toFixed(3)}\\,\\Delta x`
		}
	};

	let kind = $state('disc');
	let sweep = $state(270);
	let slice = $state(2);

	const ex = $derived(examples[kind]);
	const x0 = $derived(Math.min(Math.max(slice, ex.range[0] + 0.01), ex.range[1] - 0.01));

	const lin = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
	const solid = (/** @type {string} */ c, opacity = 0.55) => ({
		type: 'surface',
		colorscale: [
			[0, c],
			[1, c]
		],
		showscale: false,
		opacity,
		hoverinfo: 'skip',
		lighting: { ambient: 0.75, diffuse: 0.5, specular: 0.15 }
	});

	/**
	 * Build a surface from a function (s, phi) => [X, Y, Z] in *math* coordinates
	 * (x horizontal, y vertical, z towards the viewer), mapped so that the rotation axis looks natural.
	 * @param {(s: number, phi: number) => number[]} map @param {number[]} ss @param {number[]} phis
	 */
	function surface(map, ss, phis) {
		/** @type {number[][]} */ const X = [];
		/** @type {number[][]} */ const Y = [];
		/** @type {number[][]} */ const Z = [];
		for (const phi of phis) {
			const rx = [];
			const ry = [];
			const rz = [];
			for (const s of ss) {
				const [x, y, z] = map(s, phi);
				// Plotly's z axis points up: send math y (vertical) to Plotly z
				rx.push(x);
				ry.push(z);
				rz.push(y);
			}
			X.push(rx);
			Y.push(ry);
			Z.push(rz);
		}
		return { x: X, y: Y, z: Z };
	}

	const data = $derived.by(() => {
		const th = (sweep * Math.PI) / 180;
		const phis = lin(0, Math.max(th, 0.001), 48);
		const full = lin(0, 2 * Math.PI, 48);
		const [a, b] = ex.range;
		const xs = lin(a, b, 40);
		const traces = [];
		if (ex.about === 'x') {
			// revolve about the x-axis: (x, r) -> (x, r cos phi, r sin phi)
			const rev = (/** @type {(x: number) => number} */ r) => (/** @type {number} */ x, /** @type {number} */ phi) => [x, r(x) * Math.cos(phi), r(x) * Math.sin(phi)];
			traces.push({ ...surface(rev(ex.outer), xs, phis), ...solid(colors.blue) });
			if (ex.inner) traces.push({ ...surface(rev(ex.inner), xs, phis), ...solid(colors.purple, 0.5) });
			// the flat 2D region, at phi = 0
			const lower = ex.inner ?? (() => 0);
			traces.push({
				...surface((s, t) => [s, lower(s) + t * (ex.outer(s) - lower(s)), 0], xs, lin(0, 1, 8)),
				...solid(colors.gold, 0.9)
			});
			// slice: a disc or washer at x0
			const rIn = ex.inner ? ex.inner(x0) : 0;
			traces.push({
				...surface((s, phi) => [x0, s * Math.cos(phi), s * Math.sin(phi)], lin(rIn, ex.outer(x0), 6), full),
				...solid(colors.red, 0.95)
			});
		} else {
			// revolve about the y-axis: top cap (x cos phi, f(x), x sin phi)
			traces.push({ ...surface((x, phi) => [x * Math.cos(phi), ex.outer(x), x * Math.sin(phi)], xs, phis), ...solid(colors.blue) });
			traces.push({
				...surface((s, t) => [s, t * ex.outer(s), 0], xs, lin(0, 1, 8)),
				...solid(colors.gold, 0.9)
			});
			// slice: a cylindrical shell of radius x0 and height f(x0)
			traces.push({
				...surface((h, phi) => [x0 * Math.cos(phi), h, x0 * Math.sin(phi)], lin(0, ex.outer(x0), 6), full),
				...solid(colors.red, 0.9)
			});
		}
		return traces;
	});

	const layout = $derived({
		margin: { l: 0, r: 0, t: 0, b: 0 },
		showlegend: false,
		uirevision: kind,
		scene: {
			aspectmode: 'data',
			xaxis: { title: { text: 'x' }, range: ex.about === 'x' ? [0, 4.2] : [-2.2, 2.2] },
			yaxis: { title: { text: 'z' }, range: ex.about === 'x' ? [-2.2, 2.2] : [-2.2, 2.2] },
			zaxis: { title: { text: 'y' }, range: ex.about === 'x' ? [-2.2, 2.2] : [0, 1.5] },
			camera: { eye: { x: 1.3, y: -1.6, z: 0.9 } }
		}
	});
</script>

<div class="modes">
	{#each Object.entries(examples) as [key, e] (key)}
		<button class:active={kind === key} onclick={() => {
			kind = key;
			slice = (e.range[0] + e.range[1]) / 2;
		}}>{e.name}</button>
	{/each}
</div>

<Plotly {data} {layout} height={420} caption="Gold: the flat region. Blue: the surface it sweeps out. Red: one slice. Drag to rotate the view.">
	<div class="region"><Tex math={`\\text{Region: } ${ex.region}`} /></div>
	<Slider label="sweep angle" bind:value={sweep} min={0} max={360} step={5} unit="°" />
	<Slider label={ex.about === 'x' ? 'slice at x' : 'shell radius x'} bind:value={slice} min={ex.range[0]} max={ex.range[1]} step={0.05} />
	<div class="readout">
		<Tex math={`\\Delta V \\approx ${ex.slice(x0)}`} />
		<Tex math={ex.formula} />
	</div>
</Plotly>

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 1.5rem;
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		color: inherit;
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.region {
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
