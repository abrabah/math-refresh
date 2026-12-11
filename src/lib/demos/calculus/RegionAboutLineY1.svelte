<!--
	@component
	Static diagram: the region between y = x² and y = 1, rotated about the line y = 1 itself.
	One slice (red) runs from the curve up to the axis: its length is the disc's radius.
	The dashed curve is the region's mirror image in the axis. Used by the volumes lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph, between } from './figurePlot.js';

	const f = frame(-1.65, 2.25, 105, 20, 15);
	const x0 = 0.55;
</script>

<Figure
	alt="The parabola y = x² and the horizontal line y = 1, which is dashed and marked as the axis of rotation. The region between them, from x = −1 to 1, is shaded. A red vertical segment at one value of x runs from the parabola up to the line: the radius of the disc that slice sweeps out. A dashed upside-down parabola above the line is the region's mirror image."
	caption="Each slice spins round y = 1 into a solid disc: its radius is the gap from the curve up to the axis."
	width={400}
>
	<svg viewBox="0 0 390 300">
		<defs>
			<marker id="about-y1-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1={f.X(-1.6)} y1={f.Y(0)} x2={f.X(1.65)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#about-y1-arr)" />
		<text x={f.X(1.65) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-0.12)} x2={f.X(0)} y2={f.Y(2.2)} class="muted" stroke-width="1.2" marker-end="url(#about-y1-arr)" />
		<text x={f.X(0) + 8} y={f.Y(2.15) + 4} class="var muted">y</text>
		<text x={f.X(-1)} y={f.Y(0) + 18} text-anchor="middle" class="small muted">−1</text>
		<text x={f.X(1)} y={f.Y(0) + 18} text-anchor="middle" class="small muted">1</text>

		<!-- region and its mirror image -->
		<path d={between(() => 1, (x) => x * x, -1, 1, f)} class="fill-blue" stroke="none" />
		<path d={graph((x) => 2 - x * x, -1, 1, f)} fill="none" class="muted dash" />
		<path d={graph((x) => x * x, -1.25, 1.25, f)} fill="none" class="blue" />
		<text x={f.X(-1.3)} y={f.Y(1.62)} text-anchor="end" class="blue"><tspan class="var">y</tspan> = <tspan class="var">x</tspan>²</text>

		<!-- the axis of rotation -->
		<line x1={f.X(-1.55)} y1={f.Y(1)} x2={f.X(1.55)} y2={f.Y(1)} class="ink dash" />
		<text x={f.X(-1.55)} y={f.Y(1) + 20} class="small"><tspan class="var">y</tspan> = 1</text>

		<!-- one slice -->
		<line x1={f.X(x0)} y1={f.Y(x0 * x0)} x2={f.X(x0)} y2={f.Y(1)} class="red" stroke-width="3" />
		<line x1={f.X(x0)} y1={f.Y(1)} x2={f.X(x0)} y2={f.Y(2 - x0 * x0)} class="red dash" />
		<text x={f.X(x0) + 8} y={f.Y((1 + x0 * x0) / 2) + 5} class="small red">radius</text>
	</svg>
</Figure>
