<!--
	@component
	Static diagram: the natural domain of √(x + y + 1)/(x − 1): the closed half-plane on and above
	the line y = −x − 1, with the vertical line x = 1 removed. Used by the functions of several
	variables lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';

	const uid = $props.id();
	const s = 46;
	const ox = 180;
	const oy = 170;
	const lo = -3;
	const hi = 3;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	const line = (/** @type {number} */ x) => -x - 1;
	// the half-plane, clipped to the drawing window [lo, hi]²
	const region = [
		[lo, line(lo)],
		[lo, hi],
		[hi, hi],
		[hi, lo],
		[-lo - 1 - 0, lo]
	]
		.map(([x, y]) => `${X(x)},${Y(Math.min(hi, y))}`)
		.join(' ');
</script>

<Figure
	alt="Axes x and y. The line y = −x − 1 is drawn solid, sloping down to the right through (−1, 0) and (0, −1), and everything on or above it is shaded. The vertical line x = 1 is drawn dashed in red: it is removed from the domain."
	caption="The domain: on or above the line y = −x − 1, except the dashed line x = 1."
	width={400}
>
	<svg viewBox="20 10 340 320">
		<FigArrows {uid} />
		<polygon points={region} class="fill-blue" stroke="none" />
		<line x1={X(lo)} y1={oy} x2={X(hi + 0.3)} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={Y(lo)} x2={ox} y2={Y(hi + 0.3)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(hi + 0.3) - 4} y={oy + 22} class="var">x</text>
		<text x={ox - 18} y={Y(hi + 0.3) + 10} class="var">y</text>
		{#each [-2, -1, 1, 2] as k (k)}
			<line x1={X(k)} y1={oy - 4} x2={X(k)} y2={oy + 4} class="ink" stroke-width="1.2" />
			<line x1={ox - 4} y1={Y(k)} x2={ox + 4} y2={Y(k)} class="ink" stroke-width="1.2" />
		{/each}
		<text x={X(-1) - 6} y={oy + 18} text-anchor="end" class="small">−1</text>
		<text x={ox - 8} y={Y(-1) + 4} text-anchor="end" class="small">−1</text>

		<line x1={X(lo)} y1={Y(line(lo))} x2={X(-lo - 1)} y2={Y(lo)} class="blue" stroke-width="2.5" />
		<text x={X(-2.1)} y={Y(-2.6)} class="blue"><MathText text="y = −x − 1" /></text>

		<line x1={X(1)} y1={Y(hi)} x2={X(1)} y2={Y(lo)} class="red dash" stroke-width="2.2" />
		<text x={X(1) + 8} y={Y(2.5)} class="red"><MathText text="x = 1" /> removed</text>
	</svg>
</Figure>
