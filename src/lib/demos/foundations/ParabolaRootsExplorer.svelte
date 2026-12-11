<!--
	@component
	y = ax^2 + bx + c with sliders. Shows the roots (where the parabola meets the
	x-axis), the vertex, and the discriminant b^2 - 4ac that decides how many roots there are.
-->
<script>
	import { untrack } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { a: a0 = 1, b: b0 = -2, c: c0 = -3 } = $props();

	// sliders start at the prop values
	let a = $state(untrack(() => a0));
	let b = $state(untrack(() => b0));
	let c = $state(untrack(() => c0));

	const D = $derived(b * b - 4 * a * c);
	const isLinear = $derived(Math.abs(a) < 1e-9);
	const r1 = $derived(isLinear ? NaN : (-b - Math.sqrt(Math.max(0, D))) / (2 * a));
	const r2 = $derived(isLinear ? NaN : (-b + Math.sqrt(Math.max(0, D))) / (2 * a));
	const vx = $derived(isLinear ? NaN : -b / (2 * a));
	const vy = $derived(a * vx * vx + b * vx + c);
	const f2 = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();
	const signed = (/** @type {number} */ v) => (v < 0 ? `- ${f2(-v)}` : `+ ${f2(v)}`);

	const summary = $derived(
		isLinear
			? '\\text{With } a = 0 \\text{ this is a line, not a parabola.}'
			: Math.abs(D) < 1e-9
				? `\\Delta = 0:\\ \\text{one repeated root } x = ${f2(vx)}`
				: D > 0
					? `\\Delta > 0:\\ \\text{two roots } x = ${f2(Math.min(r1, r2))},\\ x = ${f2(Math.max(r1, r2))}`
					: `\\Delta < 0:\\ \\text{no real roots (the graph misses the x-axis)}`
	);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => a * x * x + b * x + c], { strokeColor: colors.blue });
		const P1 = board.create('point', [() => r1, 0], { name: '', fixed: true, color: colors.red, size: 5 });
		const P2 = board.create('point', [() => r2, 0], { name: '', fixed: true, color: colors.red, size: 5 });
		const V = board.create('point', [() => vx, () => vy], { name: 'vertex', fixed: true, color: colors.purple, size: 4, label: { offset: [8, -12] } });
		const A1 = board.create('point', [() => vx, 0], { visible: false });
		const A2 = board.create('point', [() => vx, 1], { visible: false });
		const axisLine = board.create('line', [A1, A2], { strokeColor: colors.purple, dash: 2, strokeWidth: 1, strokeOpacity: 0.6, fixed: true });
		const update = () => {
			const real = !isLinear && D >= -1e-9;
			P1.setAttribute({ visible: real });
			P2.setAttribute({ visible: real });
			V.setAttribute({ visible: !isLinear });
			axisLine.setAttribute({ visible: !isLinear });
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-6, 8, 6, -8]} height={360} {setup} deps={[a, b, c]} caption="Red points: the roots. Purple: the vertex and the axis of symmetry x = −b/(2a).">
	<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.1} />
	<Slider label="b" tex bind:value={b} min={-6} max={6} step={0.1} />
	<Slider label="c" tex bind:value={c} min={-6} max={6} step={0.1} />
	<div class="readout">
		<Tex math={`y = ${f2(a)}x^2 ${signed(b)}x ${signed(c)}`} />
		<Tex math={`\\Delta = b^2 - 4ac = ${f2(D)}`} />
		<span class="verdict"><Tex math={summary} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.5rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.verdict {
		color: #e05d5d;
	}
</style>
