<!--
	@component
	Static diagram: a cobweb plot of the fixed-point iteration xₙ₊₁ = cos xₙ from x₀ = 1.
	Up to the curve, across to the line y = x, repeat; the path spirals in to x* ≈ 0.739.
-->
<script>
	import { Figure } from '#components';

	const X = (/** @type {number} */ x) => 50 + x * 330;
	const Y = (/** @type {number} */ y) => 300 - y * 230;
	const curve = Array.from({ length: 61 }, (_, i) => (i / 60) * 1.15)
		.map((x) => `${X(x).toFixed(1)},${Y(Math.cos(x)).toFixed(1)}`)
		.join(' ');
	// cobweb path
	let x = 1;
	const pts = [[X(x), Y(0)]];
	for (let k = 0; k < 7; k++) {
		const y = Math.cos(x);
		pts.push([X(x), Y(y)], [X(y), Y(y)]);
		x = y;
	}
	const path = pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
	const xs = 0.7390851;
	const iter = [1, Math.cos(1), Math.cos(Math.cos(1))];
</script>

<Figure
	alt="The line y = x and the decreasing curve y = cos x on axes from 0 to about 1.15, crossing at x star approximately 0.739. A red cobweb path starts at x sub 0 = 1 on the x-axis, goes up to the curve, across to the line, down to the curve, across to the line again, and so on, spiralling into the crossing point."
	caption="Up to the curve, across to the line, repeat. The path spirals in to the fixed point because |g′(x*)| < 1."
	width={440}
>
	<svg viewBox="20 20 420 310">
		<!-- axes -->
		<line x1={X(0)} y1={Y(0)} x2={X(1.18)} y2={Y(0)} class="muted" stroke-width="1.2" />
		<line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(1.15)} class="muted" stroke-width="1.2" />
		<!-- y = x and y = cos x -->
		<line x1={X(0)} y1={Y(0)} x2={X(1.15)} y2={Y(1.15)} class="ink" stroke-width="1.5" />
		<text x={X(1.1)} y={Y(1.1) - 10} text-anchor="end"><tspan class="var">y</tspan> = <tspan class="var">x</tspan></text>
		<polyline points={curve} fill="none" class="blue" />
		<text x={X(0.08)} y={Y(Math.cos(0.08)) - 10} class="blue"><tspan class="var">y</tspan> = cos <tspan class="var">x</tspan></text>

		<polyline points={path} fill="none" class="red" stroke-width="1.6" />

		<!-- fixed point -->
		<line x1={X(xs)} y1={Y(xs)} x2={X(xs)} y2={Y(0)} class="green dash" />
		<circle cx={X(xs)} cy={Y(xs)} r="4" class="green" fill="#2a9d8f" />
		<text x={X(xs)} y={Y(0) + 22} text-anchor="middle" class="green"><tspan class="var">x</tspan>*</text>

		<!-- start and first iterates -->
		<text x={X(iter[0])} y={Y(0) + 22} text-anchor="middle" class="red"><tspan class="var">x</tspan>₀</text>
		<text x={X(iter[1])} y={Y(0) + 22} text-anchor="middle" class="red"><tspan class="var">x</tspan>₁</text>
		<text x={X(iter[2])} y={Y(0) + 22} text-anchor="middle" class="red"><tspan class="var">x</tspan>₂</text>
		<line x1={X(iter[1])} y1={Y(iter[1])} x2={X(iter[1])} y2={Y(0)} class="muted dash" stroke-width="1" />
		<line x1={X(iter[2])} y1={Y(iter[2])} x2={X(iter[2])} y2={Y(0)} class="muted dash" stroke-width="1" />
		<text x={X(0) - 8} y={Y(0) + 5} text-anchor="end" class="small muted">0</text>
	</svg>
</Figure>
