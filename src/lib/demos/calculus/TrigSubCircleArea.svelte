<!--
	@component
	Why ∫_0^x √(a² − t²) dt = ½ x√(a² − x²) + ½ a² arcsin(x/a):
	the area under the semicircle splits into a triangle (orange) and a circular sector (blue).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let x = $state(1.2);
	const a = 2;

	const y = $derived(Math.sqrt(Math.max(a * a - x * x, 0)));
	const theta = $derived(Math.asin(x / a));
	const tri = $derived(0.5 * x * y);
	const sector = $derived(0.5 * a * a * theta);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => Math.sqrt(Math.max(a * a - t * t, 0)), -a, a], {
			strokeColor: colors.ink,
			highlight: false
		});

		// triangle O, (x, 0), (x, y)
		const triangle = board.create('curve', [[0], [0]], { fillColor: colors.orange, fillOpacity: 0.45, strokeColor: colors.orange, strokeWidth: 1, highlight: false });
		triangle.updateDataArray = function () {
			this.dataX = [0, x, x, 0];
			this.dataY = [0, 0, y, 0];
		};

		// sector between the y-axis and the ray to (x, y)
		const sec = board.create('curve', [[0], [0]], { fillColor: colors.blue, fillOpacity: 0.35, strokeColor: colors.blue, strokeWidth: 1, highlight: false });
		sec.updateDataArray = function () {
			const xs = [0];
			const ys = [0];
			for (let i = 0; i <= 60; i++) {
				const phi = (theta * i) / 60; // angle measured from the y-axis
				xs.push(a * Math.sin(phi));
				ys.push(a * Math.cos(phi));
			}
			xs.push(0);
			ys.push(0);
			this.dataX = xs;
			this.dataY = ys;
		};

		board.create('point', [() => x, () => y], { name: '', fixed: true, size: 4, color: colors.red });
		board.create('text', [() => x / 2 - 0.1, -0.25, 'x'], { fixed: true });
		board.create('text', [() => 0.7 * Math.sin(theta / 2) - 0.05, () => 0.7 * Math.cos(theta / 2), 'θ'], { fixed: true, color: colors.blue });
	}
</script>

<JSXBoard bbox={[-2.6, 2.6, 2.6, -0.6]} height={320} keepAspectRatio {setup} deps={x} caption="Area under y = √(4 − t²) from 0 to x = triangle (orange) + sector (blue). Drag x, including to negative values.">
	<Slider label="x" tex bind:value={x} min={-2} max={2} step={0.01} />
	<div class="readout">
		<span class="orange"><Tex math={`\\tfrac12 x\\sqrt{4-x^2} = ${tri.toFixed(3)}`} /></span>
		<span class="blue"><Tex math={`\\tfrac12 \\cdot 4\\,\\theta = 2\\arcsin\\tfrac{x}{2} = ${sector.toFixed(3)}`} /></span>
		<span><Tex math={`\\int_0^{x}\\sqrt{4-t^2}\\,dt = ${(tri + sector).toFixed(3)}`} /></span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.orange {
		color: #c9772f;
	}
	.blue {
		color: #3d7dd8;
	}
</style>
