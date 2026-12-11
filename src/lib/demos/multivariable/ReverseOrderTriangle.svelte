<!--
	@component
	Static diagram for reversing ∫₀¹∫ₓ¹ … dy dx: the triangle with corners (0, 0), (0, 1), (1, 1),
	between the diagonal y = x and the line y = 1, with one vertical slice from the given order.
	Used by the double integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';

	const uid = $props.id();
	const s = 210; // px per unit
	const ox = 60;
	const oy = 290;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	const x0 = 0.42;
</script>

<Figure
	alt="Axes x and y from 0 to a bit past 1. The triangle with corners (0, 0), (0, 1) and (1, 1) is shaded: it lies above the diagonal y = x and below the line y = 1. A red vertical segment at one value of x runs from the diagonal up to y = 1."
	caption="In the given order a vertical slice runs from y = x up to y = 1. To reverse, slice the same triangle horizontally."
	width={380}
>
	<svg viewBox="20 30 330 300">
		<FigArrows {uid} />
		<!-- axes -->
		<line x1={X(-0.1)} y1={Y(0)} x2={X(1.3)} y2={Y(0)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={X(0)} y1={Y(-0.1)} x2={X(0)} y2={Y(1.3)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(1.3) - 2} y={Y(0) + 22} class="var">x</text>
		<text x={X(0) - 20} y={Y(1.3) + 10} class="var">y</text>

		<!-- the region -->
		<polygon points="{X(0)},{Y(0)} {X(1)},{Y(1)} {X(0)},{Y(1)}" class="fill-blue" stroke="none" />
		<line x1={X(0)} y1={Y(0)} x2={X(1.2)} y2={Y(1.2)} class="blue" />
		<line x1={X(0)} y1={Y(1)} x2={X(1.2)} y2={Y(1)} class="blue" />
		<text x={X(1.2) + 6} y={Y(1.2) + 4} class="blue"><MathText text="y = x" /></text>
		<text x={X(1.2) + 6} y={Y(1) + 5} class="blue"><MathText text="y = 1" /></text>

		<!-- ticks -->
		<line x1={X(1)} y1={Y(0) - 5} x2={X(1)} y2={Y(0) + 5} class="ink" stroke-width="1.5" />
		<text x={X(1)} y={Y(0) + 22} text-anchor="middle">1</text>
		<text x={X(0) - 10} y={Y(1) + 5} text-anchor="end">1</text>
		<text x={X(0) - 10} y={Y(0) + 18} text-anchor="end">0</text>
		<line x1={X(1)} y1={Y(0)} x2={X(1)} y2={Y(1)} class="muted dash" />

		<!-- the vertical slice -->
		<line x1={X(x0)} y1={Y(x0)} x2={X(x0)} y2={Y(1)} class="red" stroke-width="3" />
		<circle cx={X(x0)} cy={Y(x0)} r="3.5" fill="#e05d5d" stroke="none" />
		<circle cx={X(x0)} cy={Y(1)} r="3.5" fill="#e05d5d" stroke="none" />
		<line x1={X(x0)} y1={Y(0) - 4} x2={X(x0)} y2={Y(0) + 4} class="ink" stroke-width="1.5" />
		<text x={X(x0)} y={Y(0) + 22} text-anchor="middle" class="var">x</text>
		<line x1={X(x0)} y1={Y(x0)} x2={X(x0)} y2={Y(0)} class="muted dash" />
	</svg>
</Figure>
