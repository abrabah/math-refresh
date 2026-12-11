<!--
	@component
	Static diagram: a rising scatter plot with a cross through the point of means (μ_X, μ_Y).
	Each quadrant shows the sign of (X − μ_X)(Y − μ_Y). Used by the joint distributions lesson.
-->
<script>
	import { Figure } from '#components';

	const cx = 220; // x of the vertical line (μ_X)
	const cy = 150; // y of the horizontal line (μ_Y)
	const L = 50, R = 400, T = 20, B = 270;
	const pts = [
		[250, 118], [275, 96], [300, 104], [322, 76], [345, 62], [368, 48], [290, 128], [335, 92],
		[190, 172], [165, 190], [140, 206], [115, 228], [92, 244], [178, 200], [130, 182],
		[205, 128], [242, 168]
	];
</script>

<Figure
	alt="A scatter plot of points rising from bottom left to top right, with a vertical line at the mean of X and a horizontal line at the mean of Y. The top-right and bottom-left quadrants are shaded green and marked: plus times plus is plus, and minus times minus is plus. The top-left and bottom-right quadrants are shaded red and marked: minus times plus is minus, and plus times minus is minus. Almost all points fall in the green quadrants."
	caption="Points in the green corners make the product positive, points in the red corners make it negative."
	width={460}
>
	<svg viewBox="20 8 400 300">
		<!-- quadrants -->
		<rect x={cx} y={T} width={R - cx} height={cy - T} class="fill-green" stroke="none" />
		<rect x={L} y={cy} width={cx - L} height={B - cy} class="fill-green" stroke="none" />
		<rect x={L} y={T} width={cx - L} height={cy - T} class="fill-red" stroke="none" />
		<rect x={cx} y={cy} width={R - cx} height={B - cy} class="fill-red" stroke="none" />

		<!-- axes -->
		<line x1={L} y1={B} x2={R} y2={B} class="muted" stroke-width="1.5" />
		<line x1={L} y1={B} x2={L} y2={T} class="muted" stroke-width="1.5" />
		<text x={R} y={B + 22} text-anchor="end" class="var">X</text>
		<text x={L - 12} y={T + 12} text-anchor="middle" class="var">Y</text>

		<!-- the cross through the means -->
		<line x1={cx} y1={T} x2={cx} y2={B} class="ink dash" />
		<line x1={L} y1={cy} x2={R} y2={cy} class="ink dash" />
		<text x={cx} y={B + 22} text-anchor="middle"><tspan class="var">μ</tspan><tspan font-size="12" dy="4">X</tspan></text>
		<text x={L - 8} y={cy + 5} text-anchor="end"><tspan class="var">μ</tspan><tspan font-size="12" dy="4">Y</tspan></text>

		<!-- signs of the product -->
		<text x={(cx + R) / 2 + 40} y={T + 120} text-anchor="middle" class="green">+ × + = +</text>
		<text x={(L + cx) / 2 + 30} y={B - 12} text-anchor="middle" class="green">− × − = +</text>
		<text x={(L + cx) / 2} y={T + 30} text-anchor="middle" class="red">− × + = −</text>
		<text x={(cx + R) / 2} y={B - 22} text-anchor="middle" class="red">+ × − = −</text>

		{#each pts as [x, y]}
			<circle cx={x} cy={y} r="5" fill="#3d7dd8" stroke="white" stroke-width="1.2" />
		{/each}
	</svg>
</Figure>
