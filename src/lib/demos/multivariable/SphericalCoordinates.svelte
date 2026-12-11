<!--
	@component
	Static diagram: spherical coordinates of a point P. ρ is its distance from the origin, φ the
	angle down from the positive z-axis, θ the angle round the z-axis from the positive x-axis,
	measured in the xy-plane to the shadow of P. Used by the triple integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { view3d, steps } from './figureGeometry.js';

	const uid = $props.id();
	const V = view3d({ az: 24, el: 18, scale: 100, origin: [220, 300] });
	const rho = 2;
	const ph = (48 * Math.PI) / 180;
	const th = (50 * Math.PI) / 180;
	const P3 = [rho * Math.sin(ph) * Math.cos(th), rho * Math.sin(ph) * Math.sin(th), rho * Math.cos(ph)];
	const Q3 = [P3[0], P3[1], 0];
	const O = V.p([0, 0, 0]);
	const P = V.p(P3);
	const Q = V.p(Q3);
	const phiArc = V.pts(steps(0, ph, 30).map((t) => [0.7 * Math.sin(t) * Math.cos(th), 0.7 * Math.sin(t) * Math.sin(th), 0.7 * Math.cos(t)]));
	const thArc = V.pts(steps(0, th, 30).map((t) => [0.75 * Math.cos(t), 0.75 * Math.sin(t), 0]));
	const L = 2.5;
	const ends = { x: V.p([L, 0, 0]), y: V.p([0, L, 0]), z: V.p([0, 0, L * 0.95]) };
	const phiLab = V.p([0.95 * Math.sin(ph / 2) * Math.cos(th), 0.95 * Math.sin(ph / 2) * Math.sin(th), 0.95 * Math.cos(ph / 2)]);
	const thLab = V.p([1.0 * Math.cos(th / 2), 1.0 * Math.sin(th / 2), 0]);
</script>

<Figure
	alt="Axes x, y and z. A segment of length ρ runs from the origin to a point P. The angle φ is marked between the positive z-axis and that segment. A dashed vertical line drops from P to its shadow in the xy-plane; the segment from the origin to the shadow has length ρ sin φ, and the angle θ is marked between the positive x-axis and it."
	caption="ρ is the distance from O, φ is measured down from the z-axis, and θ is the same angle as in polar coordinates."
	width={460}
>
	<svg viewBox="70 60 420 330">
		<FigArrows {uid} />
		<!-- axes -->
		{#each Object.entries(ends) as [name, e] (name)}
			<line x1={O[0]} y1={O[1]} x2={e[0]} y2={e[1]} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		{/each}
		<text x={ends.x[0] - 18} y={ends.x[1] + 8} class="var">x</text>
		<text x={ends.y[0] - 4} y={ends.y[1] + 24} class="var">y</text>
		<text x={ends.z[0] + 10} y={ends.z[1] + 8} class="var">z</text>
		<text x={O[0] - 10} y={O[1] - 6} text-anchor="end">O</text>

		<!-- shadow of P and the vertical drop -->
		<line x1={O[0]} y1={O[1]} x2={Q[0]} y2={Q[1]} class="green" stroke-width="2.5" />
		<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class="muted dash" />
		<text x={Q[0] + 4} y={Q[1] + 24} class="green"><MathText text="ρ sin φ" /></text>

		<!-- angles -->
		<polyline points={phiArc} fill="none" class="red" stroke-width="1.8" />
		<text x={phiLab[0] - 4} y={phiLab[1] + 2} class="var red">φ</text>
		<polyline points={thArc} fill="none" class="purple" stroke-width="1.8" />
		<text x={thLab[0] - 2} y={thLab[1] + 18} class="var purple">θ</text>

		<!-- the point -->
		<line x1={O[0]} y1={O[1]} x2={P[0]} y2={P[1]} class="blue" stroke-width="2.5" />
		<text x={(O[0] + P[0]) / 2 + 10} y={(O[1] + P[1]) / 2 - 2} class="var blue">ρ</text>
		<circle cx={P[0]} cy={P[1]} r="4.5" fill="#2b3445" stroke="none" />
		<text x={P[0] + 10} y={P[1] - 6} class="var">P</text>
	</svg>
</Figure>
