<!--
	@component
	Drag the point P along the curve and shrink h: the secant line through P and Q
	turns into the tangent line, and its slope approaches the derivative.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { fn = (/** @type {number} */ x) => 0.25 * x ** 3 - x + 1, start = 1 } = $props();

	let h = $state(1.5);
	let a = $state(1);

	const f = (/** @type {number} */ x) => fn(x);
	const slope = $derived((f(a + h) - f(a)) / h);
	// numerical derivative, used only to draw the tangent for comparison
	const tangentSlope = $derived((f(a + 1e-6) - f(a - 1e-6)) / 2e-6);

	/** @param {any} board */
	function setup(board) {
		a = start;
		const curve = board.create('functiongraph', [f], { strokeColor: colors.blue });
		const P = board.create('glider', [start, f(start), curve], { name: 'P', size: 5, color: colors.red });
		P.on('drag', () => (a = P.X()));
		const Q = board.create('point', [() => P.X() + h, () => f(P.X() + h)], { name: 'Q', fixed: true, color: colors.purple, size: 4 });
		board.create('line', [P, Q], { strokeColor: colors.purple, strokeWidth: 2 });
		board.create('line', [P, () => [P.X() + 1, P.Y() + tangentSlope]], {
			strokeColor: colors.red,
			dash: 2,
			strokeWidth: 1.5,
			strokeOpacity: 0.6
		});
		// rise and run
		const corner = board.create('point', [() => Q.X(), () => P.Y()], { visible: false });
		board.create('segment', [P, corner], { strokeColor: colors.gray, dash: 1 });
		board.create('segment', [corner, Q], { strokeColor: colors.gray, dash: 1 });
	}
</script>

<JSXBoard bbox={[-3.5, 5, 4.5, -2.5]} height={360} {setup} deps={h} caption="Drag P along the curve. Shrink h and watch the secant (purple) approach the tangent (dashed red).">
	<Slider label="h" tex bind:value={h} min={0.01} max={2.5} step={0.01} />
	<div class="readout">
		<Tex math={`\\text{secant slope} = \\frac{f(${a.toFixed(2)} + ${h.toFixed(2)}) - f(${a.toFixed(2)})}{${h.toFixed(2)}} = ${slope.toFixed(3)}`} />
		<span class="target"><Tex math={`f'(${a.toFixed(2)}) \\approx ${tangentSlope.toFixed(3)}`} /></span>
	</div>
</JSXBoard>

<style>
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
</style>
