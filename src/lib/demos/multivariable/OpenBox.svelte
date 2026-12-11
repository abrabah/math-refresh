<!--
	@component
	Static diagram: an open-topped box with base x by y and height z.
	Used by the multivariable optimisation lesson.
-->
<script>
	import { Figure } from '#components';
	import { view3d } from './figureGeometry.js';

	const L = 4; // drawn x (depth, towards the reader)
	const W = 5.2; // drawn y
	const Hh = 2.4; // drawn z
	const V = view3d({ az: 35, el: 24, scale: 42, origin: [0, 0] });
	const c = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => V.p([x, y, z]);
	const P = {
		A: c(L, 0, 0), B: c(L, W, 0), C: c(0, W, 0), D: c(0, 0, 0),
		a: c(L, 0, Hh), b: c(L, W, Hh), cc: c(0, W, Hh), d: c(0, 0, Hh)
	};
	const xs = Object.values(P).map((q) => q[0]);
	const ys = Object.values(P).map((q) => q[1]);
	const vb = `${Math.min(...xs) - 40} ${Math.min(...ys) - 20} ${Math.max(...xs) - Math.min(...xs) + 80} ${Math.max(...ys) - Math.min(...ys) + 50}`;
	const poly = (/** @type {number[][]} */ ...q) => q.map((p) => p.join(',')).join(' ');
</script>

<Figure
	alt="An open box without a lid, drawn in perspective. Its base is x by y and its height is z. The inside of the back walls is visible through the open top."
	caption="An open box: a base x × y, four walls of height z, and no lid."
	width={380}
>
	<svg viewBox={vb}>
		<!-- inside: the back walls and floor, seen through the open top -->
		<polygon points={poly(P.D, P.C, P.cc, P.d)} class="fill-blue blue" stroke-width="1.5" />
		<polygon points={poly(P.D, P.A, P.a, P.d)} class="fill-blue blue" stroke-width="1.5" />
		<polygon points={poly(P.A, P.B, P.C, P.D)} class="fill-green blue" stroke-width="1.5" />
		<!-- outside: the front walls -->
		<polygon points={poly(P.A, P.B, P.b, P.a)} fill="#cfdcf3" class="blue" stroke-width="2" />
		<polygon points={poly(P.B, P.C, P.cc, P.b)} fill="#dbe5f6" class="blue" stroke-width="2" />

		<text x={(P.A[0] + P.B[0]) / 2} y={(P.A[1] + P.B[1]) / 2 + 24} text-anchor="middle" class="var">y</text>
		<text x={(P.B[0] + P.C[0]) / 2 + 14} y={(P.B[1] + P.C[1]) / 2 + 18} class="var">x</text>
		<text x={P.A[0] - 14} y={(P.A[1] + P.a[1]) / 2 + 6} text-anchor="end" class="var">z</text>
	</svg>
</Figure>
