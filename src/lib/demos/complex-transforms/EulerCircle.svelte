<!--
	@component
	The point e^{iθ} runs around the unit circle. Its real part (cos θ, red) and imaginary
	part (sin θ, green) are drawn as projections, and the imaginary part is unrolled into
	a sine wave on the right. Use the slider or press Play.
-->
<script>
	import { onDestroy } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let theta = $state(Math.PI / 4);
	let playing = $state(false);
	/** @type {number | undefined} */
	let raf;
	/** @type {number | undefined} */
	let last;

	const x0 = 1.8; // where the unrolled sine starts
	const TWO_PI = 2 * Math.PI;

	function tick(/** @type {number} */ now) {
		if (last !== undefined) theta = (theta + ((now - last) / 1000) * 1.2) % TWO_PI;
		last = now;
		raf = requestAnimationFrame(tick);
	}
	function toggle() {
		playing = !playing;
		if (playing) {
			last = undefined;
			raf = requestAnimationFrame(tick);
		} else if (raf !== undefined) cancelAnimationFrame(raf);
	}
	onDestroy(() => {
		if (raf !== undefined) cancelAnimationFrame(raf);
	});

	const c = $derived(Math.cos(theta));
	const s = $derived(Math.sin(theta));
	const f = (/** @type {number} */ v) => (Math.abs(v) < 0.0005 ? '0.000' : v.toFixed(3));

	/** @param {any} board */
	function setup(board) {
		const hidden = (/** @type {any[]} */ xy) => board.create('point', xy, { visible: false, fixed: true });
		const O = hidden([0, 0]);
		board.create('circle', [O, 1], { strokeColor: colors.gray, strokeWidth: 1.5, fixed: true });
		const P = board.create('point', [() => Math.cos(theta), () => Math.sin(theta)], {
			name: 'e<sup>iθ</sup>',
			fixed: true,
			size: 5,
			color: colors.blue,
			label: { offset: [8, 12] }
		});
		board.create('arrow', [O, P], { strokeColor: colors.blue, strokeWidth: 2.5 });
		const Px = board.create('point', [() => Math.cos(theta), 0], { visible: false });
		const Py = board.create('point', [0, () => Math.sin(theta)], { visible: false });
		board.create('segment', [O, Px], { strokeColor: colors.red, strokeWidth: 4 });
		board.create('segment', [O, Py], { strokeColor: colors.green, strokeWidth: 4 });
		board.create('segment', [P, Px], { strokeColor: colors.red, dash: 2, strokeWidth: 1 });
		board.create('segment', [P, Py], { strokeColor: colors.green, dash: 2, strokeWidth: 1 });
		board.create('angle', [hidden([1, 0]), O, P], { radius: 0.3, name: 'θ', fillColor: colors.orange, strokeColor: colors.orange });

		// unrolled sine
		board.create('functiongraph', [(/** @type {number} */ x) => Math.sin(x - x0), x0, x0 + TWO_PI], {
			strokeColor: colors.green,
			strokeOpacity: 0.35,
			strokeWidth: 2
		});
		board.create('functiongraph', [(/** @type {number} */ x) => Math.sin(x - x0), x0, () => x0 + theta], {
			strokeColor: colors.green,
			strokeWidth: 3
		});
		const S = board.create('point', [() => x0 + theta, () => Math.sin(theta)], { name: '', fixed: true, size: 4, color: colors.green });
		board.create('segment', [P, S], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
		board.create('segment', [hidden([x0, -1.3]), hidden([x0, 1.3])], { strokeColor: '#c9cfd8', strokeWidth: 1, fixed: true });
		board.create('text', [x0 + TWO_PI - 0.6, 1.25, 'sin θ'], { strokeColor: colors.green, fixed: true });
	}
</script>

<JSXBoard bbox={[-1.5, 1.5, 8.4, -1.5]} height={300} keepAspectRatio {setup} deps={theta} caption="The point e^(iθ) on the unit circle. Its height, sin θ, traced against θ, is a sine wave.">
	<div class="row">
		<button class="btn small" onclick={toggle}>{playing ? 'Pause' : 'Play'}</button>
		<div class="grow"><Slider label="\theta" tex bind:value={theta} min={0} max={TWO_PI} step={0.01} digits={2} /></div>
	</div>
	<div class="readout">
		<Tex math={`e^{i\\,${theta.toFixed(2)}} = \\cos(${theta.toFixed(2)}) + i\\sin(${theta.toFixed(2)}) = {\\color{#e05d5d}${f(c)}} + {\\color{#2a9d8f}${f(s)}}\\,i, \\qquad \\theta = ${((theta * 180) / Math.PI).toFixed(1)}^\\circ`} />
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.grow {
		flex: 1;
	}
	.readout {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
