<!--
	@component
	Static diagram: the trip from P = (2, −1) to Q = (7, 3) on a km grid, with its
	components 5 (east) and 4 (north) as the dashed legs. Used by the vectors lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const s = 36; // px per km
	const X = (/** @type {number} */ x) => 40 + s * x;
	const Y = (/** @type {number} */ y) => 170 - s * y;
	const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8];
	const ys = [-2, -1, 0, 1, 2, 3, 4];
</script>

<Figure
	alt="A km grid with axes. Point P at (2, −1) and point Q at (7, 3). A blue arrow runs from P to Q. Dashed legs show 5 km east from P, then 4 km north up to Q."
	caption="The trip from P to Q is end minus start: 5 east, 4 north, wherever the grid's origin is."
	width={420}
>
	<svg viewBox="10 10 350 250">
		{#each xs as x (x)}<line x1={X(x)} y1={Y(-2)} x2={X(x)} y2={Y(4)} class="muted" stroke-width="0.5" />{/each}
		{#each ys as y (y)}<line x1={X(0)} y1={Y(y)} x2={X(8)} y2={Y(y)} class="muted" stroke-width="0.5" />{/each}
		<SvgArrow from={[X(0), Y(-2)]} to={[X(0), Y(4.6)]} colour="muted" width={1.3} head={8} />
		<SvgArrow from={[X(0), Y(0)]} to={[X(8.6), Y(0)]} colour="muted" width={1.3} head={8} />
		<text x={X(8.6)} y={Y(0) + 18} text-anchor="middle" class="var muted">x</text>
		<text x={X(0) - 12} y={Y(4.5)} text-anchor="middle" class="var muted">y</text>
		<text x={X(0) - 10} y={Y(0) + 16} text-anchor="middle" class="small muted">0</text>

		<!-- the legs -->
		<line x1={X(2)} y1={Y(-1)} x2={X(7)} y2={Y(-1)} class="red dash" />
		<line x1={X(7)} y1={Y(-1)} x2={X(7)} y2={Y(3)} class="red dash" />
		<text x={X(4.5)} y={Y(-1) + 22} text-anchor="middle" class="red">5</text>
		<text x={X(7) + 10} y={Y(1) + 5} class="red">4</text>

		<SvgArrow from={[X(2), Y(-1)]} to={[X(7), Y(3)]} colour="blue" />
		<circle cx={X(2)} cy={Y(-1)} r="4" />
		<circle cx={X(7)} cy={Y(3)} r="4" />
		<text x={X(2)} y={Y(-1) + 24} text-anchor="middle"><tspan class="var">P</tspan> = (2, −1)</text>
		<text x={X(7) - 8} y={Y(3) - 10} text-anchor="end"><tspan class="var">Q</tspan> = (7, 3)</text>
	</svg>
</Figure>
