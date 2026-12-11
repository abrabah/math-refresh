<!--
	@component
	Riemann sums: choose a function, the number of rectangles n and the sample point
	(left, right, midpoint). The readout compares the sum with the exact area.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { start = 0 } = $props();

	const options = [
		{ name: 'x²', tex: 'x^2', f: (/** @type {number} */ x) => x * x, a: 0, b: 2, atex: '0', btex: '2', exact: 8 / 3, exactTex: '\\tfrac{8}{3}', bbox: [-0.4, 4.6, 2.4, -0.6] },
		{ name: 'sin x', tex: '\\sin x', f: Math.sin, a: 0, b: Math.PI, atex: '0', btex: '\\pi', exact: 2, exactTex: '2', bbox: [-0.4, 1.3, 3.6, -0.2] },
		{ name: '√x', tex: '\\sqrt{x}', f: Math.sqrt, a: 0, b: 4, atex: '0', btex: '4', exact: 16 / 3, exactTex: '\\tfrac{16}{3}', bbox: [-0.5, 2.4, 4.5, -0.35] },
		{ name: 'e^(−x)', tex: 'e^{-x}', f: (/** @type {number} */ x) => Math.exp(-x), a: 0, b: 3, atex: '0', btex: '3', exact: 1 - Math.exp(-3), exactTex: '1 - e^{-3}', bbox: [-0.4, 1.25, 3.4, -0.18] },
		{ name: '4 − x²', tex: '4 - x^2', f: (/** @type {number} */ x) => 4 - x * x, a: -1, b: 2, atex: '-1', btex: '2', exact: 9, exactTex: '9', bbox: [-1.5, 4.6, 2.5, -0.6] }
	];
	const methods = /** @type {const} */ (['left', 'right', 'midpoint']);

	let k = $state(start);
	let n = $state(4);
	let method = $state(/** @type {'left'|'right'|'midpoint'} */ ('left'));

	const opt = $derived(options[k]);
	const offset = $derived(method === 'left' ? 0 : method === 'right' ? 1 : 0.5);
	const sum = $derived.by(() => {
		const dx = (opt.b - opt.a) / n;
		let s = 0;
		for (let i = 0; i < n; i++) s += opt.f(opt.a + (i + offset) * dx) * dx;
		return s;
	});
	const error = $derived(sum - opt.exact);
	const letter = $derived(method === 'left' ? 'L' : method === 'right' ? 'R' : 'M');

	/** @param {any} board */
	function setup(board) {
		const f = (/** @type {number} */ x) => options[k].f(x);
		// all rectangles as one closed path along the x-axis
		const rects = board.create('curve', [[0], [0]], {
			strokeColor: colors.green,
			strokeWidth: 1.2,
			fillColor: colors.green,
			fillOpacity: 0.25,
			highlight: false
		});
		rects.updateDataArray = function () {
			const { a, b } = options[k];
			const dx = (b - a) / n;
			const X = [a];
			const Y = [0];
			for (let i = 0; i < n; i++) {
				const x0 = a + i * dx;
				const h = f(x0 + offset * dx);
				X.push(x0, x0 + dx, x0 + dx);
				Y.push(h, h, 0);
			}
			this.dataX = X;
			this.dataY = Y;
		};
		board.create('functiongraph', [f], { strokeColor: colors.blue, highlight: false });

		let lastK = k;
		return () => {
			if (k !== lastK) {
				lastK = k;
				board.setBoundingBox(options[k].bbox, false);
			}
		};
	}
</script>

<JSXBoard bbox={options[start].bbox} height={360} {setup} deps={[k, n, method]} caption="Green rectangles: the Riemann sum. Blue: the curve. Increase n and compare the three methods.">
	<div class="row">
		<span class="label">f(x) =</span>
		{#each options as o, i (o.name)}
			<button class="btn small" class:primary={k === i} onclick={() => (k = i)}>{o.name}</button>
		{/each}
	</div>
	<div class="row">
		<span class="label">sample point</span>
		{#each methods as m (m)}
			<button class="btn small" class:primary={method === m} onclick={() => (method = m)}>{m}</button>
		{/each}
	</div>
	<Slider label="n" tex bind:value={n} min={1} max={60} step={1} digits={0} />
	<div class="readout">
		<Tex math={`${letter}_{${n}} = \\sum_{i=1}^{${n}} f(x_i^*)\\,\\Delta x = ${sum.toFixed(5)}`} />
		<Tex math={`\\text{exact area } \\int_{${opt.atex}}^{${opt.btex}} ${opt.tex}\\,dx = ${opt.exactTex} \\approx ${opt.exact.toFixed(5)}`} />
		<span class="error"><Tex math={`\\text{error} = ${error >= 0 ? '+' : ''}${error.toFixed(5)}`} /></span>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.35rem;
		font-size: 0.9rem;
	}
	.label {
		font-weight: 600;
		min-width: 6.5rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.5rem;
		font-size: 0.95rem;
	}
	.error {
		color: #e05d5d;
	}
</style>
