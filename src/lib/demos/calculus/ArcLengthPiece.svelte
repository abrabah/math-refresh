<!--
	@component
	Static diagram: a piece of the curve y = f(x) between x and x + Δx, the straight segment
	joining its ends (red), and the right triangle with legs Δx and Δy. Used by the arc length lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph } from './figurePlot.js';

	const g = (/** @type {number} */ x) => 0.22 * x * x + 0.4;
	const f = frame(-0.3, 3.3, 72, 20, 20);
	const a = 1.2;
	const b = 3.1;
	const P = [f.X(a), f.Y(g(a))];
	const Q = [f.X(b), f.Y(g(b))];
	const m = 9; // right-angle mark
</script>

<Figure
	alt="A rising curve y = f(x). Two points on it, at x and at x + Δx, are joined by a straight red segment. A horizontal leg of length Δx and a vertical leg of length Δy complete a right triangle under the segment, whose length is the square root of (Δx)² + (Δy)²."
	caption="Over a short stretch the curve is nearly straight, and Pythagoras gives the straight piece's length."
	width={440}
>
	<svg viewBox="0 30 320 255">
		<path d={graph(g, -0.1, 3.4, f)} fill="none" class="blue" stroke-width="2.5" />
		<text x={f.X(-0.15)} y={f.Y(1.25)} class="blue"><tspan class="var">y</tspan> = <tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>

		<!-- triangle -->
		<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={P[1]} class="muted dash" />
		<line x1={Q[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class="muted dash" />
		<polyline points="{Q[0] - m},{P[1]} {Q[0] - m},{P[1] - m} {Q[0]},{P[1] - m}" fill="none" class="muted" stroke-width="1.2" />
		<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class="red" stroke-width="2.5" />
		<circle cx={P[0]} cy={P[1]} r="4" fill="#2b3445" stroke="none" />
		<circle cx={Q[0]} cy={Q[1]} r="4" fill="#2b3445" stroke="none" />

		<text x={(P[0] + Q[0]) / 2} y={P[1] + 22} text-anchor="middle">Δ<tspan class="var">x</tspan></text>
		<text x={Q[0] + 10} y={(P[1] + Q[1]) / 2 + 5}>Δ<tspan class="var">y</tspan></text>
		<text x={(P[0] + Q[0]) / 2 - 18} y={(P[1] + Q[1]) / 2 - 12} text-anchor="end" class="red">√((Δ<tspan class="var">x</tspan>)² + (Δ<tspan class="var">y</tspan>)²)</text>

		<!-- positions on the x-axis -->
		<line x1={f.X(-0.2)} y1={f.Y(0)} x2={f.X(3.3)} y2={f.Y(0)} class="muted" stroke-width="1.2" />
		<line x1={P[0]} y1={P[1] + 4} x2={P[0]} y2={f.Y(0)} class="muted" stroke-width="1" stroke-dasharray="2 4" />
		<line x1={Q[0]} y1={P[1] + 28} x2={Q[0]} y2={f.Y(0)} class="muted" stroke-width="1" stroke-dasharray="2 4" />
		<text x={P[0]} y={f.Y(0) + 20} text-anchor="middle" class="var muted">x</text>
		<text x={Q[0]} y={f.Y(0) + 20} text-anchor="middle" class="muted"><tspan class="var">x</tspan> + Δ<tspan class="var">x</tspan></text>
	</svg>
</Figure>
