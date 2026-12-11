<!--
	@component
	Why L'Hôpital's rule works: zoom in on two functions f and g that both vanish at x = a.
	Up close both look like straight lines through (a, 0), so f/g ≈ (slope of f)/(slope of g) = f'(a)/g'(a).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const examples = [
		{ f: (/** @type {number} */ x) => Math.sin(x), g: (/** @type {number} */ x) => x, ft: '\\sin x', gt: 'x', a: 0, limit: '1' },
		{ f: (/** @type {number} */ x) => Math.log(x), g: (/** @type {number} */ x) => x - 1, ft: '\\ln x', gt: 'x - 1', a: 1, limit: '1' },
		{ f: (/** @type {number} */ x) => Math.exp(2 * x) - 1, g: (/** @type {number} */ x) => Math.sin(x), ft: 'e^{2x} - 1', gt: '\\sin x', a: 0, limit: '2' },
		{ f: (/** @type {number} */ x) => 1 - Math.cos(x), g: (/** @type {number} */ x) => x * x, ft: '1 - \\cos x', gt: 'x^2', a: 0, limit: '\\tfrac12' }
	];

	let which = $state(0);
	let zoom = $state(1.5);
	let h = $state(0.5);

	const ex = $derived(examples[which]);
	const F = (/** @type {number} */ x) => examples[which].f(x);
	const G = (/** @type {number} */ x) => examples[which].g(x);
	const deriv = (/** @type {(x: number) => number} */ fn, /** @type {number} */ x) => (fn(x + 1e-6) - fn(x - 1e-6)) / 2e-6;

	const xh = $derived(ex.a + h);
	const ratio = $derived(ex.f(xh) / ex.g(xh));
	const dratio = $derived(deriv(ex.f, xh) / deriv(ex.g, xh));
	const fa = $derived(deriv(ex.f, ex.a));
	const ga = $derived(deriv(ex.g, ex.a));

	/** @param {any} board */
	function setup(board) {
		const dom = (/** @type {(x: number) => number} */ fn) => (/** @type {number} */ x) => (which === 1 && x <= 0 ? NaN : fn(x));
		board.create('functiongraph', [dom(F)], { strokeColor: colors.blue, highlight: false });
		board.create('functiongraph', [dom(G)], { strokeColor: colors.red, highlight: false });
		// tangent lines at a
		board.create('functiongraph', [(/** @type {number} */ x) => deriv(F, examples[which].a) * (x - examples[which].a)], { strokeColor: colors.blue, dash: 2, strokeWidth: 1, highlight: false });
		board.create('functiongraph', [(/** @type {number} */ x) => deriv(G, examples[which].a) * (x - examples[which].a)], { strokeColor: colors.red, dash: 2, strokeWidth: 1, highlight: false });
		board.create('point', [() => examples[which].a + h, () => F(examples[which].a + h)], { name: '', fixed: true, color: colors.blue, size: 3 });
		board.create('point', [() => examples[which].a + h, () => G(examples[which].a + h)], { name: '', fixed: true, color: colors.red, size: 3 });
		board.create('segment', [[() => examples[which].a + h, () => F(examples[which].a + h)], [() => examples[which].a + h, () => G(examples[which].a + h)]], { strokeColor: colors.gray, dash: 1 });
		const update = () => {
			const a = examples[which].a;
			board.setBoundingBox([a - zoom, zoom * 1.3, a + zoom, -zoom * 1.3], false);
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-1.5, 2, 1.5, -2]} height={340} {setup} deps={[which, zoom, h]} caption="f (blue) and g (red) with their tangent lines at x = a (dashed). Zoom in: near a the curves become indistinguishable from their tangents.">
	<div class="row">
		{#each examples as e, i (i)}
			<button class="chip" class:active={which === i} onclick={() => { which = i; h = Math.min(h, zoom); }}>
				<Tex math={`\\lim_{x\\to ${e.a}} \\frac{${e.ft}}{${e.gt}}`} />
			</button>
		{/each}
	</div>
	<Slider label="zoom" bind:value={zoom} min={0.05} max={2} step={0.01} digits={2} />
	<Slider label="h" tex bind:value={h} min={0.001} max={Math.min(zoom, 1)} step={0.001} digits={3} />
	<div class="readout">
		<Tex math={`\\frac{f(a+h)}{g(a+h)} = ${ratio.toFixed(5)}`} />
		<Tex math={`\\frac{f'(a+h)}{g'(a+h)} = ${Number.isFinite(dratio) ? dratio.toFixed(5) : '\\text{undefined}'}`} />
		<span class="target"><Tex math={`\\text{limit} = ${ex.limit}`} /></span>
	</div>
	<p class="note">
		Tangent slopes at <Tex math="a" />: <Tex math={`f'(a) = ${fa.toFixed(3)},\\ g'(a) = ${ga.toFixed(3)}`} />.
		{#if Math.abs(ga) < 1e-4}Both slopes are 0 here, so the first-order picture is 0/0 again: apply the rule a second time.{/if}
	</p>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.chip {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 10px;
		padding: 0.2rem 0.6rem;
		cursor: pointer;
		font: inherit;
		font-size: 0.85rem;
	}
	.chip.active {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 15%, transparent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.target {
		color: #e05d5d;
	}
	.note {
		font-size: 0.85rem;
		color: var(--text-muted);
		margin: 0.4rem 0 0;
	}
</style>
