<!--
	@component
	Two nearly parallel lines x + y = 2 and x + (1+ε)y = 2 + ε + δ.
	Their intersection is the solution of a 2×2 system. When ε is small the system is
	ill-conditioned: a tiny change δ in the right-hand side moves the solution a lot.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let eps = $state(0.2);
	let delta = $state(0.02);

	const sol = $derived({ x: 1 - delta / eps, y: 1 + delta / eps });
	const kappa = $derived((2 + eps) ** 2 / eps);
	const relB = $derived(Math.abs(delta) / (2 + eps));
	const relX = $derived(Math.abs(delta / eps));

	/** @param {any} board */
	function setup(board) {
		board.create('line', [-2, 1, 1], { strokeColor: colors.blue, strokeWidth: 2, name: 'x + y = 2', withLabel: false });
		board.create('line', [() => -(2 + eps), 1, () => 1 + eps], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5 });
		board.create('line', [() => -(2 + eps + delta), 1, () => 1 + eps], { strokeColor: colors.red, strokeWidth: 2 });
		board.create('point', [1, 1], { name: 'original', fixed: true, color: colors.gray, size: 3 });
		board.create('point', [() => sol.x, () => sol.y], { name: 'new solution', fixed: true, color: colors.red, size: 4 });
	}
</script>

<JSXBoard bbox={[-2, 4, 4, -2]} height={360} {setup} deps={[eps, delta]} caption="Blue: x + y = 2. Dashed: x + (1+ε)y = 2 + ε (solution (1, 1)). Red: the same line with its right-hand side nudged by δ.">
	<Slider label="\varepsilon" tex bind:value={eps} min={0.01} max={1} step={0.01} />
	<Slider label="\delta" tex bind:value={delta} min={-0.05} max={0.05} step={0.001} />
	<div class="readout">
		<Tex math={`x = (${sol.x.toFixed(3)},\\ ${sol.y.toFixed(3)})`} />
		<Tex math={`\\kappa_\\infty(A) = \\frac{(2+\\varepsilon)^2}{\\varepsilon} \\approx ${kappa.toFixed(0)}`} />
		<Tex math={`\\text{rel. change in } b \\approx ${relB.toExponential(1)},\\ \\text{in } x: ${relX.toExponential(1)}`} />
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.92rem;
	}
</style>
