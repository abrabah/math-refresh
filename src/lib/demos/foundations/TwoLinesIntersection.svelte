<!--
	@component
	Two lines y = m1 x + k1 and y = m2 x + k2. Their intersection point is the
	solution of the system. Parallel lines: no solution. Same line: infinitely many.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let m1 = $state(1);
	let k1 = $state(1);
	let m2 = $state(-0.5);
	let k2 = $state(4);

	const eps = 1e-9;
	const parallel = $derived(Math.abs(m1 - m2) < eps);
	const same = $derived(parallel && Math.abs(k1 - k2) < eps);
	const x = $derived(parallel ? NaN : (k2 - k1) / (m1 - m2));
	const y = $derived(m1 * x + k1);
	const f2 = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();
	const line = (/** @type {number} */ m, /** @type {number} */ k) => `y = ${f2(m)}x ${k < 0 ? '-' : '+'} ${f2(Math.abs(k))}`;

	const verdict = $derived(
		same
			? '\\text{Same line: infinitely many solutions.}'
			: parallel
				? '\\text{Parallel lines: no solution.}'
				: `\\text{One solution: } (x, y) = (${f2(x)},\\ ${f2(y)})`
	);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => m1 * t + k1], { strokeColor: colors.blue });
		board.create('functiongraph', [(/** @type {number} */ t) => m2 * t + k2], { strokeColor: colors.red, dash: 2 });
		const P = board.create('point', [() => x, () => y], { name: 'solution', fixed: true, color: colors.green, size: 5, label: { offset: [8, 12] } });
		const update = () => P.setAttribute({ visible: !parallel });
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-8, 8, 8, -8]} height={360} {setup} deps={[m1, k1, m2, k2]} caption="Blue: first equation. Red dashed: second equation. The green point satisfies both.">
	<div class="pair">
		<Slider label="m_1" tex bind:value={m1} min={-3} max={3} step={0.25} />
		<Slider label="m_2" tex bind:value={m2} min={-3} max={3} step={0.25} />
		<Slider label="k_1" tex bind:value={k1} min={-6} max={6} step={0.5} />
		<Slider label="k_2" tex bind:value={k2} min={-6} max={6} step={0.5} />
	</div>
	<div class="readout">
		<span style:color={colors.blue}><Tex math={line(m1, k1)} /></span>
		<span style:color={colors.red}><Tex math={line(m2, k2)} /></span>
		<span style:color={colors.green}><Tex math={verdict} /></span>
	</div>
</JSXBoard>

<style>
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0 1.5rem;
	}
	@media (max-width: 640px) {
		.pair {
			grid-template-columns: 1fr;
		}
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem 1.5rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
