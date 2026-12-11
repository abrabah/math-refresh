<!--
	@component
	Colours the graph of f by the sign of f' (rising / falling) or of f'' (concave up / down).
	Pick a function, pick what to colour by, and slide x to read off f, f' and f'' at a point.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const examples = [
		{ tex: 'x^3 - 3x', f: (/** @type {number} */ x) => x ** 3 - 3 * x, bbox: [-3, 4, 3, -4] },
		{ tex: '\\tfrac14 x^4 - x^3', f: (/** @type {number} */ x) => 0.25 * x ** 4 - x ** 3, bbox: [-2, 5, 4.5, -9] },
		{ tex: '\\dfrac{x}{1 + x^2}', f: (/** @type {number} */ x) => x / (1 + x * x), bbox: [-5, 0.8, 5, -0.8] },
		{ tex: 'x + 2\\sin x', f: (/** @type {number} */ x) => x + 2 * Math.sin(x), bbox: [-7, 8, 7, -8] }
	];

	let which = $state(0);
	let mode = $state(/** @type {'first' | 'second'} */ ('first'));
	let x0 = $state(0.5);

	const ex = $derived(examples[which]);
	const f = (/** @type {number} */ x) => examples[which].f(x);
	const d1 = (/** @type {number} */ x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;
	const d2 = (/** @type {number} */ x) => (f(x + 1e-3) - 2 * f(x) + f(x - 1e-3)) / 1e-6;
	const sign = (/** @type {number} */ x) => (mode === 'first' ? d1(x) : d2(x));

	const xmin = $derived(ex.bbox[0]);
	const xmax = $derived(ex.bbox[2]);
	const fx = $derived(ex.f(x0));
	const fp = $derived((ex.f(x0 + 1e-4) - ex.f(x0 - 1e-4)) / 2e-4);
	const fpp = $derived((ex.f(x0 + 1e-3) - 2 * ex.f(x0) + ex.f(x0 - 1e-3)) / 1e-6);

	const posColor = $derived(mode === 'first' ? colors.green : colors.blue);
	const negColor = $derived(mode === 'first' ? colors.red : colors.orange);
	const fmt = (/** @type {number} */ v) => (Math.abs(v) < 5e-4 ? '0' : v.toFixed(3));

	/** @param {any} board */
	function setup(board) {
		const pos = board.create('functiongraph', [(/** @type {number} */ x) => (sign(x) >= 0 ? f(x) : NaN)], { strokeWidth: 4, highlight: false });
		const neg = board.create('functiongraph', [(/** @type {number} */ x) => (sign(x) < 0 ? f(x) : NaN)], { strokeWidth: 4, highlight: false });
		const P = board.create('point', [() => x0, () => f(x0)], { name: 'P', fixed: true, color: colors.ink, size: 4 });
		board.create('line', [P, () => [x0 + 1, f(x0) + d1(x0)]], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5 });
		let lastBox = '';
		const update = () => {
			pos.setAttribute({ strokeColor: posColor });
			neg.setAttribute({ strokeColor: negColor });
			const key = JSON.stringify(ex.bbox);
			if (key !== lastBox) {
				lastBox = key;
				board.setBoundingBox(ex.bbox, false);
			}
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={examples[0].bbox} height={360} {setup} deps={[which, mode, x0]} caption="The graph is coloured by the sign of the chosen derivative. The dashed line is the tangent at P.">
	<div class="row">
		<span class="lbl">f(x) =</span>
		{#each examples as e, i (i)}
			<button class="chip" class:active={which === i} onclick={() => { which = i; x0 = Math.max(examples[i].bbox[0], Math.min(examples[i].bbox[2], x0)); }}>
				<Tex math={e.tex} />
			</button>
		{/each}
	</div>
	<div class="row">
		<span class="lbl">Colour by</span>
		<button class="chip" class:active={mode === 'first'} onclick={() => (mode = 'first')}>sign of f′ (rising / falling)</button>
		<button class="chip" class:active={mode === 'second'} onclick={() => (mode = 'second')}>sign of f″ (concavity)</button>
	</div>
	<Slider label="x" tex bind:value={x0} min={xmin} max={xmax} step={0.01} digits={2} />
	<div class="legend">
		{#if mode === 'first'}
			<span><i style:background={colors.green}></i>f′ &gt; 0: increasing</span>
			<span><i style:background={colors.red}></i>f′ &lt; 0: decreasing</span>
		{:else}
			<span><i style:background={colors.blue}></i>f″ &gt; 0: concave up</span>
			<span><i style:background={colors.orange}></i>f″ &lt; 0: concave down</span>
		{/if}
	</div>
	<div class="readout">
		<Tex math={`f(${x0.toFixed(2)}) = ${fmt(fx)}`} />
		<Tex math={`f'(${x0.toFixed(2)}) = ${fmt(fp)}`} />
		<Tex math={`f''(${x0.toFixed(2)}) = ${fmt(fpp)}`} />
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	.lbl {
		font-weight: 600;
		margin-right: 0.2rem;
	}
	.chip {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 999px;
		padding: 0.15rem 0.7rem;
		cursor: pointer;
		font: inherit;
	}
	.chip.active {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 15%, transparent);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.85rem;
		margin: 0.3rem 0;
	}
	.legend i {
		display: inline-block;
		width: 1rem;
		height: 4px;
		margin-right: 0.35rem;
		vertical-align: middle;
		border-radius: 2px;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.95rem;
	}
</style>
