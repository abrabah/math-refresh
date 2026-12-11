<!--
	@component
	Static diagram: a wheel of radius r rolling along the x-axis after turning through angle t.
	The arc of rim that has touched the ground (red) equals the distance rolled, rt, so the centre
	is at (rt, r); the tracked rim point P sits at offset (−r sin t, −r cos t) from the centre.
	The dashed curve is the cycloid P traces. Used by the parametric and polar lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, sample, path } from './figurePlot.js';

	const t = 2.3; // radians turned
	const f = frame(-0.35, 2.45, 62, 20, 18);
	const C = [t, 1];
	const P = [t - Math.sin(t), 1 - Math.cos(t)];
	const cycloid = path(sample((u) => [u - Math.sin(u), 1 - Math.cos(u)], 0, 2 * Math.PI, 120), f);
	const wheel = path(sample((u) => [t + Math.cos(u), 1 + Math.sin(u)], 0, 2 * Math.PI, 90), f, true);
	// rim arc from the contact point (angle −π/2) back to P (angle −π/2 − t)
	const rimArc = path(sample((u) => [t + Math.cos(u), 1 + Math.sin(u)], -Math.PI / 2, -Math.PI / 2 - t, 60), f);
	const angleArc = path(sample((u) => [t + 0.18 * Math.cos(u), 1 + 0.18 * Math.sin(u)], -Math.PI / 2, -Math.PI / 2 - t, 30), f);
</script>

<Figure
	alt="A wheel of radius r resting on the x-axis, its centre at (rt, r). The rim point P started at the origin. The red arc of rim from the contact point round to P has the same length, rt, as the red stretch of ground from the origin to the contact point. The angle t at the centre is between the downward radius and the radius to P. P sits r sin t to the left of the centre and r cos t below it. The dashed cycloid shows the path P traces."
	caption="Rolling without slipping: the red arc of rim has the same length as the red stretch of ground, rt."
	width={560}
>
	<svg viewBox="0 0 500 200">
		<defs>
			<marker id="cycloid-wheel-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1={f.X(-0.3)} y1={f.Y(0)} x2={f.X(7.1)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#cycloid-wheel-arr)" />
		<text x={f.X(7.1) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<path d={cycloid} fill="none" class="muted dash" />

		<path d={wheel} class="fill-blue blue" />
		<!-- distance rolled, and the same length of rim -->
		<line x1={f.X(0)} y1={f.Y(0)} x2={f.X(t)} y2={f.Y(0)} class="red" stroke-width="4" />
		<path d={rimArc} fill="none" class="red" stroke-width="4" />
		<text x={f.X(t / 2)} y={f.Y(0) + 22} text-anchor="middle" class="red"><tspan class="var">rt</tspan></text>

		<!-- radii and the angle t -->
		<line x1={f.X(C[0])} y1={f.Y(C[1])} x2={f.X(t)} y2={f.Y(0)} class="ink" stroke-width="1.3" />
		<line x1={f.X(C[0])} y1={f.Y(C[1])} x2={f.X(P[0])} y2={f.Y(P[1])} class="ink" stroke-width="1.5" />
		<path d={angleArc} fill="none" class="ink" stroke-width="1.2" />
		<text x={f.X(t + 0.1)} y={f.Y(0.78) + 4} class="var">t</text>
		<text x={f.X((C[0] + P[0]) / 2) + 4} y={f.Y((C[1] + P[1]) / 2) - 6} class="var">r</text>

		<!-- offsets from the centre to P -->
		<line x1={f.X(P[0])} y1={f.Y(C[1])} x2={f.X(C[0])} y2={f.Y(C[1])} class="muted dash" />
		<line x1={f.X(P[0])} y1={f.Y(C[1])} x2={f.X(P[0])} y2={f.Y(P[1])} class="muted dash" />
		<text x={f.X(1.74)} y={f.Y(C[1]) + 18} text-anchor="middle" class="small muted"><tspan class="var">r</tspan> sin <tspan class="var">t</tspan></text>

		<circle cx={f.X(C[0])} cy={f.Y(C[1])} r="3.5" fill="#2b3445" stroke="none" />
		<text x={f.X(C[0]) + 8} y={f.Y(C[1]) - 8} class="small">(<tspan class="var">rt</tspan>, <tspan class="var">r</tspan>)</text>
		<circle cx={f.X(P[0])} cy={f.Y(P[1])} r="5" fill="#e05d5d" stroke="none" />
		<text x={f.X(P[0]) - 10} y={f.Y(P[1]) - 6} text-anchor="end" class="var red">P</text>
	</svg>
</Figure>
