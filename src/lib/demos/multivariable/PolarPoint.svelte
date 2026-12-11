<!--
	@component
	Static diagram: a point P = (x, y) given by its distance r from the origin and its angle θ
	from the positive x-axis, with x = r cos θ and y = r sin θ as the legs of a right triangle.
	Used by the polar coordinates lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';

	const uid = $props.id();
	const s = 115;
	const ox = 60;
	const oy = 250;
	const r = 2;
	const t = (36 * Math.PI) / 180;
	const Px = ox + s * r * Math.cos(t);
	const Py = oy - s * r * Math.sin(t);
	const ra = 42; // angle arc radius
	const q = 11; // right-angle mark
</script>

<Figure
	alt="Axes x and y. A segment of length r runs from the origin O to a point P = (x, y), at angle θ above the positive x-axis. A dashed vertical line drops from P to the x-axis, making a right triangle with horizontal leg r cos θ and vertical leg r sin θ."
	caption="r is the distance from the origin and θ the angle from the positive x-axis. The legs of the right triangle are x and y."
	width={440}
>
	<svg viewBox="20 40 420 255">
		<FigArrows {uid} />
		<!-- axes -->
		<line x1={ox - 25} y1={oy} x2={ox + 330} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<line x1={ox} y1={oy + 20} x2={ox} y2={oy - 195} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={ox + 325} y={oy + 22} class="var">x</text>
		<text x={ox - 20} y={oy - 185} class="var">y</text>
		<text x={ox - 10} y={oy + 20} text-anchor="end">O</text>

		<!-- legs -->
		<line x1={Px} y1={Py} x2={Px} y2={oy} class="green dash" />
		<line x1={ox} y1={oy} x2={Px} y2={oy} class="green" stroke-width="3" />
		<polyline points="{Px - q},{oy} {Px - q},{oy - q} {Px},{oy - q}" fill="none" class="muted" stroke-width="1.2" />
		<text x={(ox + Px) / 2} y={oy + 24} text-anchor="middle" class="green"><MathText text="x = r cos θ" /></text>
		<text x={Px + 10} y={(Py + oy) / 2 + 5} class="green"><MathText text="y = r sin θ" /></text>

		<!-- the radius and the angle -->
		<line x1={ox} y1={oy} x2={Px} y2={Py} class="blue" stroke-width="2.5" />
		<text x={(ox + Px) / 2 - 10} y={(oy + Py) / 2 - 10} class="var blue">r</text>
		<path d="M{ox + ra},{oy} A{ra},{ra} 0 0 0 {ox + ra * Math.cos(t)},{oy - ra * Math.sin(t)}" fill="none" class="red" stroke-width="1.8" />
		<text x={ox + ra + 8} y={oy - 10} class="var red">θ</text>

		<circle cx={Px} cy={Py} r="4.5" fill="#2b3445" stroke="none" />
		<text x={Px + 10} y={Py - 8}><tspan class="var">P</tspan> = (<tspan class="var">x</tspan>, <tspan class="var">y</tspan>)</text>
	</svg>
</Figure>
