<!--
	@component
	Static diagram: a ball launched at speed v and angle θ. The velocity splits into v cos θ along the ground
	and v sin θ upwards; the dashed path lands a distance R away. Used in the trig identities lesson.
-->
<script>
	import { Figure } from '#components';

	const th = (40 * Math.PI) / 180;
	const x0 = 100;
	const g = 210; // ground
	const Rpx = 440; // range
	const peak = (Rpx * Math.tan(th)) / 4;
	// parabola y = x tan θ (1 − x / R), as a quadratic Bézier: control point where the launch tangents meet
	const path = `M${x0},${g} Q${x0 + Rpx / 2},${g - (Rpx / 2) * Math.tan(th)} ${x0 + Rpx},${g}`;
	const V = 150; // drawn length of v
	const vx = V * Math.cos(th);
	const vy = V * Math.sin(th);
	const r = 40;
</script>

<Figure
	alt="A ball launched from the ground at speed v and angle theta to the horizontal, drawn as a blue arrow. Its horizontal part, v cos theta, runs along the ground in green, and its vertical part, v sin theta, points straight up in red; dashed lines complete the rectangle. A dashed parabola shows the flight, landing a distance R away."
	caption="Split the launch speed into v cos θ across and v sin θ up."
	width={540}
>
	<svg viewBox="15 {g - peak - 25} {Rpx + 125} {peak + 90}">
		<defs>
			<marker id="projectile-arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="projectile-arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2a9d8f" stroke="none" />
			</marker>
			<marker id="projectile-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="projectile-arrow-muted" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1="70" y1={g} x2={x0 + Rpx + 35} y2={g} class="ink" />
		<path d={path} fill="none" class="muted dash" />

		<!-- velocity and its parts -->
		<line x1={x0} y1={g} x2={x0 + vx} y2={g} class="green" stroke-width="3" marker-end="url(#projectile-arrow-green)" />
		<polyline points="{x0},{g - vy} {x0 + vx},{g - vy} {x0 + vx},{g}" fill="none" class="muted dash" />
		<line x1={x0} y1={g} x2={x0} y2={g - vy} class="red" stroke-width="3" marker-end="url(#projectile-arrow-red)" />
		<line x1={x0} y1={g} x2={x0 + vx} y2={g - vy} class="blue" stroke-width="3" marker-end="url(#projectile-arrow-blue)" />
		<path d="M{x0 + r},{g} A{r},{r} 0 0 0 {x0 + r * Math.cos(th)},{g - r * Math.sin(th)}" fill="none" class="gold" stroke-width="1.5" />
		<circle cx={x0} cy={g} r="5" />

		<text x={x0 + vx / 2 + 4} y={g - vy / 2 - 10} text-anchor="end" class="var blue">v</text>
		<text x={x0 + r + 6} y={g - 9} class="var gold">θ</text>
		<text x={x0 + vx / 2} y={g + 20} text-anchor="middle" class="green"><tspan class="var">v</tspan> cos <tspan class="var">θ</tspan></text>
		<text x={x0 - 10} y={g - vy / 2 + 5} text-anchor="end" class="red"><tspan class="var">v</tspan> sin <tspan class="var">θ</tspan></text>

		<!-- range -->
		<line x1={x0} y1={g + 34} x2={x0 + Rpx} y2={g + 34} class="muted" stroke-width="1.2" marker-start="url(#projectile-arrow-muted)" marker-end="url(#projectile-arrow-muted)" />
		<text x={x0 + Rpx / 2} y={g + 54} text-anchor="middle" class="var">R</text>
	</svg>
</Figure>
