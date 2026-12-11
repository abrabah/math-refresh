<!--
	@component
	Static diagram for the worked example z = −√3 + i: the point in the second quadrant,
	its modulus 2, the reference angle π/6 back from the negative real axis, and the
	argument θ = 5π/6 measured from the positive real axis.
-->
<script>
	import { Figure } from '#components';

	const u = 70; // px per unit
	const O = [240, 175];
	const P = [O[0] - Math.sqrt(3) * u, O[1] - u];
	const pt = (/** @type {number} */ r, /** @type {number} */ deg) => [
		O[0] + r * Math.cos((deg * Math.PI) / 180),
		O[1] - r * Math.sin((deg * Math.PI) / 180)
	];
	const arc = (/** @type {number} */ r, /** @type {number} */ a, /** @type {number} */ b, large = 0) => {
		const [x1, y1] = pt(r, a);
		const [x2, y2] = pt(r, b);
		return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 0 ${x2} ${y2}`;
	};
	const tip = pt(2 * u - 5, 150);
	const rLabel = pt(u + 4, 150).map((v, i) => v + (i === 0 ? -6 : -14));
	const refLabel = pt(78, 165);
	const thLabel = pt(42, 62);
</script>

<Figure
	alt="The complex plane with the point −√3 + i in the second quadrant, joined to the origin by an arrow of length 2. A dashed perpendicular drops to −√3 on the real axis; its height is 1. A small arc marks the angle π/6 between the arrow and the negative real axis, and a larger arc marks θ = 5π/6 from the positive real axis round to the arrow."
	caption="Measure from the positive real axis: π − π/6 = 5π/6, not the −π/6 that arctan gives."
	width={420}
>
	<svg viewBox="20 30 360 185">
		<defs>
			<marker id="secq-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="secq-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1="40" y1={O[1]} x2="350" y2={O[1]} class="muted" stroke-width="1.3" marker-end="url(#secq-axis)" />
		<line x1={O[0]} y1="205" x2={O[0]} y2="40" class="muted" stroke-width="1.3" marker-end="url(#secq-axis)" />
		<text x="355" y={O[1] + 5} class="small muted">Re</text>
		<text x={O[0] + 8} y="46" class="small muted">Im</text>
		<text x={O[0] + 6} y={O[1] + 16} class="small muted">0</text>

		<!-- legs -->
		<line x1={P[0]} y1={P[1]} x2={P[0]} y2={O[1]} class="muted dash" />
		<rect x={P[0]} y={O[1] - 12} width="12" height="12" fill="none" class="muted" stroke-width="1.2" />
		<text x={P[0]} y={O[1] + 20} text-anchor="middle" class="small">−√3</text>
		<text x={P[0] - 8} y={(P[1] + O[1]) / 2 + 5} text-anchor="end" class="small">1</text>

		<!-- angles -->
		<path d={arc(32, 0, 150, 0)} fill="none" class="red" stroke-width="1.8" />
		<path d={arc(62, 150, 180, 0)} fill="none" class="green" stroke-width="1.8" />
		<text x={thLabel[0]} y={thLabel[1]} class="red"><tspan class="var">θ</tspan> = 5π/6</text>
		<text x={refLabel[0]} y={refLabel[1] + 4} text-anchor="middle" class="small green">π/6</text>

		<!-- the arrow -->
		<line x1={O[0]} y1={O[1]} x2={tip[0]} y2={tip[1]} class="blue" stroke-width="2.5" marker-end="url(#secq-blue)" />
		<circle cx={P[0]} cy={P[1]} r="4" fill="#3d7dd8" class="blue" />
		<text x={rLabel[0]} y={rLabel[1]} text-anchor="middle" class="blue">2</text>
		<text x={P[0] - 8} y={P[1] - 10} text-anchor="end">−√3 + <tspan class="var">i</tspan></text>
	</svg>
</Figure>
