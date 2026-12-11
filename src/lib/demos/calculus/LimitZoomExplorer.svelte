<!--
	@component
	Approach a point where a function is undefined (a hole) from both sides.
	The slider controls the distance h = 10^(-k) from the point; the table shows
	f(a - h) and f(a + h). Optionally the view zooms in together with h.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const examples = [
		{
			tex: '\\dfrac{x^2-1}{x-1}',
			a: 1,
			L: 2,
			f: (/** @type {number} */ x) => (x * x - 1) / (x - 1),
			bbox: [-1.5, 4.5, 3.5, -1]
		},
		{
			tex: '\\dfrac{\\sin x}{x}',
			a: 0,
			L: 1,
			f: (/** @type {number} */ x) => Math.sin(x) / x,
			bbox: [-7, 1.6, 7, -0.6]
		},
		{
			tex: '\\dfrac{\\sqrt{x+4}-2}{x}',
			a: 0,
			L: 0.25,
			f: (/** @type {number} */ x) => (Math.sqrt(x + 4) - 2) / x,
			bbox: [-4.2, 0.6, 6, -0.1]
		}
	];

	let which = $state(0);
	let k = $state(0);
	let zoom = $state(false);

	const ex = $derived(examples[which]);
	const h = $derived(10 ** -k);
	const fmt = (/** @type {number} */ y) =>
		Number.isFinite(y) ? y.toFixed(7) : '\\text{undefined}';

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => examples[which].f(x)], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('point', [() => examples[which].a, () => examples[which].L], {
			name: '',
			fixed: true,
			size: 4,
			fillColor: '#fff',
			strokeColor: colors.blue,
			highlight: false
		});
		board.create(
			'point',
			[() => examples[which].a - h, () => examples[which].f(examples[which].a - h)],
			{ name: '', fixed: true, color: colors.green, size: 3 }
		);
		board.create(
			'point',
			[() => examples[which].a + h, () => examples[which].f(examples[which].a + h)],
			{ name: '', fixed: true, color: colors.red, size: 3 }
		);
		return () => {
			const e = examples[which];
			if (zoom) {
				const w = 4 * h;
				const [x0, y1, x1, y0] = e.bbox;
				const ratio = (y1 - y0) / (x1 - x0);
				board.setBoundingBox([e.a - w, e.L + w * ratio, e.a + w, e.L - w * ratio], false);
			} else board.setBoundingBox(e.bbox, false);
		};
	}
</script>

<JSXBoard
	bbox={examples[0].bbox}
	height={330}
	{setup}
	deps={[which, k, zoom]}
	caption="The open circle is the hole: the function has no value there. Green approaches from the left, red from the right."
>
	<div class="choices">
		{#each examples as e, i (i)}
			<button class:active={which === i} onclick={() => (which = i)}>
				<Tex math={`f(x) = ${e.tex}`} />
			</button>
		{/each}
	</div>
	<Slider label="k" tex bind:value={k} min={0} max={5} step={0.1} digits={1} />
	<label class="check"><input type="checkbox" bind:checked={zoom} /> zoom in as h shrinks</label>
	<div class="readout">
		<Tex math={`h = 10^{-${k.toFixed(1)}} \\approx ${h.toPrecision(3)}`} />
		<span class="left"><Tex math={`f(${ex.a} - h) = ${fmt(ex.f(ex.a - h))}`} /></span>
		<span class="right"><Tex math={`f(${ex.a} + h) = ${fmt(ex.f(ex.a + h))}`} /></span>
	</div>
</JSXBoard>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.choices button {
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		cursor: pointer;
	}
	.choices button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.check {
		display: inline-flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.left {
		color: #2a9d8f;
	}
	.right {
		color: #e05d5d;
	}
</style>
