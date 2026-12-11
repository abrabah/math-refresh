<!--
	@component
	Matrix powers through eigenvectors. A = P D P⁻¹ with fixed eigenvectors v1 = (2, 1),
	v2 = (-1, 1) and adjustable eigenvalues. Iterating x_{k+1} = A x_k multiplies the v1-part
	by λ1 and the v2-part by λ2 at every step, so the larger |λ| takes over.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt, texMatrix } from './spaces-linalg.js';

	const v1 = [2, 1];
	const v2 = [-1, 1];
	let l1 = $state(1.1);
	let l2 = $state(0.6);
	let k = $state(0);
	let x0 = $state([1, 2]);
	const K = 12;

	// c = P^{-1} x0 with P = [v1 v2], det P = 3
	const c = $derived([(x0[0] + x0[1]) / 3, (-x0[0] + 2 * x0[1]) / 3]);
	const point = (/** @type {number} */ j) => [c[0] * l1 ** j * v1[0] + c[1] * l2 ** j * v2[0], c[0] * l1 ** j * v1[1] + c[1] * l2 ** j * v2[1]];
	// A = P D P^{-1}
	const A = $derived([
		[(2 * l1 * 1 + -1 * l2 * -1) / 3, (2 * l1 * 1 + -1 * l2 * 2) / 3],
		[(1 * l1 * 1 + 1 * l2 * -1) / 3, (1 * l1 * 1 + 1 * l2 * 2) / 3]
	]);

	/** @param {any} board */
	function setup(board) {
		const far = 30;
		const line = (/** @type {number[]} */ v, /** @type {string} */ col) =>
			board.create('line', [[0, 0], v], { strokeColor: col, strokeOpacity: 0.35, strokeWidth: 2, fixed: true, highlight: false });
		line(v1, colors.red);
		line(v2, colors.green);
		board.create('text', [4.2, 2.45, 'v₁ line'], { color: colors.red, fixed: true });
		board.create('text', [-3.6, 3.9, 'v₂ line'], { color: colors.green, fixed: true });
		const X0 = board.create('point', [x0[0], x0[1]], { name: 'x₀', size: 5, color: colors.blue, label: { color: colors.blue, fontSize: 15 } });
		X0.on('drag', () => (x0 = [X0.X(), X0.Y()]));
		const path = board.create('curve', [[], []], { strokeColor: colors.blue, strokeWidth: 1.5, strokeOpacity: 0.6, highlight: false });
		path.updateDataArray = function () {
			const pts = Array.from({ length: k + 1 }, (_, j) => point(j)).map(([px, py]) => [Math.max(-far, Math.min(far, px)), Math.max(-far, Math.min(far, py))]);
			this.dataX = pts.map((p) => p[0]);
			this.dataY = pts.map((p) => p[1]);
		};
		const dots = Array.from({ length: K + 1 }, (_, j) =>
			board.create('point', [() => point(j)[0], () => point(j)[1]], { name: '', size: 2.5, color: colors.blue, fixed: true, showInfobox: false, highlight: false })
		);
		// decomposition of x_k into its two eigen-parts
		const O = board.create('point', [0, 0], { visible: false });
		const P1 = board.create('point', [() => c[0] * l1 ** k * v1[0], () => c[0] * l1 ** k * v1[1]], { visible: false });
		const Xk = board.create('point', [() => point(k)[0], () => point(k)[1]], { visible: false });
		board.create('arrow', [O, P1], { strokeColor: colors.red, strokeWidth: 3 });
		board.create('arrow', [P1, Xk], { strokeColor: colors.green, strokeWidth: 3 });
		board.create('arrow', [O, Xk], { strokeColor: colors.blue, strokeWidth: 2, dash: 2 });
		const update = () => dots.forEach((p, j) => p.setAttribute({ visible: j <= k }));
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-6, 6, 6, -6]} height={420} keepAspectRatio {setup} deps={[l1, l2, k, x0]} caption="Drag x₀. Red arrow: the v₁-part of xₖ. Green arrow: the v₂-part. Each step multiplies them by λ₁ and λ₂.">
	<div class="grid2">
		<Slider tex label="\lambda_1" bind:value={l1} min={-1.5} max={1.5} step={0.05} />
		<Slider tex label="\lambda_2" bind:value={l2} min={-1.5} max={1.5} step={0.05} />
	</div>
	<Slider label="step k" bind:value={k} min={0} max={K} step={1} />
	<div class="readout">
		<Tex math={`A = PDP^{-1} \\approx ${texMatrix(A)}`} />
		<Tex math={`\\mathbf{x}_{${k}} = A^{${k}}\\mathbf{x}_0 = ${fmt(c[0])}(${fmt(l1)})^{${k}}\\mathbf{v}_1 + ${fmt(c[1])}(${fmt(l2)})^{${k}}\\mathbf{v}_2`} />
	</div>
</JSXBoard>

<style>
	.grid2 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 1.5rem;
	}
	@media (max-width: 600px) {
		.grid2 {
			grid-template-columns: 1fr;
		}
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		align-items: center;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
