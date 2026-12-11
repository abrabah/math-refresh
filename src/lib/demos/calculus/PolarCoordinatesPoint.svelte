<!--
	@component
	Static diagram: a point P with polar coordinates (r, θ): the ray from the pole at angle θ to
	the positive x-axis, the distance r along it, and the legs r cos θ and r sin θ that give its
	Cartesian coordinates. Used by the parametric and polar lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, sample, path } from './figurePlot.js';

	const th = (50 * Math.PI) / 180;
	const r = 3;
	const f = frame(-0.6, 2.85, 72, 20, 16);
	const P = [r * Math.cos(th), r * Math.sin(th)];
	const arc = path(sample((u) => [0.62 * Math.cos(u), 0.62 * Math.sin(u)], 0, th, 30), f);
	const m = 0.17; // right-angle mark
</script>

<Figure
	alt="Axes with the pole at the origin. A ray leaves the pole at angle θ above the positive x-axis and reaches the point P after a distance r. Dashed legs drop from P to the x-axis: the horizontal leg is r cos θ and the vertical leg is r sin θ, with a right-angle mark where they meet."
	caption="Turn through θ, walk r. The right triangle converts: x = r cos θ, y = r sin θ."
	width={400}
>
	<svg viewBox="0 0 330 260">
		<defs>
			<marker id="polar-point-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1={f.X(-0.5)} y1={f.Y(0)} x2={f.X(3.3)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#polar-point-arr)" />
		<text x={f.X(3.3) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-0.4)} x2={f.X(0)} y2={f.Y(2.8)} class="muted" stroke-width="1.2" marker-end="url(#polar-point-arr)" />
		<text x={f.X(0) + 8} y={f.Y(2.75) + 4} class="var muted">y</text>

		<!-- legs -->
		<line x1={f.X(P[0])} y1={f.Y(P[1])} x2={f.X(P[0])} y2={f.Y(0)} class="muted dash" />
		<polyline points="{f.X(P[0] - m)},{f.Y(0)} {f.X(P[0] - m)},{f.Y(m)} {f.X(P[0])},{f.Y(m)}" fill="none" class="muted" stroke-width="1.2" />
		<line x1={f.X(0)} y1={f.Y(0)} x2={f.X(P[0])} y2={f.Y(0)} class="green" stroke-width="3" />
		<line x1={f.X(P[0])} y1={f.Y(0)} x2={f.X(P[0])} y2={f.Y(P[1])} class="green" stroke-width="3" />
		<text x={f.X(P[0] / 2)} y={f.Y(0) + 20} text-anchor="middle" class="green"><tspan class="var">r</tspan> cos <tspan class="var">θ</tspan></text>
		<text x={f.X(P[0]) + 8} y={f.Y(P[1] / 2) + 5} class="green"><tspan class="var">r</tspan> sin <tspan class="var">θ</tspan></text>

		<!-- the ray, r and θ -->
		<line x1={f.X(0)} y1={f.Y(0)} x2={f.X(P[0])} y2={f.Y(P[1])} class="blue" stroke-width="2.5" />
		<path d={arc} fill="none" class="ink" stroke-width="1.3" />
		<text x={f.X(0.78 * Math.cos(th / 2))} y={f.Y(0.78 * Math.sin(th / 2)) + 6} class="var">θ</text>
		<text x={f.X(P[0] / 2) - 10} y={f.Y(P[1] / 2) - 6} text-anchor="end" class="var blue">r</text>
		<circle cx={f.X(P[0])} cy={f.Y(P[1])} r="4.5" fill="#2b3445" stroke="none" />
		<text x={f.X(P[0]) + 8} y={f.Y(P[1]) - 8}><tspan class="var">P</tspan> = (<tspan class="var">r</tspan>, <tspan class="var">θ</tspan>)</text>
	</svg>
</Figure>
