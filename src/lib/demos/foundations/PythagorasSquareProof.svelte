<!--
	@component
	Static diagram: four copies of a right triangle (legs a, b, hypotenuse c) inside a square of side a + b,
	leaving a tilted square of side c in the middle. Used in the right-triangle trigonometry lesson.
-->
<script>
	import { Figure } from '#components';

	const u = 42; // px per unit, with a = 3, b = 4
	const a = 3 * u;
	const b = 4 * u;
	const s = a + b;
	const o = 40; // top-left corner of the big square

	// inner square corners, clockwise from the top side
	const P = [
		[o + a, o],
		[o + s, o + a],
		[o + b, o + s],
		[o, o + b]
	];
	const corners = [
		[o, o],
		[o + s, o],
		[o + s, o + s],
		[o, o + s]
	];
	// triangle i: big-square corner i with inner corners i-1 and i
	const tri = corners.map((c, i) => [P[(i + 3) % 4], c, P[i]]);
	const poly = (/** @type {number[][]} */ pts) => pts.map((p) => p.join(',')).join(' ');
	// small right-angle marks at the four big corners
	const m = 11;
	const marks = [
		[[o + m, o], [o + m, o + m], [o, o + m]],
		[[o + s - m, o], [o + s - m, o + m], [o + s, o + m]],
		[[o + s - m, o + s], [o + s - m, o + s - m], [o + s, o + s - m]],
		[[o + m, o + s], [o + m, o + s - m], [o, o + s - m]]
	];
	// c label: outside the top-right side of the inner square, towards its centre
	const cMid = [(P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2];
</script>

<Figure
	alt="A square of side a plus b. Its top side is split into a then b, its left side into b then a. Four copies of a right triangle with legs a and b sit in the corners, hypotenuses facing in, leaving a tilted square of side c in the middle, labelled c squared."
	caption="Four triangles and a tilted square fill the big square: (a + b)² = 4 · ½ab + c²."
	width={360}
>
	<svg viewBox="0 0 {s + 2 * o} {s + 2 * o - 10}">
		{#each tri as t}
			<polygon points={poly(t)} class="fill-gold ink" />
		{/each}
		<polygon points={poly(P)} class="fill-blue blue" />
		{#each marks as mk}
			<polyline points={poly(mk)} fill="none" class="ink" stroke-width="1.2" />
		{/each}

		<!-- the split of the top and left sides -->
		<text x={o + a / 2} y={o - 10} text-anchor="middle" class="var">a</text>
		<text x={o + a + b / 2} y={o - 10} text-anchor="middle" class="var">b</text>
		<text x={o - 14} y={o + b / 2 + 6} text-anchor="middle" class="var">b</text>
		<text x={o - 14} y={o + b + a / 2 + 6} text-anchor="middle" class="var">a</text>

		<text x={cMid[0] - 16} y={cMid[1] + 22} text-anchor="middle" class="var blue">c</text>
		<text x={o + s / 2} y={o + s / 2 + 6} text-anchor="middle" class="blue">
			<tspan class="var">c</tspan>²
		</text>
	</svg>
</Figure>
