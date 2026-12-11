<!--
	@component
	A function and its mirror image in the line y = x. Drag P along the graph of f:
	its partner P' swaps the coordinates and traces the inverse. For a function that
	is not one-to-one the mirror image fails the vertical line test.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	const options = [
		{ id: 'line', name: '2x + 1', f: (/** @type {number} */ x) => 2 * x + 1, tex: 'f(x) = 2x + 1', inv: 'f^{-1}(x) = \\frac{x - 1}{2}' },
		{ id: 'cube', name: 'x³', f: (/** @type {number} */ x) => x ** 3, tex: 'f(x) = x^3', inv: 'f^{-1}(x) = \\sqrt[3]{x}' },
		{ id: 'exp', name: '2ˣ', f: (/** @type {number} */ x) => 2 ** x, tex: 'f(x) = 2^x', inv: 'f^{-1}(x) = \\log_2 x' },
		{ id: 'square', name: 'x² (all x)', f: (/** @type {number} */ x) => x * x, tex: 'f(x) = x^2', inv: '\\text{no inverse: the mirror image is not a function}' },
		{
			id: 'half',
			name: 'x² (x ≥ 0)',
			f: (/** @type {number} */ x) => (x >= 0 ? x * x : NaN),
			tex: 'f(x) = x^2,\\ x \\ge 0',
			inv: 'f^{-1}(x) = \\sqrt{x}'
		}
	];

	let choice = $state('line');
	let a = $state(0.8);

	const current = $derived(options.find((o) => o.id === choice) ?? options[0]);
	const F = (/** @type {number} */ x) => current.f(x);
	const b = $derived(F(a));
	const fmt = (/** @type {number} */ v) => (Number.isFinite(v) ? String(Math.round(v * 100) / 100) : '–');

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => x], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5, highlight: false });
		const graph = board.create('functiongraph', [(/** @type {number} */ x) => F(x)], { strokeColor: colors.blue, highlight: false });
		board.create('curve', [(/** @type {number} */ t) => F(t), (/** @type {number} */ t) => t, -6, 6], {
			strokeColor: colors.red,
			strokeWidth: 2.5,
			highlight: false
		});
		const P = board.create('glider', [a, F(a), graph], { name: 'P', size: 5, color: colors.blue });
		P.on('drag', () => (a = P.X()));
		const Q = board.create('point', [() => P.Y(), () => P.X()], { name: "P'", fixed: true, size: 5, color: colors.red });
		board.create('segment', [P, Q], { strokeColor: colors.purple, dash: 1, strokeWidth: 1.5, highlight: false });
		return () => {
			if (choice === 'half' && a < 0) a = 0.8;
			P.moveTo([a, F(a)]);
		};
	}
</script>

<JSXBoard bbox={[-5, 5, 5, -5]} height={380} keepAspectRatio {setup} deps={{ choice }} caption="Blue: f. Red: its reflection in the dashed line y = x. Drag P; its mirror partner P' has the coordinates swapped.">
	<div class="choices">
		{#each options as o (o.id)}
			<button class:active={choice === o.id} onclick={() => (choice = o.id)}>{o.name}</button>
		{/each}
	</div>
	<div class="readout">
		<span><Tex math={current.tex} /></span>
		<span><Tex math={`P = (${fmt(a)},\\ ${fmt(b)})`} /> ↔ <Tex math={`P' = (${fmt(b)},\\ ${fmt(a)})`} /></span>
		<span class="inv"><Tex math={current.inv} /></span>
	</div>
</JSXBoard>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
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
		gap: 0.4rem 1.4rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.inv {
		color: #e05d5d;
	}
</style>
