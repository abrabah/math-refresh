<!--
	@component
	Velocity of a falling body: no drag (v = g t), linear drag m v' = m g − b v,
	and quadratic drag m v' = m g − k v². Terminal velocities are shown dashed.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './ode.js';

	const g = 9.81;
	let m = $state(80);
	let b = $state(12);
	let k = $state(0.25);

	const vLin = $derived((m * g) / b);
	const vQuad = $derived(Math.sqrt((m * g) / k));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => g * t, 0, 30], {
			strokeColor: colors.gray,
			strokeWidth: 1.5
		});
		board.create(
			'functiongraph',
			[(/** @type {number} */ t) => vLin * (1 - Math.exp((-b * t) / m)), 0, 30],
			{ strokeColor: colors.blue }
		);
		board.create(
			'functiongraph',
			[(/** @type {number} */ t) => vQuad * Math.tanh((g * t) / vQuad), 0, 30],
			{ strokeColor: colors.red }
		);
		board.create('functiongraph', [() => vLin, 0, 30], {
			strokeColor: colors.blue,
			dash: 2,
			strokeWidth: 1
		});
		board.create('functiongraph', [() => vQuad, 0, 30], {
			strokeColor: colors.red,
			dash: 2,
			strokeWidth: 1
		});
		board.create('text', [25.5, -6, 't (s)'], { fontSize: 12, fixed: true });
		board.create('text', [0.4, 112, 'v (m/s)'], { fontSize: 12, fixed: true });
	}
</script>

<JSXBoard
	bbox={[-1.5, 120, 30, -10]}
	height={340}
	{setup}
	deps={[m, b, k]}
	caption="Grey: no air resistance. Blue: linear drag. Red: quadratic drag. Dashed: terminal velocities."
>
	<Slider label="mass m" bind:value={m} min={40} max={120} step={1} unit=" kg" />
	<Slider label="linear b" bind:value={b} min={4} max={30} step={0.5} unit=" kg/s" />
	<Slider label="quadratic k" bind:value={k} min={0.1} max={1} step={0.01} unit=" kg/m" />
	<div class="row">
		<span style:color={colors.blue}>
			<Tex math={`v_T^{\\text{lin}} = \\frac{mg}{b} = ${fmt(vLin, 1)}\\ \\text{m/s}`} />
		</span>
		<span style:color={colors.red}>
			<Tex math={`v_T^{\\text{quad}} = \\sqrt{\\frac{mg}{k}} = ${fmt(vQuad, 1)}\\ \\text{m/s}`} />
		</span>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		margin-top: 0.3rem;
	}
</style>
