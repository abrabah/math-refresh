<!--
	@component
	Static diagram: the circle r = 3 cos θ and the cardioid r = 1 + cos θ, with the region inside
	the circle and outside the cardioid shaded. Used by the mixed problems.
-->
<script>
	import { Figure } from '#components';
	import { frame, sample, path } from './figurePlot.js';

	const f = frame(-0.75, 1.85, 82, 20, 14);
	const polar = (/** @type {(t: number) => number} */ r, /** @type {number} */ a, /** @type {number} */ b, n = 120) =>
		sample((t) => [r(t) * Math.cos(t), r(t) * Math.sin(t)], a, b, n);
	const circ = (/** @type {number} */ t) => 3 * Math.cos(t);
	const card = (/** @type {number} */ t) => 1 + Math.cos(t);
	const a = Math.PI / 3;
	const region = path([...polar(circ, -a, a, 60), ...polar(card, a, -a, 60)], f, true);
</script>

<Figure
	alt="The circle r = 3 cos θ, centred at (1.5, 0) with radius 1.5, and the heart-shaped cardioid r = 1 + cos θ, which has its cusp at the origin and reaches out to (2, 0). They cross at two points, above and below the x-axis. The region inside the circle but outside the cardioid, a crescent on the right, is shaded."
	caption="The shaded crescent is inside the circle and outside the cardioid."
	width={440}
>
	<svg viewBox="0 0 390 322">
		<defs>
			<marker id="circ-card-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1={f.X(-0.7)} y1={f.Y(0)} x2={f.X(3.4)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#circ-card-arr)" />
		<text x={f.X(3.4) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<line x1={f.X(0)} y1={f.Y(-1.8)} x2={f.X(0)} y2={f.Y(1.8)} class="muted" stroke-width="1.2" marker-end="url(#circ-card-arr)" />
		<text x={f.X(0) + 8} y={f.Y(1.75) + 4} class="var muted">y</text>

		<path d={region} class="fill-red" stroke="none" />
		<path d={path(polar(circ, 0, Math.PI), f, true)} fill="none" class="blue" stroke-width="2.5" />
		<path d={path(polar(card, 0, 2 * Math.PI, 160), f, true)} fill="none" class="green" stroke-width="2.5" />
		<text x={f.X(2.75)} y={f.Y(1.32)} class="blue"><tspan class="var">r</tspan> = 3 cos <tspan class="var">θ</tspan></text>
		<text x={f.X(-0.15)} y={f.Y(-1.5)} text-anchor="end" class="green"><tspan class="var">r</tspan> = 1 + cos <tspan class="var">θ</tspan></text>
	</svg>
</Figure>
