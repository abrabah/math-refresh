<!--
	@component
	Static diagram: u and v drawn tail to tail with the angle θ between them, and the third
	side u − v running from the tip of v to the tip of u. Used by the dot product lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const O = [60, 200];
	const at = (/** @type {number} */ deg, /** @type {number} */ r) => [
		O[0] + r * Math.cos((deg * Math.PI) / 180),
		O[1] - r * Math.sin((deg * Math.PI) / 180)
	];
	const U = at(10, 250);
	const V = at(65, 170);
	const a1 = at(10, 38);
	const a2 = at(65, 38);
	const th = at(37.5, 54);
	const mid = [(U[0] + V[0]) / 2, (U[1] + V[1]) / 2];
</script>

<Figure
	alt="Two arrows u and v start from the same point with angle theta between them. A third arrow, u minus v, runs from the tip of v to the tip of u, closing a triangle."
	caption="Tail to tail, u and v make a triangle whose third side is u − v. The law of cosines does the rest."
	width={380}
>
	<svg viewBox="30 20 320 210">
		<path d="M{a1[0]},{a1[1]} A38,38 0 0 0 {a2[0]},{a2[1]}" fill="none" class="muted" stroke-width="1.5" />
		<text x={th[0]} y={th[1] + 5} text-anchor="middle" class="var">θ</text>

		<SvgArrow from={O} to={U} colour="blue" />
		<SvgArrow from={O} to={V} colour="green" />
		<SvgArrow from={V} to={U} colour="red" />

		<text x={(O[0] + U[0]) / 2} y={(O[1] + U[1]) / 2 + 24} text-anchor="middle" class="var blue" style="font-weight:700">u</text>
		<text x={(O[0] + V[0]) / 2 - 14} y={(O[1] + V[1]) / 2} text-anchor="end" class="var green" style="font-weight:700">v</text>
		<text x={mid[0] + 14} y={mid[1] - 8} class="red"><tspan class="var" style="font-weight:700">u</tspan> − <tspan class="var" style="font-weight:700">v</tspan></text>
		<circle cx={O[0]} cy={O[1]} r="3.5" />
	</svg>
</Figure>
