<!--
	@component
	The squeeze theorem for x² sin(1/x): however far you zoom in towards 0, the wildly
	oscillating graph stays trapped between -x² and x², which both go to 0.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let z = $state(0);
	const w = $derived(10 ** -z);

	const f = (/** @type {number} */ x) => (x === 0 ? 0 : x * x * Math.sin(1 / x));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => x * x], {
			strokeColor: colors.red,
			dash: 2,
			highlight: false
		});
		board.create('functiongraph', [(/** @type {number} */ x) => -x * x], {
			strokeColor: colors.green,
			dash: 2,
			highlight: false
		});
		board.create('functiongraph', [f], {
			strokeColor: colors.blue,
			strokeWidth: 1.8,
			highlight: false
		});
		const refresh = () => board.setBoundingBox([-w, 1.3 * w * w, w, -1.3 * w * w], false);
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-1, 1.3, 1, -1.3]}
	height={330}
	{setup}
	deps={z}
	caption="Blue: x² sin(1/x). Red and green: the bounds x² and −x². Zoom in: the picture never escapes the funnel."
>
	<Slider label={'\\text{zoom}'} tex bind:value={z} min={0} max={3} step={0.05} digits={2} />
	<div class="readout">
		<Tex math={`\\text{window: } -${w.toPrecision(2)} \\le x \\le ${w.toPrecision(2)}`} />
		<Tex math={`|x^2 \\sin(1/x)| \\le x^2 \\le ${(w * w).toPrecision(2)}`} />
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
