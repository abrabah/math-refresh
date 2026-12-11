<!--
	@component
	Static diagram: the first-octant tetrahedron under a plane with intercepts a, b, c on the
	x-, y- and z-axes, with its shadow D on the floor. Optionally a vertical line through the solid,
	from the floor to the plane (the inner dz integral). Used by the double and triple integrals lessons.

	<Tetrahedron a={2} b={4} c={4} plane="2x + y + z = 4" />
	<Tetrahedron a={1} b={1} c={1} plane="x + y + z = 1" stab top="z = 1 − x − y" />
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { view3d } from './figureGeometry.js';

	let { a = 1, b = 1, c = 1, plane = 'x + y + z = 1', stab = false, top = '', caption = undefined } = $props();
	const uid = $props.id();

	const m = $derived(Math.max(a, b, c));
	const V = $derived(view3d({ az: 32, el: 20, scale: 165 / m, origin: [0, 0] }));
	const O = [0, 0, 0];
	const A = $derived([a, 0, 0]);
	const B = $derived([0, b, 0]);
	const C = $derived([0, 0, c]);
	const ext = $derived(0.3 * m);
	// the vertical line through the solid, a little off-centre
	const s0 = $derived([0.3 * a, 0.3 * b, 0]);
	const s1 = $derived([0.3 * a, 0.3 * b, c * (1 - 0.3 - 0.3)]);

	const all = $derived(
		[O, [a + ext, 0, 0], [0, b + ext, 0], [0, 0, c + ext]].map((q) => V.p(q))
	);
	const box = $derived({
		x0: Math.min(...all.map((q) => q[0])) - 40,
		x1: Math.max(...all.map((q) => q[0])) + (stab ? 130 : 40),
		y0: Math.min(...all.map((q) => q[1])) - 30,
		y1: Math.max(...all.map((q) => q[1])) + 30
	});
	const P = (/** @type {number[]} */ q) => V.p(q);
</script>

<Figure
	alt="Three axes x, y, z. The plane {plane} cuts them at x = {a}, y = {b} and z = {c}, and with the three coordinate planes it encloses a tetrahedron. Its floor is the triangle D with corners at the origin, ({a}, 0, 0) and (0, {b}, 0).{stab ? ` A vertical line through the solid runs from the floor, z = 0, up to the plane, ${top}.` : ''}"
	caption={caption ?? (stab
		? 'A vertical line enters at the floor and leaves through the slanted face. The floor triangle D is the shadow.'
		: 'The solid sits on the triangle D on the floor and is capped by the slanted plane.')}
	width={stab ? 520 : 440}
>
	<svg viewBox="{box.x0} {box.y0} {box.x1 - box.x0} {box.y1 - box.y0}">
		<FigArrows {uid} />

		<!-- floor triangle (the shadow D) and the slanted face -->
		<polygon points={V.pts([O, A, B])} class="fill-green" stroke="none" />
		<polygon points={V.pts([A, B, C])} class="fill-blue blue" />

		<!-- axes: hidden inside the solid (dashed), then solid beyond the intercepts -->
		{#each [{ q: A, end: [a + ext, 0, 0], name: 'x' }, { q: B, end: [0, b + ext, 0], name: 'y' }, { q: C, end: [0, 0, c + ext], name: 'z' }] as { q, end, name } (name)}
			<line x1={P(O)[0]} y1={P(O)[1]} x2={P(q)[0]} y2={P(q)[1]} class="ink dash" />
			<line x1={P(q)[0]} y1={P(q)[1]} x2={P(end)[0]} y2={P(end)[1]} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		{/each}
		<text x={P([a + ext, 0, 0])[0] - 6} y={P([a + ext, 0, 0])[1] + 20} text-anchor="middle" class="var">x</text>
		<text x={P([0, b + ext, 0])[0] + 14} y={P([0, b + ext, 0])[1] + 6} class="var">y</text>
		<text x={P([0, 0, c + ext])[0] + 10} y={P([0, 0, c + ext])[1] + 8} class="var">z</text>

		<!-- intercepts -->
		<text x={P(A)[0] - 12} y={P(A)[1] + 2} text-anchor="end" class="muted">{a}</text>
		<text x={P(B)[0] + 2} y={P(B)[1] + 22} text-anchor="middle" class="muted">{b}</text>
		<text x={P(C)[0] - 12} y={P(C)[1] + 5} text-anchor="end" class="muted">{c}</text>

		<!-- labels: the plane and the shadow -->
		<text x={(P(B)[0] + P(C)[0]) / 2 + 14} y={(P(B)[1] + P(C)[1]) / 2 - 8} class="blue"><MathText text={plane} /></text>
		<text x={0.5 * P(O)[0] + 0.25 * (P(A)[0] + P(B)[0]) + (stab ? -26 : 0)} y={0.5 * P(O)[1] + 0.25 * (P(A)[1] + P(B)[1]) + 6} text-anchor="middle" class="var green">D</text>

		{#if stab}
			<line x1={P(s0)[0]} y1={P(s0)[1]} x2={P(s1)[0]} y2={P(s1)[1]} class="red" stroke-width="2.5" />
			<circle cx={P(s0)[0]} cy={P(s0)[1]} r="3.5" fill="#e05d5d" stroke="none" />
			<circle cx={P(s1)[0]} cy={P(s1)[1]} r="3.5" fill="#e05d5d" stroke="none" />
			<line x1={P(s1)[0] + 6} y1={P(s1)[1]} x2={box.x1 - 128} y2={P(s1)[1]} class="muted" stroke-width="1" />
			<text x={box.x1 - 124} y={P(s1)[1] + 5} class="red"><MathText text={top} /></text>
			<line x1={P(s0)[0] + 6} y1={P(s0)[1]} x2={box.x1 - 128} y2={P(s0)[1]} class="muted" stroke-width="1" />
			<text x={box.x1 - 124} y={P(s0)[1] + 5} class="red"><MathText text="z = 0" /></text>
		{/if}
	</svg>
</Figure>
