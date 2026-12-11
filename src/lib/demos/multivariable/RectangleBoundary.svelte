<!--
	@component
	Static diagram: the rectangle 0 ≤ x ≤ 3, 0 ≤ y ≤ 2 with its four edges labelled and the interior
	critical point (1, 1): the places to look for absolute extrema.
	Used by the multivariable optimisation lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';

	const uid = $props.id();
	const s = 80;
	const ox = 70;
	const oy = 230;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
</script>

<Figure
	alt="Axes x and y. The rectangle from x = 0 to 3 and y = 0 to 2 is shaded, with its four edges drawn in red and labelled y = 0, x = 3, y = 2 and x = 0. Its four corners are marked, and the interior critical point (1, 1) is marked in blue."
	caption="Candidates for the extremes: the critical point inside, and the best and worst points of each edge (corners included)."
	width={440}
>
	<svg viewBox="20 20 400 270">
		<FigArrows {uid} />
		<line x1={X(-0.3)} y1={oy} x2={X(3.7)} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={Y(-0.3)} x2={ox} y2={Y(2.6)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(3.7) - 4} y={oy + 22} class="var">x</text>
		<text x={ox - 18} y={Y(2.6) + 10} class="var">y</text>

		<rect x={X(0)} y={Y(2)} width={3 * s} height={2 * s} class="fill-blue red" stroke-width="3" />
		{#each [[0, 0], [3, 0], [3, 2], [0, 2]] as [x, y] (`${x}${y}`)}
			<circle cx={X(x)} cy={Y(y)} r="4.5" fill="#e05d5d" stroke="none" />
		{/each}
		<text x={X(1.5)} y={oy + 22} text-anchor="middle" class="red"><MathText text="y = 0" /></text>
		<text x={X(1.5)} y={Y(2) - 10} text-anchor="middle" class="red"><MathText text="y = 2" /></text>
		<text x={X(3) + 10} y={Y(1) + 5} class="red"><MathText text="x = 3" /></text>
		<text x={X(0) - 10} y={Y(1) + 5} text-anchor="end" class="red"><MathText text="x = 0" /></text>

		<circle cx={X(1)} cy={Y(1)} r="5" fill="#3d7dd8" stroke="none" />
		<text x={X(1) + 10} y={Y(1) - 8} class="blue">(1, 1)</text>
	</svg>
</Figure>
