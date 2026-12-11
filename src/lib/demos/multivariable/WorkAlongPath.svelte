<!--
	@component
	Static diagram: a force F acting at a point of a path C from A to B. Over a short step Δr only
	the component of F along the path, F · T, does work. Used by the line integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const at = (/** @type {number} */ t) => [60 + 400 * t, 250 - 150 * Math.sin(Math.PI * 0.95 * t) + 40 * t];
	const curve = steps(0, 1, 120).map(at);
	const t0 = 0.3;
	const P = at(t0);
	const d = [at(t0 + 1e-4)[0] - at(t0 - 1e-4)[0], at(t0 + 1e-4)[1] - at(t0 - 1e-4)[1]];
	const dl = Math.hypot(d[0], d[1]);
	const T = [d[0] / dl, d[1] / dl];
	// F at 55° from T, turned towards the top of the page
	const ang = (-50 * Math.PI) / 180;
	const Fd = [T[0] * Math.cos(ang) - T[1] * Math.sin(ang), T[0] * Math.sin(ang) + T[1] * Math.cos(ang)];
	const FL = 125;
	const F = [P[0] + FL * Fd[0], P[1] + FL * Fd[1]];
	const comp = FL * Math.cos(-ang);
	const foot = [P[0] + comp * T[0], P[1] + comp * T[1]];
	const dr = [P[0] + 40 * T[0], P[1] + 40 * T[1]];
	const N = [-T[1], T[0]]; // points below the path
	const A = at(0);
	const B = at(1);
	const q = 9;
	const mark = [
		[foot[0] - q * T[0], foot[1] - q * T[1]],
		[foot[0] - q * T[0] - q * N[0], foot[1] - q * T[1] - q * N[1]],
		[foot[0] - q * N[0], foot[1] - q * N[1]]
	];
</script>

<Figure
	alt="A curved path C from A to B, with an arrow showing the direction of travel. At one point a short purple step Δr points along the path, and an orange force F points off at an angle. A dashed line drops from the tip of F at right angles onto the line of the path, marking off the red component of F along the path, F · T."
	caption="Only the part of F along the path, F · T, does work. The part at right angles to the path does none."
	width={520}
>
	<svg viewBox="30 -30 470 320">
		<FigArrows {uid} />
		<polyline points={pts2(curve)} fill="none" class="blue" stroke-width="2.2" />
		<line {...arrowAt(curve, 0.75)} class="blue" stroke-width="2.2" marker-end="url(#{uid}-blue)" />
		<circle cx={A[0]} cy={A[1]} r="4" fill="#3d7dd8" stroke="none" />
		<circle cx={B[0]} cy={B[1]} r="4" fill="#3d7dd8" stroke="none" />
		<text x={A[0] - 10} y={A[1] + 6} text-anchor="end" class="var blue">A</text>
		<text x={B[0] + 10} y={B[1] + 6} class="var blue">B</text>
		<text x={at(0.8)[0] + 10} y={at(0.8)[1] - 14} class="var blue">C</text>

		<!-- the line of the step, the projection, the component -->
		<line x1={P[0] - 40 * T[0]} y1={P[1] - 40 * T[1]} x2={P[0] + (comp + 40) * T[0]} y2={P[1] + (comp + 40) * T[1]} class="muted dash" />
		<line x1={F[0]} y1={F[1]} x2={foot[0]} y2={foot[1]} class="muted dash" />
		<polyline points={pts2(mark)} fill="none" class="muted" stroke-width="1.2" />
		<line x1={P[0]} y1={P[1]} x2={foot[0]} y2={foot[1]} class="red" stroke-width="5" stroke-opacity="0.55" />
		<text x={(P[0] + foot[0]) / 2 - 22 * N[0] - 8} y={(P[1] + foot[1]) / 2 - 22 * N[1] + 4} class="red"><tspan font-weight="bold">F</tspan> · <tspan font-weight="bold">T</tspan></text>

		<line x1={P[0]} y1={P[1]} x2={dr[0]} y2={dr[1]} class="purple" stroke-width="3" marker-end="url(#{uid}-purple)" />
		<text x={dr[0] + 16 * N[0] - 10} y={dr[1] + 16 * N[1] + 12} class="purple">Δ<tspan font-weight="bold">r</tspan></text>
		<line x1={P[0]} y1={P[1]} x2={F[0]} y2={F[1]} class="orange" stroke-width="3" marker-end="url(#{uid}-orange)" />
		<text x={F[0] + 8} y={F[1] - 4} font-weight="bold" class="orange">F</text>
		<circle cx={P[0]} cy={P[1]} r="4" fill="#2b3445" stroke="none" />
	</svg>
</Figure>
