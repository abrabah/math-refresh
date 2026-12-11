<!--
	@component
	Reach the target T with a·u + b·v. Set a and b with the sliders: a·u is drawn from the
	origin and b·v is attached to its tip. Drag u, v or T to make new puzzles.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { u0 = [2, 1], v0 = [-1, 1], target = [1, 5] } = $props();

	let a = $state(1);
	let b = $state(1);
	let u = $state([2, 1]);
	let v = $state([-1, 1]);
	let t = $state([1, 5]);
	let reveal = $state(false);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const reached = $derived([a * u[0] + b * v[0], a * u[1] + b * v[1]]);
	const miss = $derived(Math.hypot(reached[0] - t[0], reached[1] - t[1]));
	const det = $derived(u[0] * v[1] - u[1] * v[0]);
	// Cramer's rule for the exact coefficients
	const exact = $derived(
		Math.abs(det) < 1e-9 ? null : [(t[0] * v[1] - t[1] * v[0]) / det, (u[0] * t[1] - u[1] * t[0]) / det]
	);

	/** @param {any} board */
	function setup(board) {
		u = [...u0];
		v = [...v0];
		t = [...target];
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const U = board.create('point', u0, { name: 'u', snapToGrid: true, size: 4, color: colors.blue, label: { offset: [6, 8] } });
		const V = board.create('point', v0, { name: 'v', snapToGrid: true, size: 4, color: colors.red, label: { offset: [6, 8] } });
		const T = board.create('point', target, {
			name: 'T',
			snapToGrid: true,
			size: 6,
			face: 'x',
			color: colors.gold,
			label: { offset: [8, 8] }
		});
		U.on('drag', () => (u = [U.X(), U.Y()]));
		V.on('drag', () => (v = [V.X(), V.Y()]));
		T.on('drag', () => (t = [T.X(), T.Y()]));

		board.create('arrow', [O, U], { strokeColor: colors.blue, strokeWidth: 2, strokeOpacity: 0.5 });
		board.create('arrow', [O, V], { strokeColor: colors.red, strokeWidth: 2, strokeOpacity: 0.5 });

		const A = board.create('point', [() => a * U.X(), () => a * U.Y()], { visible: false });
		const R = board.create('point', [() => a * U.X() + b * V.X(), () => a * U.Y() + b * V.Y()], {
			name: '',
			fixed: true,
			size: 3,
			color: colors.purple
		});
		board.create('arrow', [O, A], { strokeColor: colors.blue, strokeWidth: 3.5 });
		board.create('arrow', [A, R], { strokeColor: colors.red, strokeWidth: 3.5 });
		board.create('arrow', [O, R], { strokeColor: colors.purple, strokeWidth: 1.5, dash: 2 });
	}
</script>

<JSXBoard bbox={[-7, 7, 7, -4]} height={400} grid keepAspectRatio {setup} deps={[a, b]} caption="Choose a and b so that a·u (blue) followed by b·v (red) lands on the target T. You can drag u, v and T too.">
	<Slider label="a" tex bind:value={a} min={-4} max={4} step={0.1} />
	<Slider label="b" tex bind:value={b} min={-4} max={4} step={0.1} />
	<div class="readout">
		<Tex math={`${fmt(a)}\\,\\mathbf u + ${fmt(b)}\\,\\mathbf v = (${fmt(reached[0])},\\ ${fmt(reached[1])})`} />
		{#if miss < 0.06}
			<strong class="hit">Target reached!</strong>
		{:else}
			<span>distance to T: {fmt(miss)}</span>
		{/if}
		<label><input type="checkbox" bind:checked={reveal} /> show exact a, b</label>
	</div>
	{#if reveal}
		<p class="exact">
			{#if exact}
				<Tex math={`a = ${fmt(exact[0])},\\quad b = ${fmt(exact[1])}`} />
			{:else}
				u and v are parallel: they only reach points on one line.
			{/if}
		</p>
	{/if}
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.hit {
		color: #2a9d8f;
	}
	.exact {
		margin: 0.3rem 0 0;
		text-align: center;
	}
</style>
