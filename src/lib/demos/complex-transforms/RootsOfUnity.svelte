<!--
	@component
	The n-th roots of a complex number w = r e^{iφ}. They sit on a circle of radius r^{1/n}
	and form a regular n-gon. With r = 1 and φ = 0 they are the n-th roots of unity.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const MAX = 12;
	let n = $state(5);
	let r = $state(1);
	let phi = $state(0);

	const rho = $derived(Math.pow(r, 1 / n));
	const root = (/** @type {number} */ k) => [
		rho * Math.cos((phi + 2 * Math.PI * k) / n),
		rho * Math.sin((phi + 2 * Math.PI * k) / n)
	];

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		board.create('circle', [O, () => rho], { strokeColor: colors.gray, strokeWidth: 1, dash: 2, fixed: true });
		const poly = board.create('curve', [[], []], { strokeColor: colors.purple, strokeWidth: 2, fillColor: colors.purple, fillOpacity: 0.08 });
		poly.updateDataArray = function () {
			const xs = [];
			const ys = [];
			for (let k = 0; k <= n; k++) {
				const [x, y] = root(k % n);
				xs.push(x);
				ys.push(y);
			}
			this.dataX = xs;
			this.dataY = ys;
		};
		const W = board.create('point', [() => r * Math.cos(phi), () => r * Math.sin(phi)], {
			name: 'w',
			fixed: true,
			size: 5,
			color: colors.orange
		});
		board.create('segment', [O, W], { strokeColor: colors.orange, dash: 2, strokeWidth: 1.5 });
		/** @type {any[]} */
		const pts = [];
		for (let k = 0; k < MAX; k++) {
			pts.push(
				board.create('point', [() => root(k)[0], () => root(k)[1]], {
					name: `z${k}`.replace(/(\d+)/, '<sub>$1</sub>'),
					fixed: true,
					size: k === 0 ? 5 : 4,
					color: k === 0 ? colors.red : colors.blue
				})
			);
		}
		const refresh = () => pts.forEach((p, k) => p.setAttribute({ visible: k < n }));
		refresh();
		return refresh;
	}
</script>

<JSXBoard bbox={[-2.4, 2.4, 2.4, -2.4]} height={400} keepAspectRatio grid {setup} deps={[n, r, phi]} caption="The n-th roots of w (orange) form a regular n-gon on a circle of radius r^(1/n). Set r = 1, φ = 0 for the roots of unity.">
	<Slider label="n" tex bind:value={n} min={2} max={MAX} step={1} digits={0} />
	<Slider label="r = |w|" tex bind:value={r} min={0.1} max={2} step={0.05} digits={2} />
	<Slider label="\varphi = \arg w" tex bind:value={phi} min={0} max={6.28} step={0.01} digits={2} />
	<div class="readout">
		<Tex math={`z_k = ${r.toFixed(2)}^{1/${n}}\\, e^{\\,i\\,(${phi.toFixed(2)} + 2\\pi k)/${n}}, \\quad k = 0, 1, \\dots, ${n - 1}; \\qquad |z_k| = ${rho.toFixed(3)}, \\quad \\text{spacing } \\tfrac{360^\\circ}{${n}} = ${(360 / n).toFixed(1)}^\\circ`} />
	</div>
</JSXBoard>

<style>
	.readout {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
