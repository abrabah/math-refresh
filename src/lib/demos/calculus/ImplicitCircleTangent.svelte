<!--
	@component
	Implicit differentiation on the circle x² + y² = r². Drag P around the circle:
	the tangent line has slope dy/dx = -x/y, perpendicular to the radius OP.
	No formula y = f(x) is needed, and it works on the top and bottom halves alike.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let r = $state(3);
	let px = $state(3 * Math.cos(1));
	let py = $state(3 * Math.sin(1));

	const vertical = $derived(Math.abs(py) < 1e-3);
	const slope = $derived(-px / py);

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], {
			name: 'O',
			fixed: true,
			size: 2,
			color: colors.ink,
			label: { offset: [-14, -10] }
		});
		const circle = board.create('circle', [O, () => r], {
			strokeColor: colors.blue,
			strokeWidth: 2.5,
			highlight: false
		});
		const P = board.create('glider', [px, py, circle], { name: 'P', size: 6, color: colors.red });
		const sync = () => {
			px = P.X();
			py = P.Y();
		};
		P.on('drag', sync);
		board.create('segment', [O, P], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 1.5,
			highlight: false
		});
		// tangent direction is (y, -x), perpendicular to the radius (x, y)
		board.create('line', [P, () => [P.X() + P.Y(), P.Y() - P.X()]], {
			strokeColor: colors.red,
			strokeWidth: 2,
			highlight: false
		});
		return () => {
			board.update();
			sync();
		};
	}
</script>

<JSXBoard
	bbox={[-5, 5, 5, -5]}
	keepAspectRatio
	height={380}
	{setup}
	deps={r}
	caption="Drag P. The red tangent line is always perpendicular to the radius OP."
>
	<Slider label="r" tex bind:value={r} min={1} max={4.5} step={0.1} digits={1} />
	<div class="readout">
		<Tex math={`P = (${px.toFixed(2)},\\ ${py.toFixed(2)})`} />
		{#if vertical}
			<Tex math={`\\frac{dy}{dx} = -\\frac{x}{y} \\text{ is undefined: vertical tangent}`} />
		{:else}
			<Tex
				math={`\\frac{dy}{dx} = -\\frac{x}{y} = -\\frac{${px.toFixed(2)}}{${py.toFixed(2)}} = ${slope.toFixed(3)}`}
			/>
		{/if}
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
