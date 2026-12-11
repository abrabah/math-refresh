<!--
	@component
	Static diagram: a walk of 3 km east, 4 km north, then 1 km west, with the straight line
	from start to finish left as the question. Used by the vectors lesson (exercise vec-walk).
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const s = 46; // px per km
	const X = (/** @type {number} */ x) => 40 + s * x;
	const Y = (/** @type {number} */ y) => 230 - s * y;
	const xs = [0, 1, 2, 3];
	const ys = [0, 1, 2, 3, 4];
</script>

<Figure
	alt="A km grid. From the start, a red path goes 3 km east, then 4 km north, then 1 km west to the finish. A dashed blue line joins start to finish directly, marked with a question mark."
	caption="Three legs on the ground, one straight line as the crow flies."
	width={340}
>
	<svg viewBox="0 20 270 250">
		{#each xs as x (x)}<line x1={X(x)} y1={Y(0)} x2={X(x)} y2={Y(4)} class="muted" stroke-width="0.5" />{/each}
		{#each ys as y (y)}<line x1={X(0)} y1={Y(y)} x2={X(3)} y2={Y(y)} class="muted" stroke-width="0.5" />{/each}

		<line x1={X(0)} y1={Y(0)} x2={X(2)} y2={Y(4)} class="blue dash" stroke-width="2" />
		<text x={X(0.85) - 6} y={Y(2)} text-anchor="end" class="blue">?</text>

		<SvgArrow from={[X(0), Y(0)]} to={[X(3), Y(0)]} colour="red" />
		<SvgArrow from={[X(3), Y(0)]} to={[X(3), Y(4)]} colour="red" />
		<SvgArrow from={[X(3), Y(4)]} to={[X(2), Y(4)]} colour="red" />
		<text x={X(1.5)} y={Y(0) + 22} text-anchor="middle" class="red">3 km</text>
		<text x={X(3) + 10} y={Y(2) + 5} class="red">4 km</text>
		<text x={X(2.5)} y={Y(4) - 10} text-anchor="middle" class="red">1 km</text>

		<circle cx={X(0)} cy={Y(0)} r="4.5" />
		<circle cx={X(2)} cy={Y(4)} r="4.5" />
		<text x={X(0) - 4} y={Y(0) + 22} text-anchor="middle" class="small">start</text>
		<text x={X(2) - 10} y={Y(4) - 10} text-anchor="end" class="small">finish</text>
		<text x={X(4) + 4} y={Y(4) + 4} text-anchor="middle" class="small muted">N</text>
		<SvgArrow from={[X(4) + 4, Y(3.3)]} to={[X(4) + 4, Y(3.85)]} colour="muted" width={1.3} head={7} />
	</svg>
</Figure>
