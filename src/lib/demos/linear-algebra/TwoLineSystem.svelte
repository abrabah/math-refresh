<!--
	@component
	A 2×2 linear system drawn as two lines. Change the coefficients and watch the lines
	cross (one solution), become parallel (no solution) or coincide (infinitely many).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a1 = $state(1);
	let b1 = $state(1);
	let c1 = $state(3);
	let a2 = $state(1);
	let b2 = $state(-1);
	let c2 = $state(1);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const det = $derived(a1 * b2 - a2 * b1);
	const kind = $derived.by(() => {
		if (Math.abs(det) > 1e-9) return 'one';
		// parallel or identical: compare the augmented 2×2 minors
		const m1 = a1 * c2 - a2 * c1;
		const m2 = b1 * c2 - b2 * c1;
		return Math.abs(m1) < 1e-9 && Math.abs(m2) < 1e-9 ? 'many' : 'none';
	});
	const sol = $derived(kind === 'one' ? [(c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det] : [NaN, NaN]);

	/** @param {number} a @param {number} b @param {number} c */
	const eq = (a, b, c) => `${fmt(a)}x ${b < 0 ? '-' : '+'} ${fmt(Math.abs(b))}y = ${fmt(c)}`;

	/** @param {any} board */
	function setup(board) {
		// JSXGraph line [k, a, b] means k + a·x + b·y = 0
		board.create('line', [() => -c1, () => a1, () => b1], { strokeColor: colors.blue, strokeWidth: 3 });
		board.create('line', [() => -c2, () => a2, () => b2], { strokeColor: colors.red, strokeWidth: 3, dash: 2 });
		const S = board.create('point', [() => (kind === 'one' ? sol[0] : 0), () => (kind === 'one' ? sol[1] : 0)], {
			name: '',
			fixed: true,
			size: 5,
			color: colors.green
		});
		const update = () => S.setAttribute({ visible: kind === 'one' });
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-6, 6, 6, -6]} height={360} grid keepAspectRatio {setup} deps={[a1, b1, c1, a2, b2, c2]} caption="Each equation is a line. The solution of the system is where the lines meet.">
	<div class="grid">
		<div class="eq blue">
			<Tex math={eq(a1, b1, c1)} />
			<Slider label="a_1" tex bind:value={a1} min={-4} max={4} step={0.5} />
			<Slider label="b_1" tex bind:value={b1} min={-4} max={4} step={0.5} />
			<Slider label="c_1" tex bind:value={c1} min={-6} max={6} step={0.5} />
		</div>
		<div class="eq red">
			<Tex math={eq(a2, b2, c2)} />
			<Slider label="a_2" tex bind:value={a2} min={-4} max={4} step={0.5} />
			<Slider label="b_2" tex bind:value={b2} min={-4} max={4} step={0.5} />
			<Slider label="c_2" tex bind:value={c2} min={-6} max={6} step={0.5} />
		</div>
	</div>
	<p class="verdict">
		{#if kind === 'one'}
			<strong>One solution:</strong> <Tex math={`(x, y) = (${fmt(sol[0])},\\ ${fmt(sol[1])})`} />
		{:else if kind === 'none'}
			<strong>No solution:</strong> the lines are parallel and never meet.
		{:else}
			<strong>Infinitely many solutions:</strong> both equations describe the same line.
		{/if}
	</p>
</JSXBoard>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
		gap: 0.3rem 1.5rem;
	}
	.eq {
		border-left: 4px solid;
		padding-left: 0.6rem;
	}
	.blue {
		border-color: #3d7dd8;
	}
	.red {
		border-color: #e05d5d;
	}
	.verdict {
		margin: 0.5rem 0 0;
		text-align: center;
	}
</style>
