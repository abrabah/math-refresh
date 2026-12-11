<!--
	@component
	Static diagram: the point z = a + bi in the complex plane, with the right triangle formed by
	its real part a, imaginary part b and the arrow from the origin.

	<ModulusArgument />        legs a and b, hypotenuse |z| (the modulus, by Pythagoras)
	<ModulusArgument polar />  hypotenuse r, angle θ, legs a = r cos θ and b = r sin θ
-->
<script>
	import { Figure } from '#components';

	let { polar = false } = $props();

	// Drawing coordinates: origin O, the point P = (3, 2) in units of 70 px.
	const O = [60, 220];
	const P = [270, 80];
	const theta = Math.atan2(O[1] - P[1], P[0] - O[0]);
	const arc = (/** @type {number} */ r) =>
		`M ${O[0] + r} ${O[1]} A ${r} ${r} 0 0 0 ${O[0] + r * Math.cos(theta)} ${O[1] - r * Math.sin(theta)}`;
	// label of the hypotenuse: its midpoint, pushed up and to the left
	const mid = [(O[0] + P[0]) / 2 - 12, (O[1] + P[1]) / 2 - 16];
</script>

<Figure
	alt={polar
		? 'The complex plane with a point z in the first quadrant joined to the origin by an arrow of length r at angle θ above the positive real axis. Dropping a perpendicular to the real axis makes a right triangle with horizontal side a = r cos θ and vertical side b = r sin θ.'
		: 'The complex plane with the point z = a + bi in the first quadrant joined to the origin by an arrow. Dropping a perpendicular to the real axis makes a right triangle with horizontal side a, vertical side b and hypotenuse |z|.'}
	caption={polar
		? 'The same right triangle, described by a length r and an angle θ instead of a and b.'
		: 'The real and imaginary parts are the legs of a right triangle; the modulus is its hypotenuse.'}
	width={420}
>
	<svg viewBox="20 10 380 250">
		<defs>
			<marker id="modarg-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="modarg-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1="30" y1={O[1]} x2="340" y2={O[1]} class="muted" stroke-width="1.3" marker-end="url(#modarg-axis)" />
		<line x1={O[0]} y1="245" x2={O[0]} y2="22" class="muted" stroke-width="1.3" marker-end="url(#modarg-axis)" />
		<text x="345" y={O[1] + 5} class="small muted">Re</text>
		<text x={O[0] + 8} y="28" class="small muted">Im</text>
		<text x={O[0] - 8} y={O[1] + 16} text-anchor="end" class="small muted">0</text>

		<!-- the triangle: real part along the axis, imaginary part dashed, right angle at the foot -->
		<line x1={O[0]} y1={O[1]} x2={P[0]} y2={O[1]} class="red" stroke-width="3" />
		<line x1={P[0]} y1={O[1]} x2={P[0]} y2={P[1]} class="green dash" stroke-width="2" />
		<rect x={P[0] - 13} y={O[1] - 13} width="13" height="13" fill="none" class="muted" stroke-width="1.2" />

		<!-- the arrow z -->
		<line x1={O[0]} y1={O[1]} x2={P[0] - 4} y2={P[1] + 3} class="blue" stroke-width="2.5" marker-end="url(#modarg-blue)" />
		<circle cx={P[0]} cy={P[1]} r="4" class="blue" fill="#3d7dd8" />

		{#if polar}
			<path d={arc(46)} fill="none" class="ink" stroke-width="1.5" />
			<text x={O[0] + 56} y={O[1] - 10} class="var">θ</text>
			<text x={mid[0]} y={mid[1]} text-anchor="middle" class="var blue">r</text>
			<text x={(O[0] + P[0]) / 2} y={O[1] + 22} text-anchor="middle" class="red"><tspan class="var">a</tspan> = <tspan class="var">r</tspan> cos <tspan class="var">θ</tspan></text>
			<text x={P[0] + 10} y={(O[1] + P[1]) / 2 + 5} class="green"><tspan class="var">b</tspan> = <tspan class="var">r</tspan> sin <tspan class="var">θ</tspan></text>
			<text x={P[0] + 10} y={P[1] - 8} class="var">z</text>
		{:else}
			<text x={mid[0]} y={mid[1]} text-anchor="middle" class="blue">|<tspan class="var">z</tspan>|</text>
			<text x={(O[0] + P[0]) / 2} y={O[1] + 22} text-anchor="middle" class="var red">a</text>
			<text x={P[0] + 10} y={(O[1] + P[1]) / 2 + 5} class="var green">b</text>
			<text x={P[0] + 10} y={P[1] - 8}><tspan class="var">z</tspan> = <tspan class="var">a</tspan> + <tspan class="var">bi</tspan></text>
		{/if}
	</svg>
</Figure>
