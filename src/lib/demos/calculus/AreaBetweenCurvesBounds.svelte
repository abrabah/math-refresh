<!--
	@component
	Area between f(x) = x and g(x) = x² − 2 with draggable bounds a and b.
	Green where f is on top, red where g is on top. Compares the signed integral ∫(f − g)
	with the true area ∫|f − g|.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	const f = (/** @type {number} */ x) => x;
	const g = (/** @type {number} */ x) => x * x - 2;

	let a = $state(-1);
	let b = $state(2);

	/** Simpson's rule on [lo, hi] */
	function integrate(/** @type {(x: number) => number} */ h, /** @type {number} */ lo, /** @type {number} */ hi) {
		const n = 400;
		const dx = (hi - lo) / n;
		let sum = h(lo) + h(hi);
		for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * h(lo + i * dx);
		return (sum * dx) / 3;
	}
	const lo = $derived(Math.min(a, b));
	const hi = $derived(Math.max(a, b));
	const signed = $derived(integrate((x) => f(x) - g(x), lo, hi));
	const area = $derived(integrate((x) => Math.abs(f(x) - g(x)), lo, hi));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [f], { strokeColor: colors.blue, highlight: false });
		board.create('functiongraph', [g], { strokeColor: colors.purple, highlight: false });

		/** region where `top` is above `bottom`, collapsed to zero width elsewhere */
		const region = (/** @type {(x: number) => number} */ top, /** @type {(x: number) => number} */ bottom, /** @type {string} */ color) => {
			const c = board.create('curve', [[0], [0]], { fillColor: color, fillOpacity: 0.35, strokeWidth: 0, highlight: false });
			c.updateDataArray = function () {
				const xs = [];
				const ys = [];
				const n = 200;
				for (let i = 0; i <= n; i++) {
					const x = lo + ((hi - lo) * i) / n;
					xs.push(x);
					ys.push(Math.max(top(x), bottom(x)));
				}
				for (let i = n; i >= 0; i--) {
					const x = lo + ((hi - lo) * i) / n;
					xs.push(x);
					ys.push(bottom(x));
				}
				this.dataX = xs;
				this.dataY = ys;
			};
		};
		region(f, g, colors.green);
		region(g, f, colors.red);

		const xAxis = board.defaultAxes.x;
		const A = board.create('glider', [a, 0, xAxis], { name: 'a', size: 5, color: colors.ink });
		const B = board.create('glider', [b, 0, xAxis], { name: 'b', size: 5, color: colors.ink });
		A.on('drag', () => (a = Math.max(-3, Math.min(3.5, A.X()))));
		B.on('drag', () => (b = Math.max(-3, Math.min(3.5, B.X()))));
		board.create('segment', [A, () => [A.X(), f(A.X())]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1 });
		board.create('segment', [B, () => [B.X(), f(B.X())]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1 });
		board.create('text', [2.6, 2.9, 'f(x) = x'], { fixed: true, color: colors.blue });
		board.create('text', [-3, 5, 'g(x) = x² − 2'], { fixed: true, color: colors.purple });
	}
</script>

<JSXBoard bbox={[-3.5, 6, 4, -3]} height={360} {setup} deps={[a, b]} caption="Drag a and b along the x-axis. Green: f on top. Red: g on top. The curves cross at x = −1 and x = 2.">
	<div class="readout">
		<Tex math={`\\int_{${lo.toFixed(2)}}^{${hi.toFixed(2)}} \\big(f-g\\big)\\,dx = ${signed.toFixed(3)}`} />
		<Tex math={`\\text{area} = \\int_{${lo.toFixed(2)}}^{${hi.toFixed(2)}} \\lvert f-g\\rvert\\,dx = ${area.toFixed(3)}`} />
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		font-size: 0.95rem;
	}
</style>
