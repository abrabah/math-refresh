<!--
	@component
	Static diagram: the region swept from the pole by r = f(θ) between the rays θ = α and θ = β,
	with one thin wedge (red) of angle dθ and radius r: nearly a sector of a circle, area ½r² dθ.
	Used by the parametric and polar lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, sample, path } from './figurePlot.js';

	const rf = (/** @type {number} */ u) => 2.2 + 0.7 * Math.sin(2.4 * u - 0.3);
	const al = 0.25;
	const be = 1.35;
	const t0 = 0.78;
	const dt = 0.1;
	const f = frame(-0.4, 3.0, 78, 20, 14);
	const pt = (/** @type {number} */ u, rr = rf(u)) => [rr * Math.cos(u), rr * Math.sin(u)];
	const region = path([[0, 0], ...sample((u) => pt(u), al, be, 60)], f, true);
	const curve = path(sample((u) => pt(u), al - 0.15, be + 0.15, 60), f);
	const rw = rf(t0 + dt / 2);
	const wedge = path([[0, 0], ...sample((u) => pt(u, rw), t0, t0 + dt, 10)], f, true);
</script>

<Figure
	alt="A region fanning out from the pole, bounded by the curve r = f(θ) and the two rays θ = α and θ = β. A thin red wedge inside it, with a small angle dθ at the pole, reaches out to the curve at distance r. It is almost a sector of a circle of radius r."
	caption="Each thin wedge is nearly a sector of a circle: area ½r² dθ. Add them from α to β."
	width={420}
>
	<svg viewBox="0 0 330 260">
		<path d={region} class="fill-blue" stroke="none" />
		<path d={curve} fill="none" class="blue" stroke-width="2.5" />
		<text x={f.X(pt(be + 0.15)[0]) - 6} y={f.Y(pt(be + 0.15)[1]) + 4} text-anchor="end" class="blue"><tspan class="var">r</tspan> = <tspan class="var">f</tspan>(<tspan class="var">θ</tspan>)</text>
		{#each [[al, 'α'], [be, 'β']] as [u, name]}
			<line x1={f.X(0)} y1={f.Y(0)} x2={f.X(pt(+u, rf(+u) + 0.35)[0])} y2={f.Y(pt(+u, rf(+u) + 0.35)[1])} class="muted" stroke-width="1.3" />
			<text x={f.X(pt(+u, rf(+u) + 0.5)[0])} y={f.Y(pt(+u, rf(+u) + 0.5)[1]) + 5} text-anchor="middle" class="muted"><tspan class="var">θ</tspan> = <tspan class="var">{name}</tspan></text>
		{/each}
		<line x1={f.X(-0.3)} y1={f.Y(0)} x2={f.X(3.6)} y2={f.Y(0)} class="muted" stroke-width="1" />

		<path d={wedge} class="fill-red red" stroke-width="1.6" />
		<text x={f.X(pt(t0 + dt / 2, rw + 0.3)[0])} y={f.Y(pt(t0 + dt / 2, rw + 0.3)[1]) + 5} text-anchor="middle" class="small red"><tspan class="var">dθ</tspan></text>
		<text x={f.X(pt(t0 - 0.08, rw * 0.55)[0])} y={f.Y(pt(t0 - 0.08, rw * 0.55)[1]) + 5} text-anchor="middle" class="var red">r</text>
		<circle cx={f.X(0)} cy={f.Y(0)} r="3.5" fill="#2b3445" stroke="none" />
	</svg>
</Figure>
