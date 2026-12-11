<!--
	@component
	Static diagram: the cardioid r = 1 + cos θ, shaded, with one ray from the origin (the cusp)
	to the curve. Used by the polar coordinates lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { steps, pts2 } from './figureGeometry.js';

	const uid = $props.id();
	const s = 115;
	const ox = 95;
	const oy = 190;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	const pt = (/** @type {number} */ t) => {
		const r = 1 + Math.cos(t);
		return [X(r * Math.cos(t)), Y(r * Math.sin(t))];
	};
	const curve = pts2(steps(0, 2 * Math.PI, 160).map(pt));
	const t0 = (55 * Math.PI) / 180;
	const ra = 34;
</script>

<Figure
	alt="The cardioid r = 1 + cos θ: a heart shape with its point (cusp) at the origin, reaching x = 2 on the right and about 1.3 above and below the x-axis. The inside is shaded. A red ray at angle θ runs from the origin to the curve."
	caption="Every ray from the origin starts at r = 0 and leaves at r = 1 + cos θ."
	width={420}
>
	<svg viewBox="30 20 360 340">
		<FigArrows {uid} />
		<line x1={X(-0.55)} y1={Y(0)} x2={X(2.45)} y2={Y(0)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={X(0)} y1={Y(-1.45)} x2={X(0)} y2={Y(1.5)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={X(2.45) - 4} y={Y(0) + 22} class="var">x</text>
		<text x={X(0) - 18} y={Y(1.5) + 10} class="var">y</text>

		<polygon points={curve} class="fill-blue blue" />

		<line x1={X(0)} y1={Y(0)} x2={pt(t0)[0]} y2={pt(t0)[1]} class="red" stroke-width="3" />
		<circle cx={pt(t0)[0]} cy={pt(t0)[1]} r="4" fill="#e05d5d" stroke="none" />
		<path d="M{X(0) + ra},{Y(0)} A{ra},{ra} 0 0 0 {X(0) + ra * Math.cos(t0)},{Y(0) - ra * Math.sin(t0)}" fill="none" class="red" stroke-width="1.5" />
		<text x={X(0) + ra + 6} y={Y(0) - 12} class="var red">θ</text>

		<line x1={X(2)} y1={Y(0) - 4} x2={X(2)} y2={Y(0) + 4} class="ink" stroke-width="1.5" />
		<text x={X(2) + 8} y={Y(0) + 20}>2</text>
		<text x={pt(t0)[0] + 12} y={pt(t0)[1] - 8} class="blue"><MathText text="r = 1 + cos θ" /></text>
	</svg>
</Figure>
