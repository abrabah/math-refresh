<!--
	@component
	Cut squares of side x from the corners of a W × L sheet and fold up the sides.
	Left: the flat sheet with the cuts. Right: the volume V(x) = x(W − 2x)(L − 2x), with the current x marked.
-->
<script>
	import { untrack } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { width = 30, length = 20 } = $props();

	// the sheet's size starts from the props and is then changed by the sliders
	let W = $state(untrack(() => width));
	let L = $state(untrack(() => length));
	let x = $state(2);

	const short = $derived(Math.min(W, L));
	const xMax = $derived(short / 2);
	const cut = $derived(Math.min(x, xMax - 0.01));
	const V = (/** @type {number} */ t) => t * (W - 2 * t) * (L - 2 * t);
	const volume = $derived(V(cut));
	// V'(x) = 12x² − 4(W+L)x + WL = 0, smaller root is the maximum
	const best = $derived(((W + L) - Math.sqrt((W + L) ** 2 - 3 * W * L)) / 6);
	const bestV = $derived(V(best));

	/** @param {any} board */
	function sheetSetup(board) {
		const pt = (/** @type {() => number} */ fx, /** @type {() => number} */ fy) => board.create('point', [fx, fy], { visible: false });
		const c = () => cut;
		const corners = [
			pt(c, () => 0),
			pt(() => W - c(), () => 0),
			pt(() => W - c(), c),
			pt(() => W, c),
			pt(() => W, () => L - c()),
			pt(() => W - c(), () => L - c()),
			pt(() => W - c(), () => L),
			pt(c, () => L),
			pt(c, () => L - c()),
			pt(() => 0, () => L - c()),
			pt(() => 0, c),
			pt(c, c)
		];
		board.create('polygon', corners, {
			fillColor: colors.blue,
			fillOpacity: 0.15,
			borders: { strokeColor: colors.blue, strokeWidth: 2 },
			vertices: { visible: false },
			highlight: false
		});
		// fold lines (the base of the box)
		board.create('polygon', [corners[11], corners[2], corners[5], corners[8]], {
			fillColor: colors.green,
			fillOpacity: 0.2,
			borders: { strokeColor: colors.ink, dash: 2, strokeWidth: 1 },
			vertices: { visible: false },
			highlight: false
		});
		board.create('text', [() => W / 2, () => L / 2, 'base'], { anchorX: 'middle', anchorY: 'middle', fixed: true });
		board.create('text', [() => c() / 2, () => c() / 2, 'x'], { anchorX: 'middle', anchorY: 'middle', fixed: true, strokeColor: colors.red });
		const update = () => board.setBoundingBox([-3, Math.max(W, L) + 3, Math.max(W, L) + 3, -3], true);
		update();
		return update;
	}

	/** @param {any} board */
	function graphSetup(board) {
		board.create('functiongraph', [V, 0, () => xMax], { strokeColor: colors.blue, highlight: false });
		board.create('point', [() => cut, () => volume], { name: 'V(x)', fixed: true, color: colors.red, size: 4 });
		board.create('point', [() => best, () => bestV], { name: 'max', fixed: true, color: colors.green, size: 3 });
		const update = () => board.setBoundingBox([-0.08 * xMax, bestV * 1.25, xMax * 1.05, -bestV * 0.1], false);
		update();
		return update;
	}
</script>

<div class="pair">
	<div>
		<JSXBoard bbox={[-3, 33, 33, -3]} height={300} keepAspectRatio axis={false} setup={sheetSetup} deps={[W, L, cut]} caption="The sheet, seen from above. Cut out the corner squares and fold along the dashed lines." />
	</div>
	<div>
		<JSXBoard bbox={[-0.5, 1500, 10.5, -100]} height={300} setup={graphSetup} deps={[W, L, cut]} caption="Volume V(x) against the cut size x." />
	</div>
</div>
<div class="controls">
	<Slider label="W" tex bind:value={W} min={10} max={40} step={1} unit=" cm" />
	<Slider label="L" tex bind:value={L} min={10} max={40} step={1} unit=" cm" />
	<Slider label="x" tex bind:value={x} min={0} max={xMax} step={0.05} digits={2} unit=" cm" />
	<div class="readout">
		<Tex math={`V = ${cut.toFixed(2)}\\,(${W} - 2\\cdot${cut.toFixed(2)})(${L} - 2\\cdot${cut.toFixed(2)}) = ${volume.toFixed(1)}\\ \\text{cm}^3`} />
		<span class="best"><Tex math={`\\text{best: } x^* \\approx ${best.toFixed(3)},\\ V_{\\max} \\approx ${bestV.toFixed(1)}\\ \\text{cm}^3`} /></span>
	</div>
</div>

<style>
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0.6rem;
	}
	.pair :global(.plot) {
		margin: 0.6rem 0 0;
	}
	.controls {
		margin: 0.4rem 0 1.5rem;
		padding: 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.best {
		color: #2a9d8f;
	}
</style>
