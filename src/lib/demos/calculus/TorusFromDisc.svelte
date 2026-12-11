<!--
	@component
	Static diagram: the disc (x − 3)² + y² ≤ 1 beside the y-axis, which it is spun round to make a
	torus, with one vertical strip (red) at distance x from the axis: the strip that sweeps out a shell.
	The disc's mirror image (dashed) is where it lands after half a turn. Used by the volumes lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, sample, path } from './figurePlot.js';

	const f = frame(-4.6, 1.9, 40, 20, 20);
	const circle = (/** @type {number} */ a) => path(sample((t) => [a + Math.cos(t), Math.sin(t)], 0, 2 * Math.PI, 72), f, true);
	const xs = 3.45; // the strip
	const hs = Math.sqrt(1 - (xs - 3) ** 2);
	const w = 0.12; // strip width
</script>

<Figure
	alt="Axes with the y-axis drawn as a dashed axis of rotation. A shaded disc of radius 1 is centred at (3, 0). A thin vertical red strip cuts across the disc at distance x from the y-axis. A dashed copy of the disc sits at (−3, 0), and a curved arrow round the y-axis shows the disc spinning to sweep out a doughnut."
	caption="Spin the disc round the y-axis. The red strip, x from the axis, sweeps out one shell of the doughnut."
	width={460}
>
	<svg viewBox="0 0 410 180">
		<defs>
			<marker id="torus-disc-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1={f.X(-4.5)} y1={f.Y(0)} x2={f.X(4.6)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#torus-disc-arr)" />
		<text x={f.X(4.6) - 4} y={f.Y(0) + 18} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-1.8)} x2={f.X(0)} y2={f.Y(1.85)} class="ink dash" />
		<text x={f.X(0) + 8} y={f.Y(1.7) + 4} class="var">y</text>
		<!-- rotation arrow round the axis -->
		<path d="M{f.X(-0.45)},{f.Y(1.45)} A{0.45 * f.s},{0.12 * f.s} 0 1 0 {f.X(0.42)},{f.Y(1.52)}" fill="none" class="muted" stroke-width="1.4" marker-end="url(#torus-disc-arr)" />

		<!-- the disc and its mirror image -->
		<path d={circle(-3)} fill="none" class="muted dash" />
		<path d={circle(3)} class="fill-blue blue" />
		<circle cx={f.X(3)} cy={f.Y(0)} r="3" fill="#3d7dd8" stroke="none" />
		<text x={f.X(3)} y={f.Y(0.4)} text-anchor="middle" class="small blue">(3, 0)</text>
		<line x1={f.X(3)} y1={f.Y(0)} x2={f.X(3 + Math.cos(-2.2))} y2={f.Y(Math.sin(-2.2))} class="blue" stroke-width="1.3" />
		<text x={f.X(2.68)} y={f.Y(-0.25)} text-anchor="middle" class="small blue">1</text>

		<!-- the strip -->
		<rect x={f.X(xs - w / 2)} y={f.Y(hs)} width={w * f.s} height={2 * hs * f.s} class="fill-red red" stroke-width="1.5" />
		<!-- its distance from the axis -->
		<line x1={f.X(0)} y1={f.Y(-1.45)} x2={f.X(xs)} y2={f.Y(-1.45)} class="red" stroke-width="1.2" marker-start="url(#torus-disc-arr)" marker-end="url(#torus-disc-arr)" />
		<line x1={f.X(xs)} y1={f.Y(-hs) + 3} x2={f.X(xs)} y2={f.Y(-1.45) + 5} class="muted" stroke-width="1" />
		<text x={f.X(xs / 2)} y={f.Y(-1.45) - 6} text-anchor="middle" class="var red">x</text>
	</svg>
</Figure>
