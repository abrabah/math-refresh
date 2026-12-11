<!--
	@component
	Static diagram: a point Q above a plane, a point P in the plane with the normal n, the
	vector Q − P, and the distance as the perpendicular drop from Q. Used by the lines and planes lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const S = 52;
	const k = 0.62;
	const c = Math.cos((30 * Math.PI) / 180);
	const s = Math.sin((30 * Math.PI) / 180);
	const P3 = (/** @type {number[]} */ [x, y, z]) => [40 + S * x + S * k * y * c, 255 - S * z - S * k * y * s];
	const pts = (/** @type {number[][]} */ ps) => ps.map((p) => P3(p).join(',')).join(' ');
	const plane = [[0, 0, 0], [6.5, 0, 0], [6.5, 4, 0], [0, 4, 0]];
	const P = P3([1.5, 1.2, 0]);
	const N = P3([1.5, 1.2, 1.1]);
	const Q = P3([4.6, 2.4, 2.3]);
	const F = P3([4.6, 2.4, 0]);
	const dir = [P[0] - F[0], P[1] - F[1]];
	const dl = Math.hypot(dir[0], dir[1]);
	const m = 11;
	const ux = (dir[0] / dl) * m;
	const uy = (dir[1] / dl) * m;
</script>

<Figure
	alt="A shaded plane seen at an angle. Point P lies in the plane with a green normal arrow n standing up from it. Point Q floats above the plane. A blue arrow runs from P to Q, labelled Q minus P. A dashed line drops straight down from Q to the plane, meeting it at a right angle; its length is the distance."
	caption="The distance is the straight drop from Q, which is the part of Q − P along n."
	width={440}
>
	<svg viewBox="30 85 400 195">
		<polygon points={pts(plane)} class="fill-blue muted" stroke-width="1.2" />
		<line x1={F[0]} y1={F[1]} x2={P[0]} y2={P[1]} class="muted dash" stroke-width="1" />
		<line x1={Q[0]} y1={Q[1]} x2={F[0]} y2={F[1]} class="ink dash" />
		<polyline points="{F[0] + ux},{F[1] + uy} {F[0] + ux},{F[1] + uy - m} {F[0]},{F[1] - m}" fill="none" class="ink" stroke-width="1.2" />
		<text x={F[0] + 10} y={(Q[1] + F[1]) / 2 + 5} class="small">distance</text>

		<SvgArrow from={P} to={N} colour="green" />
		<SvgArrow from={P} to={Q} colour="blue" />
		<circle cx={P[0]} cy={P[1]} r="3.5" />
		<circle cx={Q[0]} cy={Q[1]} r="3.5" />
		<circle cx={F[0]} cy={F[1]} r="2.5" />

		<text x={P[0] - 8} y={P[1] + 18} text-anchor="middle" class="var">P</text>
		<text x={Q[0] + 8} y={Q[1] - 6} class="var">Q</text>
		<text x={N[0] - 8} y={N[1] + 6} text-anchor="end" class="var green" style="font-weight:700">n</text>
		<text x={(P[0] + Q[0]) / 2 - 8} y={(P[1] + Q[1]) / 2 - 10} text-anchor="end" class="blue"><tspan class="var">Q</tspan> − <tspan class="var">P</tspan></text>
	</svg>
</Figure>
