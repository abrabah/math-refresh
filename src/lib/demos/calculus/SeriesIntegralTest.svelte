<!--
	@component
	The integral test for p-series: rectangles of height 1/n^p and width 1 sit on top of
	(or under) the curve y = 1/x^p, so the sum and the integral share their fate.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let p = $state(1);
	let N = $state(8);

	const f = (/** @type {number} */ x) => x ** -p;
	const sum = $derived(Array.from({ length: N }, (_, i) => (i + 1) ** -p).reduce((a, b) => a + b, 0));
	// integral of x^{-p} from 1 to N+1
	const integral = $derived(Math.abs(p - 1) < 1e-9 ? Math.log(N + 1) : ((N + 1) ** (1 - p) - 1) / (1 - p));
	const limitTex = $derived(p > 1 ? `\\int_1^\\infty x^{-${p.toFixed(2)}}\\,dx = \\frac{1}{p-1} = ${(1 / (p - 1)).toFixed(3)}` : '\\int_1^\\infty x^{-p}\\,dx = \\infty');

	/** @param {any} board */
	function setup(board) {
		board.create('riemannsum', [f, () => N, 'left', 1, () => N + 1], {
			fillColor: colors.blue,
			fillOpacity: 0.25,
			strokeColor: colors.blue,
			strokeWidth: 1,
			highlight: false
		});
		board.create('riemannsum', [f, () => N, 'right', 1, () => N + 1], {
			fillColor: colors.orange,
			fillOpacity: 0.35,
			strokeColor: colors.orange,
			strokeWidth: 1,
			highlight: false
		});
		board.create('functiongraph', [f, 0.45, 20], { strokeColor: colors.red, strokeWidth: 2.5, highlight: false });
	}
</script>

<JSXBoard bbox={[-0.5, 1.4, 13, -0.15]} height={320} {setup} deps={[p, N]} caption="Blue boxes (left endpoints) have total area 1 + 1/2^p + … + 1/N^p and lie above the curve; orange boxes (right endpoints) lie below it.">
	<Slider label="p" tex bind:value={p} min={0.5} max={3} step={0.05} />
	<Slider label="N" tex bind:value={N} min={1} max={12} step={1} />
	<div class="readout">
		<Tex math={`\\sum_{n=1}^{${N}} \\frac{1}{n^{p}} = ${sum.toFixed(4)}`} />
		<Tex math={`\\int_1^{${N + 1}} \\frac{dx}{x^{p}} = ${integral.toFixed(4)}`} />
		<span class="lim"><Tex math={limitTex} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.lim {
		color: #7b61c9;
	}
</style>
