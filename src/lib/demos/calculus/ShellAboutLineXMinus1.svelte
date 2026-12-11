<!--
	@component
	Static diagram: the region between y = √x and y = x², with the vertical axis of rotation
	x = −1 (dashed) and one vertical strip (red) whose distance from that axis is the shell radius.
	Used by the mixed problems.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph, between } from './figurePlot.js';

	const f = frame(-1.6, 1.45, 150, 20, 15);
	const x0 = 0.45;
	const w = 0.05;
	const sq = (/** @type {number} */ x) => Math.sqrt(Math.max(0, x));
	const yArr = -0.14; // height of the radius arrow
</script>

<Figure
	alt="The curves y = √x and y = x², which enclose a lens-shaped region near the origin, shaded. A dashed vertical line x = −1 to the left is the axis of rotation. A thin red vertical strip crosses the region from the lower curve to the upper one, and an arrow from the axis to the strip marks the shell's radius."
	caption="The strip spins round x = −1, not the y-axis: measure its radius from the dashed line."
	width={460}
>
	<svg viewBox="0 0 450 282">
		<defs>
			<marker id="shell-xm1-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="shell-xm1-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<line x1={f.X(-1.5)} y1={f.Y(0)} x2={f.X(1.45)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#shell-xm1-arr)" />
		<text x={f.X(1.45) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-0.22)} x2={f.X(0)} y2={f.Y(1.4)} class="muted" stroke-width="1.2" marker-end="url(#shell-xm1-arr)" />
		<text x={f.X(0) + 8} y={f.Y(1.36) + 4} class="var muted">y</text>
		<text x={f.X(1)} y={f.Y(0) + 18} text-anchor="middle" class="small muted">1</text>

		<path d={between(sq, (x) => x * x, 0, 1, f)} class="fill-blue" stroke="none" />
		<path d={graph(sq, 0, 1.3, f)} fill="none" class="blue" stroke-width="2.5" />
		<path d={graph((x) => x * x, 0, 1.17, f)} fill="none" class="green" stroke-width="2.5" />
		<text x={f.X(0.3)} y={f.Y(sq(0.3)) - 12} text-anchor="end" class="blue"><tspan class="var">y</tspan> = √<tspan class="var">x</tspan></text>
		<text x={f.X(1.2)} y={f.Y(1.2 * 1.2) + 18} class="green"><tspan class="var">y</tspan> = <tspan class="var">x</tspan>²</text>

		<!-- axis of rotation -->
		<line x1={f.X(-1)} y1={f.Y(-0.25)} x2={f.X(-1)} y2={f.Y(1.4)} class="ink dash" />
		<text x={f.X(-1) - 8} y={f.Y(1.25)} text-anchor="end"><tspan class="var">x</tspan> = −1</text>

		<!-- strip and its radius -->
		<rect x={f.X(x0 - w / 2)} y={f.Y(sq(x0))} width={w * f.s} height={(sq(x0) - x0 * x0) * f.s} class="fill-red red" stroke-width="1.5" />
		<line x1={f.X(x0)} y1={f.Y(x0 * x0) + 3} x2={f.X(x0)} y2={f.Y(yArr) + 4} class="muted" stroke-width="1" stroke-dasharray="2 3" />
		<line x1={f.X(-1)} y1={f.Y(yArr)} x2={f.X(x0)} y2={f.Y(yArr)} class="red" stroke-width="1.3" marker-start="url(#shell-xm1-red)" marker-end="url(#shell-xm1-red)" />
		<text x={f.X(-0.5)} y={f.Y(yArr) - 7} text-anchor="middle" class="small red">radius</text>
	</svg>
</Figure>
