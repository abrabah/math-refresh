<!--
	@component
	Static diagram: the region bounded by y = √x, y = x − 2 and the x-axis, cut by vertical strips.
	Left of x = 2 a strip runs from the x-axis up to √x; right of it, from the line up to √x.
	Used by the area between curves lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph, between } from './figurePlot.js';

	const sq = (/** @type {number} */ x) => Math.sqrt(Math.max(0, x));
	const line = (/** @type {number} */ x) => x - 2;
	const lower = (/** @type {number} */ x) => Math.max(0, x - 2);
	const f = frame(-0.4, 2.6, 68, 20, 15);
	const w = 0.16;
</script>

<Figure
	alt="The curve y = √x rising from the origin and the line y = x − 2 crossing the x-axis at 2 and meeting the curve at (4, 2). The region between them and the x-axis is shaded, split by a dashed vertical line at x = 2. A red vertical strip on the left runs from the x-axis up to the curve; a red strip on the right runs from the line up to the curve."
	caption="The bottom edge changes at x = 2: the x-axis on the left, the line on the right. Two integrals."
	width={440}
>
	<svg viewBox="0 0 380 230">
		<defs>
			<marker id="two-pieces-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<path d={between(sq, lower, 0, 4, f)} class="fill-blue" stroke="none" />
		<line x1={f.X(-0.3)} y1={f.Y(0)} x2={f.X(4.9)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#two-pieces-arr)" />
		<text x={f.X(4.9) - 2} y={f.Y(0) + 20} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-0.3)} x2={f.X(0)} y2={f.Y(2.5)} class="muted" stroke-width="1.2" marker-end="url(#two-pieces-arr)" />
		<text x={f.X(0) + 8} y={f.Y(2.45) + 4} class="var muted">y</text>

		<path d={graph(sq, 0, 4, f)} fill="none" class="blue" stroke-width="2.5" />
		<path d={graph(line, 1.6, 4, f)} fill="none" class="green" stroke-width="2.5" />
		<text x={f.X(1.2)} y={f.Y(sq(1.2)) - 12} text-anchor="end" class="blue"><tspan class="var">y</tspan> = √<tspan class="var">x</tspan></text>
		<text x={f.X(3.35)} y={f.Y(0.85)} class="green"><tspan class="var">y</tspan> = <tspan class="var">x</tspan> − 2</text>

		<line x1={f.X(2)} y1={f.Y(sq(2))} x2={f.X(2)} y2={f.Y(0)} class="ink dash" />
		<text x={f.X(2)} y={f.Y(0) + 20} text-anchor="middle" class="small muted">2</text>
		<text x={f.X(4)} y={f.Y(0) + 20} text-anchor="middle" class="small muted">4</text>
		<circle cx={f.X(4)} cy={f.Y(2)} r="3.5" fill="#2b3445" stroke="none" />
		<text x={f.X(4) + 10} y={f.Y(2) + 5} class="small">(4, 2)</text>

		<!-- strips -->
		<rect x={f.X(1 - w / 2)} y={f.Y(sq(1))} width={w * f.s} height={sq(1) * f.s} class="fill-red red" stroke-width="1.5" />
		<rect x={f.X(3 - w / 2)} y={f.Y(sq(3))} width={w * f.s} height={(sq(3) - line(3)) * f.s} class="fill-red red" stroke-width="1.5" />
	</svg>
</Figure>
