<!--
	@component
	Static diagram: the region R between the ellipse x²/9 + y²/4 = 1 (C, counter-clockwise) and a
	small circle S around the origin (clockwise), so that R is always on the left.
	Used by the Green's theorem lesson (regions with holes).
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const s = 58;
	const ox = 230;
	const oy = 160;
	const S = (/** @type {number} */ x, /** @type {number} */ y) => [ox + s * x, oy - s * y];
	const ell = steps(0, 2 * Math.PI, 160).map((t) => S(3 * Math.cos(t), 2 * Math.sin(t)));
	const a = 0.75;
	const circ = steps(2 * Math.PI, 0, 80).map((t) => S(a * Math.cos(t), a * Math.sin(t))); // clockwise
	const path = `M${pts2(ell).replaceAll(' ', ' L')} Z M${pts2(circ).replaceAll(' ', ' L')} Z`;
</script>

<Figure
	alt="An ellipse C, x²/9 + y²/4 = 1, with arrows going counter-clockwise, and a small circle S around the origin with arrows going clockwise. The region R between them is shaded; the origin, where the field is undefined, sits in the unshaded hole."
	caption="Keep R on your left: the outer curve C goes counter-clockwise, the inner circle S clockwise."
	width={480}
>
	<svg viewBox="30 0 400 320">
		<FigArrows {uid} />
		<line x1={S(-3.5, 0)[0]} y1={oy} x2={S(3.6, 0)[0]} y2={oy} class="muted" stroke-width="1.2" marker-end="url(#{uid}-muted)" />
		<line x1={ox} y1={S(0, -2.5)[1]} x2={ox} y2={S(0, 2.55)[1]} class="muted" stroke-width="1.2" marker-end="url(#{uid}-muted)" />
		<text x={S(3.6, 0)[0] - 2} y={oy + 20} class="var muted">x</text>
		<text x={ox - 16} y={S(0, 2.55)[1] + 10} class="var muted">y</text>

		<path d={path} class="fill-blue" stroke="none" fill-rule="evenodd" />
		<polyline points={pts2(ell)} fill="none" class="red" stroke-width="2.2" />
		<polyline points={pts2(circ)} fill="none" class="red" stroke-width="2.2" />
		{#each [0.06, 0.31, 0.56, 0.81] as f (f)}
			<line {...arrowAt(ell, f)} class="red" stroke-width="2.2" marker-end="url(#{uid}-red)" />
		{/each}
		{#each [0.2, 0.7] as f (f)}
			<line {...arrowAt(circ, f)} class="red" stroke-width="2.2" marker-end="url(#{uid}-red)" />
		{/each}
		<circle cx={ox} cy={oy} r="3.5" fill="#2b3445" stroke="none" />

		<text x={S(2.3, 1.6)[0] + 6} y={S(2.3, 1.6)[1] - 6} class="var red">C</text>
		<text x={S(0.6, 0.6)[0] + 4} y={S(0.6, 0.6)[1] - 2} class="var red">S</text>
		<text x={S(-1.8, 0.7)[0]} y={S(-1.8, 0.7)[1]} class="var" font-size="20">R</text>
		<text x={S(3, 0)[0] + 6} y={oy - 8} class="muted">3</text>
		<text x={ox + 6} y={S(0, 2)[1] - 6} class="muted">2</text>
	</svg>
</Figure>
