<!--
	@component
	Static diagram: the upper half of the ellipse x²/4 + y² = 1, walked from (2, 0) to (−2, 0).
	Used by the mixed problems.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const s = 80;
	const ox = 220;
	const oy = 150;
	const path = steps(0, Math.PI, 100).map((t) => [ox + s * 2 * Math.cos(t), oy - s * Math.sin(t)]);
</script>

<Figure
	alt="Axes x and y. The upper half of the ellipse x²/4 + y² = 1 runs from (2, 0) over the top through (0, 1) to (−2, 0), with arrows showing the direction of travel from right to left."
	caption="The path: over the top of the ellipse, from (2, 0) to (−2, 0)."
	width={440}
>
	<svg viewBox="20 30 400 160">
		<FigArrows {uid} />
		<line x1={ox - 2.4 * s} y1={oy} x2={ox + 2.5 * s} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={oy + 10} x2={ox} y2={oy - 1.4 * s} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={ox + 2.5 * s - 4} y={oy + 22} class="var">x</text>
		<text x={ox - 18} y={oy - 1.4 * s + 10} class="var">y</text>

		<polyline points={pts2(path)} fill="none" class="blue" stroke-width="2.5" />
		{#each [0.25, 0.75] as f (f)}
			<line {...arrowAt(path, f)} class="blue" stroke-width="2.5" marker-end="url(#{uid}-blue)" />
		{/each}
		<circle cx={ox + 2 * s} cy={oy} r="4" fill="#3d7dd8" stroke="none" />
		<circle cx={ox - 2 * s} cy={oy} r="4" fill="#3d7dd8" stroke="none" />
		<text x={ox + 2 * s} y={oy + 22} text-anchor="middle">(2, 0)</text>
		<text x={ox - 2 * s} y={oy + 22} text-anchor="middle">(−2, 0)</text>
		<text x={ox + 6} y={oy - s - 8}>1</text>
		<text x={ox + 1.5 * s} y={oy - 0.85 * s} class="blue"><MathText text="x²/4 + y² = 1" /></text>
	</svg>
</Figure>
