<!--
	@component
	Arc length as the limit of polygon lengths: n straight chords approximate the curve,
	and their total length approaches ∫ √(1 + f'(x)²) dx as n grows.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const presets = [
		{ name: 'y = sin x', tex: 'y=\\sin x,\\ 0\\le x\\le\\pi', f: Math.sin, a: 0, b: Math.PI, bbox: [-0.4, 1.6, 3.6, -0.4] },
		{ name: 'y = x²', tex: 'y=x^2,\\ 0\\le x\\le 2', f: (/** @type {number} */ x) => x * x, a: 0, b: 2, bbox: [-0.5, 4.5, 3, -0.5] },
		{ name: 'y = x^(3/2)', tex: 'y=x^{3/2},\\ 0\\le x\\le 4', f: (/** @type {number} */ x) => x ** 1.5, a: 0, b: 4, bbox: [-0.6, 8.8, 5, -0.6] }
	];

	let choice = $state(0);
	let n = $state(2);
	const p = $derived(presets[choice]);
	const MAX = 64;

	function polyLength(/** @type {(x: number) => number} */ f, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ m) {
		let L = 0;
		for (let i = 0; i < m; i++) {
			const x1 = a + ((b - a) * i) / m;
			const x2 = a + ((b - a) * (i + 1)) / m;
			L += Math.hypot(x2 - x1, f(x2) - f(x1));
		}
		return L;
	}
	const approx = $derived(polyLength(p.f, p.a, p.b, n));
	const exact = $derived(polyLength(p.f, p.a, p.b, 20000));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => p.f(x), () => p.a, () => p.b], { strokeColor: colors.blue, strokeWidth: 4, strokeOpacity: 0.4, highlight: false });
		const poly = board.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 2, highlight: false });
		poly.updateDataArray = function () {
			this.dataX = Array.from({ length: n + 1 }, (_, i) => p.a + ((p.b - p.a) * i) / n);
			this.dataY = this.dataX.map((/** @type {number} */ x) => p.f(x));
		};
		const pts = Array.from({ length: MAX + 1 }, (_, i) =>
			board.create('point', [() => p.a + ((p.b - p.a) * i) / n, () => p.f(p.a + ((p.b - p.a) * i) / n)], { name: '', fixed: true, size: 2, color: colors.red, visible: i <= n })
		);
		return () => {
			board.setBoundingBox(p.bbox);
			pts.forEach((pt, i) => pt.setAttribute({ visible: i <= n }));
		};
	}
</script>

<JSXBoard bbox={presets[0].bbox} height={320} {setup} deps={[choice, n]} caption="Red: n chords. Their total length approaches the arc length of the blue curve.">
	<div class="buttons">
		{#each presets as pr, i (pr.name)}
			<button class:active={i === choice} onclick={() => (choice = i)}>{pr.name}</button>
		{/each}
	</div>
	<Slider label="n" tex bind:value={n} min={1} max={MAX} step={1} />
	<div class="readout">
		<Tex math={`\\text{${n} chords: } L_{${n}} = ${approx.toFixed(4)}`} />
		<Tex math={`\\text{arc length of } ${p.tex} \\approx ${exact.toFixed(4)}`} />
		<span class="err"><Tex math={`\\text{error} = ${(exact - approx).toExponential(2)}`} /></span>
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.3rem;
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
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.err {
		color: #8a94a6;
	}
</style>
