<!--
	@component
	Static diagram: the parallelogram on u and v, with base ‖u‖ and height ‖v‖ sin θ.
	Used by the cross product lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const deg = Math.PI / 180;
	const O = [50, 190];
	const U = [290, 190];
	const V = [O[0] + 150 * Math.cos(55 * deg), O[1] - 150 * Math.sin(55 * deg)];
	const W = [U[0] + V[0] - O[0], V[1]];
	const H = [V[0], O[1]];
	const pts = (/** @type {number[][]} */ ps) => ps.map((p) => p.join(',')).join(' ');
	const r = 34;
	const a2 = [O[0] + r * Math.cos(55 * deg), O[1] - r * Math.sin(55 * deg)];
</script>

<Figure
	alt="A parallelogram with base u along the bottom and side v rising at angle theta. A dashed vertical line drops from the tip of v to the base, meeting it at a right angle; it is labelled norm of v times sine theta, the height. The base is labelled norm of u."
	caption="Base ‖u‖ times height ‖v‖ sin θ: that's the area, and the length of u × v."
	width={420}
>
	<svg viewBox="20 40 380 190">
		<polygon points={pts([O, U, W, V])} class="fill-purple" stroke="none" />
		<line x1={V[0]} y1={V[1]} x2={W[0]} y2={W[1]} class="muted" stroke-width="1.3" />
		<line x1={U[0]} y1={U[1]} x2={W[0]} y2={W[1]} class="muted" stroke-width="1.3" />

		<line x1={V[0]} y1={V[1]} x2={H[0]} y2={H[1]} class="ink dash" />
		<polyline points={pts([[H[0], H[1] - 12], [H[0] + 12, H[1] - 12], [H[0] + 12, H[1]]])} fill="none" class="ink" stroke-width="1.2" />
		<text x={H[0] + 10} y={(V[1] + H[1]) / 2} class="purple">‖<tspan class="var" style="font-weight:700">v</tspan>‖ sin <tspan class="var">θ</tspan></text>

		<path d="M{O[0] + r},{O[1]} A{r},{r} 0 0 0 {a2[0]},{a2[1]}" fill="none" class="muted" stroke-width="1.5" />
		<text x={O[0] + 40} y={O[1] - 12} class="var">θ</text>

		<SvgArrow from={O} to={U} colour="blue" />
		<SvgArrow from={O} to={V} colour="green" />
		<text x={(O[0] + V[0]) / 2 - 12} y={(O[1] + V[1]) / 2} text-anchor="end" class="var green" style="font-weight:700">v</text>
		<text x={(O[0] + U[0]) / 2} y={O[1] + 24} text-anchor="middle" class="blue">‖<tspan class="var" style="font-weight:700">u</tspan>‖</text>
	</svg>
</Figure>
