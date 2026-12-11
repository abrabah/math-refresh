<!--
	@component
	A ladder of length L slides down a wall. The foot moves away from the wall at a
	constant rate dx/dt; the readout shows how fast the top slides down, dy/dt = -(x/y) dx/dt.
	Press Play to animate, or drag the x slider.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { length = 5 } = $props();

	let x = $state(1.5);
	let rate = $state(0.5);
	let playing = $state(false);

	const L = $derived(length);
	const y = $derived(Math.sqrt(Math.max(L * L - x * x, 0)));
	const dydt = $derived(y > 1e-9 ? (-x / y) * rate : -Infinity);

	/** @type {number} */
	let frame = 0;
	function toggle() {
		if (playing) {
			playing = false;
			cancelAnimationFrame(frame);
			return;
		}
		if (x >= L - 0.05) x = 0.5;
		playing = true;
		let last = performance.now();
		const step = (/** @type {number} */ now) => {
			const dt = (now - last) / 1000;
			last = now;
			x = Math.min(x + rate * dt, L - 0.01);
			if (x >= L - 0.01 || !playing) {
				playing = false;
				return;
			}
			frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
	}

	$effect(() => () => cancelAnimationFrame(frame));

	/** @param {any} board */
	function setup(board) {
		board.create('segment', [[0, 0], [0, 6]], { strokeColor: colors.ink, strokeWidth: 4, fixed: true });
		board.create('segment', [[0, 0], [6, 0]], { strokeColor: colors.ink, strokeWidth: 4, fixed: true });
		const foot = board.create('point', [() => x, 0], { name: 'foot', fixed: true, color: colors.blue, size: 4 });
		const top = board.create('point', [0, () => y], { name: 'top', fixed: true, color: colors.red, size: 4 });
		board.create('segment', [foot, top], { strokeColor: colors.orange, strokeWidth: 6 });
		board.create('text', [() => x / 2, -0.35, () => `x = ${x.toFixed(2)}`], { anchorX: 'middle', color: colors.blue });
		board.create('text', [0.15, () => y / 2, () => `y = ${y.toFixed(2)}`], { color: colors.red });
	}
</script>

<JSXBoard bbox={[-1, 6, 6.5, -1]} height={340} keepAspectRatio {setup} deps={[x, rate]} caption="The foot moves at a steady rate, but the top does not. Watch dy/dt as the ladder nears the floor.">
	<Slider label={"x\\text{ (m)}"} tex bind:value={x} min={0.1} max={length - 0.05} step={0.01} />
	<Slider label={"dx/dt\\text{ (m/s)}"} tex bind:value={rate} min={0.1} max={1.5} step={0.05} />
	<div class="row">
		<button class="btn small" onclick={toggle}>{playing ? 'Pause' : 'Play'}</button>
		<Tex math={`\\frac{dy}{dt} = -\\frac{x}{y}\\,\\frac{dx}{dt} = -\\frac{${x.toFixed(2)}}{${y.toFixed(2)}}\\cdot ${rate.toFixed(2)} = ${Number.isFinite(dydt) ? dydt.toFixed(3) : '-\\infty'}\\ \\text{m/s}`} />
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
		margin-top: 0.4rem;
	}
</style>
