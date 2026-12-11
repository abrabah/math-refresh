<!--
	@component
	Static diagram: a tiny square of side h centred at (x, y), walked counter-clockwise. Each edge is
	labelled with the field component that pushes along it, evaluated at the edge's midpoint.
	Used by the Green's theorem lesson (circulation and curl).
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const cx = 300;
	const cy = 165;
	const a = 95; // half the side
	const corners = [
		[cx - a, cy + a],
		[cx + a, cy + a],
		[cx + a, cy - a],
		[cx - a, cy - a]
	];
	const edges = corners.map((p, i) => [p, corners[(i + 1) % 4]]);
</script>

<Figure
	alt="A small square of side h centred at the point (x, y), with arrows going counter-clockwise round its edges. The bottom edge, walked to the right, is labelled P(x, y − h/2); the right edge, walked up, Q(x + h/2, y); the top edge, walked to the left, P(x, y + h/2); the left edge, walked down, Q(x − h/2, y)."
	caption="Along the bottom and top only P pushes you along the edge; along the sides only Q does."
	width={560}
>
	<svg viewBox="60 25 480 310">
		<FigArrows {uid} />
		<rect x={cx - a} y={cy - a} width={2 * a} height={2 * a} class="fill-blue" stroke="none" />
		{#each edges as e, i (i)}
			<line x1={e[0][0]} y1={e[0][1]} x2={e[1][0]} y2={e[1][1]} class="red" stroke-width="2.5" />
			<line {...arrowAt(e, 0.56)} class="red" stroke-width="2.5" marker-end="url(#{uid}-red)" />
		{/each}
		<circle {cx} {cy} r="4" fill="#2b3445" stroke="none" />
		<text x={cx} y={cy + 24} text-anchor="middle">(<tspan class="var">x</tspan>, <tspan class="var">y</tspan>)</text>

		<text x={cx} y={cy + a + 26} text-anchor="middle"><MathText text="P(x, y − h/2)" /></text>
		<text x={cx} y={cy - a - 12} text-anchor="middle"><MathText text="P(x, y + h/2)" /></text>
		<text x={cx + a + 12} y={cy + 5}><MathText text="Q(x + h/2, y)" /></text>
		<text x={cx - a - 12} y={cy + 5} text-anchor="end"><MathText text="Q(x − h/2, y)" /></text>

		<!-- side h -->
		<line x1={cx - a} y1={cy + a + 44} x2={cx - 14} y2={cy + a + 44} class="muted" stroke-width="1.2" marker-start="url(#{uid}-muted)" />
		<line x1={cx + 14} y1={cy + a + 44} x2={cx + a} y2={cy + a + 44} class="muted" stroke-width="1.2" marker-end="url(#{uid}-muted)" />
		<text x={cx} y={cy + a + 50} text-anchor="middle" class="var muted">h</text>
	</svg>
</Figure>
