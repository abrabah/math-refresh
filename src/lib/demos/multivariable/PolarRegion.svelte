<!--
	@component
	Static diagram: a polar rectangle rIn ≤ r ≤ rOut, from ≤ θ ≤ to (degrees, within 0…180),
	shaded, with either a ray from the origin crossing it (the inner dr integral), or its boundary
	drawn with arrows, positively oriented (for Green's theorem).
	Used by the polar coordinates lesson and Green's theorem.

	<PolarRegion rIn={1} rOut={2} from={0} to={180} />
	<PolarRegion rIn={1} rOut={2} from={0} to={180} oriented />
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	let { rIn = 1, rOut = 2, from = 0, to = 180, oriented = false, rayAt = 0.62, caption = undefined } = $props();
	const uid = $props.id();

	const s = $derived(150 / rOut);
	const rad = (/** @type {number} */ d) => (d * Math.PI) / 180;
	const left = $derived(to > 90 ? -(rOut + 0.45) : -0.35);
	const ox = $derived(40 - s * left);
	const oy = $derived(30 + s * (rOut + 0.45));
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	const pol = (/** @type {number} */ r, /** @type {number} */ d) => [X(r * Math.cos(rad(d))), Y(r * Math.sin(rad(d)))];
	const arc = (/** @type {number} */ r, /** @type {number} */ a, /** @type {number} */ b) => steps(a, b, 60).map((d) => pol(r, d));

	const region = $derived(pts2([...arc(rOut, from, to), ...arc(rIn, to, from)]));
	// the positively oriented boundary, piece by piece
	const pieces = $derived([
		[pol(rIn, from), pol(rOut, from)],
		arc(rOut, from, to),
		[pol(rOut, to), pol(rIn, to)],
		arc(rIn, to, from)
	]);
	const th = $derived(from + rayAt * (to - from));
	const outer = $derived(pol(rOut, to > 90 ? (from + to) / 2 - 14 : from + 0.75 * (to - from)));
	const inner = $derived(pol(0.6 * rIn, from + 0.85 * (to - from)));
	const width = $derived(X(rOut + 0.45) + 30);
	const height = $derived(oy + 40);
	const fmtDeg = (/** @type {number} */ d) => ({ 0: '0', 90: 'π/2', 180: 'π', 45: 'π/4', 270: '3π/2', 360: '2π' })[d] ?? `${d}°`;
</script>

<Figure
	alt="The region between the circles r = {rIn} and r = {rOut}, for θ from {fmtDeg(from)} to {fmtDeg(to)}, shaded. {oriented
		? 'Its boundary is drawn with arrows: outward along the x-axis, counter-clockwise round the outer arc, back along the axis, and clockwise round the inner arc, so the region is always on the left.'
		: 'A ray from the origin at angle θ enters the region at r = ' + rIn + ' and leaves at r = ' + rOut + '.'}"
	caption={caption ??
		(oriented
			? 'Four boundary pieces, walked with the region on your left: the inner arc goes clockwise.'
			: `In polar coordinates it's a rectangle: every ray enters at r = ${rIn} and leaves at r = ${rOut}.`)}
	width={Math.min(520, width * 1.3)}
>
	<svg viewBox="0 0 {width} {height}">
		<FigArrows {uid} />
		<!-- axes -->
		<line x1={X(left)} y1={Y(0)} x2={X(rOut + 0.45)} y2={Y(0)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={X(0)} y1={Y(-0.15)} x2={X(0)} y2={Y(rOut + 0.45)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(rOut + 0.45) - 4} y={Y(0) + 22} class="var">x</text>
		<text x={X(0) - 18} y={Y(rOut + 0.45) + 10} class="var">y</text>

		<!-- the region -->
		<polygon points={region} class="fill-blue" stroke="none" />
		{#if oriented}
			{#each pieces as piece, i (i)}
				<polyline points={pts2(piece)} fill="none" class="red" stroke-width="2.2" />
				<line {...arrowAt(piece, 0.55)} class="red" stroke-width="2.2" marker-end="url(#{uid}-red)" />
			{/each}
		{:else}
			<polygon points={region} fill="none" class="blue" />
			<!-- the sweeping ray -->
			<line x1={X(0)} y1={Y(0)} x2={pol(rIn, th)[0]} y2={pol(rIn, th)[1]} class="muted dash" />
			<line x1={pol(rIn, th)[0]} y1={pol(rIn, th)[1]} x2={pol(rOut, th)[0]} y2={pol(rOut, th)[1]} class="red" stroke-width="3" />
			<line x1={pol(rOut, th)[0]} y1={pol(rOut, th)[1]} x2={pol(rOut + 0.3, th)[0]} y2={pol(rOut + 0.3, th)[1]} class="muted dash" />
			<path d="M{pol(0.32 * rIn, from)} A{0.32 * rIn * s},{0.32 * rIn * s} 0 0 0 {pol(0.32 * rIn, th)}" fill="none" class="red" stroke-width="1.5" />
			<text x={pol(0.32 * rIn + 0.2, (from + th) / 2)[0]} y={pol(0.32 * rIn + 0.2, (from + th) / 2)[1] + 5} text-anchor="middle" class="var red">θ</text>
		{/if}

		<!-- radii on the x-axis -->
		{#each [rIn, rOut] as r (r)}
			<line x1={X(r)} y1={Y(0) - 4} x2={X(r)} y2={Y(0) + 4} class="ink" stroke-width="1.5" />
			<text x={X(r)} y={Y(0) + 22} text-anchor="middle">{r}</text>
		{/each}
		<text x={outer[0] + 12} y={outer[1] - 10} class="blue"><MathText text="r = {rOut}" /></text>
		<text x={to > 90 ? inner[0] : X(0) + 8} y={inner[1] + 5} text-anchor={to > 90 ? 'middle' : 'start'} class="blue"><MathText text="r = {rIn}" /></text>
	</svg>
</Figure>
