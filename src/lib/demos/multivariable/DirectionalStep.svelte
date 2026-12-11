<!--
	@component
	Static diagram for the directional derivative: from (a, b), the unit vector u, and a step of
	length h in its direction to (a + h u₁, b + h u₂). Used by the gradient lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';

	const uid = $props.id();
	const s = 60;
	const ox = 50;
	const oy = 270;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	const a = 1.2;
	const b = 1;
	const t = (33 * Math.PI) / 180;
	const u = [Math.cos(t), Math.sin(t)];
	const h = 2.9;
	const P = [X(a), Y(b)];
	const U = [X(a + u[0]), Y(b + u[1])];
	const Q = [X(a + h * u[0]), Y(b + h * u[1])];
	const n = [-u[1], u[0]]; // left of the direction, in maths coordinates
</script>

<Figure
	alt="Axes x and y. From the point (a, b), a purple unit vector u points up and to the right. A dashed line continues in the same direction a distance h to the point (a + h u₁, b + h u₂)."
	caption="Walk a distance h from (a, b) in the direction of u. Dᵤ f is the change in f divided by h, as h shrinks to 0."
	width={460}
>
	<svg viewBox="20 30 420 280">
		<FigArrows {uid} />
		<line x1={X(-0.3)} y1={oy} x2={X(6.2)} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={Y(-0.3)} x2={ox} y2={Y(3.8)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(6.2) - 4} y={oy + 22} class="var">x</text>
		<text x={ox - 18} y={Y(3.8) + 10} class="var">y</text>

		<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class="muted dash" />
		<!-- distance h, offset to the upper left of the step -->
		<line x1={P[0] + 18 * n[0]} y1={P[1] - 18 * n[1]} x2={Q[0] + 18 * n[0]} y2={Q[1] - 18 * n[1]} class="muted" stroke-width="1" />
		<line x1={P[0] + 14 * n[0]} y1={P[1] - 14 * n[1]} x2={P[0] + 22 * n[0]} y2={P[1] - 22 * n[1]} class="muted" stroke-width="1" />
		<line x1={Q[0] + 14 * n[0]} y1={Q[1] - 14 * n[1]} x2={Q[0] + 22 * n[0]} y2={Q[1] - 22 * n[1]} class="muted" stroke-width="1" />
		<text x={(P[0] + Q[0]) / 2 + 32 * n[0]} y={(P[1] + Q[1]) / 2 - 32 * n[1] + 5} text-anchor="middle" class="var muted">h</text>

		<line x1={P[0]} y1={P[1]} x2={U[0]} y2={U[1]} class="purple" stroke-width="3" marker-end="url(#{uid}-purple)" />
		<text x={(P[0] + U[0]) / 2 - 18 * n[0]} y={(P[1] + U[1]) / 2 + 18 * n[1] + 6} font-weight="bold" class="purple">u</text>

		<circle cx={P[0]} cy={P[1]} r="4" fill="#2b3445" stroke="none" />
		<circle cx={Q[0]} cy={Q[1]} r="4" fill="#2b3445" stroke="none" />
		<text x={P[0] - 10} y={P[1] + 6} text-anchor="end">(<tspan class="var">a</tspan>, <tspan class="var">b</tspan>)</text>
		<text x={Q[0] + 12} y={Q[1] + 6}>(<tspan class="var">a</tspan> + <tspan class="var">h</tspan><tspan class="var">u</tspan><tspan dy="4" font-size="11">1</tspan><tspan dy="-4">,&#160;</tspan><tspan class="var">b</tspan> + <tspan class="var">h</tspan><tspan class="var">u</tspan><tspan dy="4" font-size="11">2</tspan><tspan dy="-4">)</tspan></text>
	</svg>
</Figure>
