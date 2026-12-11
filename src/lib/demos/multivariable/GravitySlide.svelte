<!--
	@component
	Static diagram: a winding slide from 10 m up down to the ground, ending 7 m to the side, with
	gravity pulling straight down on a 2 kg mass. Used by the line integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const s = 24; // px per metre
	const ox = 80;
	const oy = 290;
	const X = (/** @type {number} */ x) => ox + s * x;
	const Y = (/** @type {number} */ y) => oy - s * y;
	// a winding slide from (0, 10) to (7, 0)
	const slide = steps(0, 1, 160).map((t) => {
		const x = 7 * t + 1.8 * Math.sin(2 * Math.PI * t);
		const y = 10 * (1 - t) ** 1.2 + 0.9 * Math.sin(3 * Math.PI * t) * (1 - t);
		return [X(x), Y(Math.max(0, y))];
	});
	const m = slide[20];
</script>

<Figure
	alt="A winding slide that starts 10 m above the ground at the left and swirls down to the ground 7 m to the right. A 2 kg mass on the slide feels gravity, an arrow pointing straight down labelled (0, −2g)."
	caption="However the slide winds, gravity only ever pulls straight down. Only the 10 m drop matters."
	width={420}
>
	<svg viewBox="20 20 330 310">
		<FigArrows {uid} />
		<!-- ground and height -->
		<line x1={X(-1.5)} y1={Y(0)} x2={X(10)} y2={Y(0)} class="ink" stroke-width="2" />
		<line x1={X(-1.2)} y1={Y(0)} x2={X(-1.2)} y2={Y(10)} class="muted" stroke-width="1.2" marker-start="url(#{uid}-muted)" marker-end="url(#{uid}-muted)" />
		<line x1={X(-1.5)} y1={Y(10)} x2={X(0) - 6} y2={Y(10)} class="muted dash" stroke-width="1" />
		<text x={X(-1.2) - 8} y={Y(5) + 5} text-anchor="end" class="muted">10 m</text>
		<line x1={X(0)} y1={Y(0) + 18} x2={X(7)} y2={Y(0) + 18} class="muted" stroke-width="1.2" marker-start="url(#{uid}-muted)" marker-end="url(#{uid}-muted)" />
		<text x={X(3.5)} y={Y(0) + 36} text-anchor="middle" class="muted">7 m</text>

		<!-- the slide -->
		<polyline points={pts2(slide)} fill="none" class="blue" stroke-width="3" />
		<line {...arrowAt(slide, 0.38)} class="blue" stroke-width="3" marker-end="url(#{uid}-blue)" />
		<line {...arrowAt(slide, 0.85)} class="blue" stroke-width="3" marker-end="url(#{uid}-blue)" />
		<circle cx={X(0)} cy={Y(10)} r="4" fill="#3d7dd8" stroke="none" />
		<circle cx={X(7)} cy={Y(0)} r="4" fill="#3d7dd8" stroke="none" />

		<!-- the mass and gravity -->
		<rect x={m[0] - 9} y={m[1] - 18} width="18" height="18" rx="2" fill="#2b3445" stroke="none" />
		<text x={m[0] + 14} y={m[1] - 6} class="small">2 kg</text>
		<line x1={m[0]} y1={m[1] - 9} x2={m[0]} y2={m[1] + 52} class="red" stroke-width="2.5" marker-end="url(#{uid}-red)" />
		<text x={m[0] - 8} y={m[1] + 48} text-anchor="end" class="red">(0, −2<tspan class="var">g</tspan>)</text>
	</svg>
</Figure>
