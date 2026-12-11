<!--
	@component
	Static diagram: on the unit circle, the angle θ = 5π/6 reaches P in quadrant II. Its reference angle
	α = π/6, between OP and the x-axis, gives the mirror-image point in quadrant I.
	Used in the unit circle lesson.
-->
<script>
	import { Figure } from '#components';

	const R = 120;
	const cx = 200;
	const cy = 175;
	const pt = (/** @type {number} */ a, r = R) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
	const th = (5 * Math.PI) / 6;
	const P = pt(th);
	const Q = pt(Math.PI / 6); // the mirror image
	/** arc from angle a1 to a2 (anticlockwise) at radius r */
	const arc = (/** @type {number} */ a1, /** @type {number} */ a2, /** @type {number} */ r) => {
		const [x1, y1] = pt(a1, r);
		const [x2, y2] = pt(a2, r);
		return `M${x1},${y1} A${r},${r} 0 ${a2 - a1 > Math.PI ? 1 : 0} 0 ${x2},${y2}`;
	};
	const thLabel = pt(th / 2, 36);
	const alLabel = pt(Math.PI - Math.PI / 12, 76);
	const m = 9;
</script>

<Figure
	alt="A unit circle centred at the origin O. A radius at angle theta equals 5 pi over 6 reaches the point P with coordinates minus root 3 over 2, one half, in quadrant two. The acute angle alpha between OP and the negative x-axis is pi over 6. A dashed mirror image of the triangle in quadrant one reaches the point root 3 over 2, one half."
	caption="θ = 5π/6 and its reference angle α = π/6 make mirror-image triangles: same sizes, different signs."
	width={460}
>
	<svg viewBox="20 30 360 290">
		<defs>
			<marker id="ref-angle-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- axes and circle -->
		<line x1={cx - R - 30} y1={cy} x2={cx + R + 30} y2={cy} class="muted" stroke-width="1.2" marker-end="url(#ref-angle-arrow)" />
		<line x1={cx} y1={cy + R + 15} x2={cx} y2={cy - R - 25} class="muted" stroke-width="1.2" marker-end="url(#ref-angle-arrow)" />
		<text x={cx + R + 26} y={cy + 20} class="var muted">x</text>
		<text x={cx + 10} y={cy - R - 14} class="var muted">y</text>
		<circle {cx} {cy} r={R} fill="none" class="ink" stroke-width="1.5" />

		<!-- mirror triangle in quadrant I -->
		<polygon points="{cx},{cy} {Q[0]},{Q[1]} {Q[0]},{cy}" fill="none" class="muted dash" />
		<circle cx={Q[0]} cy={Q[1]} r="3.5" fill="#8a94a6" />
		<text x={Q[0] + 8} y={Q[1] - 8} class="small muted">(√3/2, ½)</text>

		<!-- the triangle for theta -->
		<polygon points="{cx},{cy} {P[0]},{P[1]} {P[0]},{cy}" class="fill-blue" stroke="none" />
		<line x1={cx} y1={cy} x2={P[0]} y2={P[1]} class="ink" />
		<line x1={P[0]} y1={P[1]} x2={P[0]} y2={cy} class="red" stroke-width="2.5" />
		<line x1={P[0]} y1={cy} x2={cx} y2={cy} class="green" stroke-width="2.5" />
		<polyline points="{P[0] + m},{cy} {P[0] + m},{cy - m} {P[0]},{cy - m}" fill="none" class="ink" stroke-width="1.2" />
		<circle cx={P[0]} cy={P[1]} r="4" />
		<text x={P[0] - 8} y={P[1] - 10} text-anchor="end"><tspan class="var">P</tspan> = (−√3/2, ½)</text>

		<!-- the angles -->
		<path d={arc(0, th, 26)} fill="none" class="gold" stroke-width="1.5" />
		<text x={thLabel[0]} y={thLabel[1] - 2} class="var gold">θ</text>
		<path d={arc(th, Math.PI, 56)} fill="none" class="purple" stroke-width="2" />
		<text x={alLabel[0] - 4} y={alLabel[1] + 6} text-anchor="end" class="var purple">α</text>
		<text x={cx + 6} y={cy + 18} class="var">O</text>
	</svg>
</Figure>
