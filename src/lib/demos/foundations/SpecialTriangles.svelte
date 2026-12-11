<!--
	@component
	Static diagram: the two triangles behind the exact values of sin, cos, tan at 30°, 45°, 60°.
	Left, half a unit square (legs 1, 1, hypotenuse √2). Right, half an equilateral triangle of side 2
	(hypotenuse 2, short side 1, height √3). Used in the right-triangle trigonometry lesson.
-->
<script>
	import { Figure } from '#components';

	const u = 110; // px per unit
	const base = 240; // y of both bases
	const poly = (/** @type {number[][]} */ pts) => pts.map((p) => p.join(',')).join(' ');
	/** angle arc of radius r at (x, y), from screen angle a1 to a2 in degrees (maths orientation) */
	const arc = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ a1, /** @type {number} */ a2) => {
		const p = (/** @type {number} */ a) => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
		const [x1, y1] = p(a1);
		const [x2, y2] = p(a2);
		return `M${x1},${y1} A${r},${r} 0 0 0 ${x2},${y2}`;
	};

	// Half square: right angle at bottom-left.
	const L = 40;
	const sq = { O: [L, base], B: [L + u, base], T: [L, base - u] };

	// Half equilateral: the full triangle dashed, its right half solid.
	const E = 260; // left corner of the equilateral triangle
	const h = Math.sqrt(3) * u;
	const eq = { A: [E, base], M: [E + u, base], C: [E + 2 * u, base], T: [E + u, base - h] };
	const m = 11;
</script>

<Figure
	alt="Two right triangles. Left: half of a unit square, with legs 1 and 1, hypotenuse root 2 and two 45 degree angles. Right: an equilateral triangle of side 2 cut in half by its height; the right half has hypotenuse 2, base 1, height root 3, a 60 degree angle at the base and a 30 degree angle at the top."
	caption="Half a square gives 45°; half an equilateral triangle gives 30° and 60°."
	width={520}
>
	<svg viewBox="0 {base - h - 30} 520 {h + 70}">
		<!-- half square -->
		<polygon points={poly([sq.O, sq.B, sq.T])} class="fill-blue ink" />
		<polyline points={poly([[L + m, base], [L + m, base - m], [L, base - m]])} fill="none" class="ink" stroke-width="1.2" />
		<path d={arc(sq.B[0], sq.B[1], 30, 135, 180)} fill="none" class="gold" stroke-width="1.5" />
		<path d={arc(sq.T[0], sq.T[1], 30, 270, 315)} fill="none" class="gold" stroke-width="1.5" />
		<text x={L + u / 2} y={base + 22} text-anchor="middle">1</text>
		<text x={L - 14} y={base - u / 2 + 5} text-anchor="middle">1</text>
		<text x={L + u / 2 + 14} y={base - u / 2 - 8} text-anchor="start">√2</text>
		<text x={sq.B[0] - 38} y={base - 7} text-anchor="end" class="small gold">45°</text>
		<text x={L + 6} y={sq.T[1] + 50} text-anchor="start" class="small gold">45°</text>

		<!-- half equilateral -->
		<polygon points={poly([eq.A, eq.M, eq.T])} fill="none" class="muted dash" />
		<polygon points={poly([eq.M, eq.C, eq.T])} class="fill-green ink" />
		<polyline points={poly([[eq.M[0] + m, base], [eq.M[0] + m, base - m], [eq.M[0], base - m]])} fill="none" class="ink" stroke-width="1.2" />
		<path d={arc(eq.C[0], eq.C[1], 30, 120, 180)} fill="none" class="gold" stroke-width="1.5" />
		<path d={arc(eq.T[0], eq.T[1], 38, 270, 300)} fill="none" class="gold" stroke-width="1.5" />
		<text x={eq.M[0] + u / 2} y={base + 22} text-anchor="middle">1</text>
		<text x={eq.M[0] - 10} y={base - h / 2 + 5} text-anchor="end">√3</text>
		<text x={eq.M[0] + u / 2 + 16} y={base - h / 2} text-anchor="start">2</text>
		<text x={eq.C[0] - 36} y={base - 8} text-anchor="end" class="small gold">60°</text>
		<text x={eq.T[0] + 6} y={eq.T[1] + 58} text-anchor="start" class="small gold">30°</text>
	</svg>
</Figure>
