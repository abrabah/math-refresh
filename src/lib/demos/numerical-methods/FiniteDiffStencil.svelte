<!--
	@component
	Forward vs central difference: the forward secant uses x and x+h, the central secant
	uses x−h and x+h. Compare their slopes with the true tangent as h changes.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const f = (/** @type {number} */ x) => Math.sin(1.5 * x) + 0.15 * x * x + 0.5;
	const df = (/** @type {number} */ x) => 1.5 * Math.cos(1.5 * x) + 0.3 * x;

	let h = $state(0.8);
	let a = $state(0.6);

	const fwd = $derived((f(a + h) - f(a)) / h);
	const cen = $derived((f(a + h) - f(a - h)) / (2 * h));
	const exact = $derived(df(a));

	/** @param {any} board */
	function setup(board) {
		const curve = board.create('functiongraph', [f], { strokeColor: colors.blue });
		const P = board.create('glider', [a, f(a), curve], {
			name: 'x',
			size: 5,
			color: colors.ink
		});
		P.on('drag', () => (a = P.X()));
		const Qp = board.create('point', [() => P.X() + h, () => f(P.X() + h)], { name: 'x+h', fixed: true, size: 3, color: colors.orange });
		const Qm = board.create('point', [() => P.X() - h, () => f(P.X() - h)], { name: 'x−h', fixed: true, size: 3, color: colors.purple });
		board.create('line', [P, Qp], { strokeColor: colors.orange, strokeWidth: 2 });
		board.create('line', [Qm, Qp], { strokeColor: colors.purple, strokeWidth: 2 });
		board.create('line', [P, () => [P.X() + 1, P.Y() + df(P.X())]], { strokeColor: colors.red, dash: 2, strokeWidth: 1.5 });
	}
</script>

<JSXBoard bbox={[-1.5, 3, 3.5, -1]} height={340} {setup} deps={h} caption="Drag x along the curve and shrink h. The central secant (purple) is parallel to the tangent (dashed red) far sooner than the forward secant (orange).">
	<Slider label="h" tex bind:value={h} min={0.02} max={1.5} step={0.01} />
	<div class="readout">
		<span style:color={colors.orange}><Tex math={`\\text{forward}: ${fwd.toFixed(4)}\\ (\\text{err } ${Math.abs(fwd - exact).toExponential(1)})`} /></span>
		<span style:color={colors.purple}><Tex math={`\\text{central}: ${cen.toFixed(4)}\\ (\\text{err } ${Math.abs(cen - exact).toExponential(1)})`} /></span>
		<span style:color={colors.red}><Tex math={`f'(x) = ${exact.toFixed(4)}`} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.92rem;
	}
</style>
