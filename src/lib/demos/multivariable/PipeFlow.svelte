<!--
	@component
	Static diagram of laminar pipe flow. Left: the pipe's circular cross-section of radius R with a
	thin ring at radius r. Right: a side view with the parabolic velocity profile, fastest on the
	centre line and zero at the wall. Used by the polar coordinates lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { steps, pts2 } from './figureGeometry.js';

	const uid = $props.id();
	const cx = 115;
	const cy = 160;
	const R = 90;
	const r = 55;
	const dr = 12;
	// side view
	const x0 = 290; // left end of the walls
	const x1 = 560;
	const bx = 315; // baseline of the velocity arrows
	const L = 175; // centre-line arrow length
	const v = (/** @type {number} */ y) => L * (1 - ((y - cy) / R) ** 2);
	const arrows = [-75, -55, -35, -15, 0, 15, 35, 55, 75].map((d) => cy + d);
	const profile = pts2(steps(cy - R, cy + R, 60).map((y) => [bx + v(y), y]));
</script>

<Figure
	alt="Left: the circular cross-section of a pipe of radius R, with a thin red ring at radius r and width dr. Right: a side view of the pipe between its two walls, with velocity arrows across it. The arrows are longest, v max, on the centre line and shrink to zero at the walls; their tips trace a parabola."
	caption="The speed depends only on r, so add up thin rings: each has area about 2πr dr."
	width={600}
>
	<svg viewBox="10 40 590 250">
		<FigArrows {uid} />
		<!-- cross-section -->
		<circle {cx} {cy} r={R} class="fill-blue blue" />
		<circle {cx} {cy} r={r + dr / 2} fill="none" stroke="rgba(224,93,93,0.35)" stroke-width={dr} />
		<circle {cx} {cy} r="3" fill="#2b3445" stroke="none" />
		<line x1={cx} y1={cy} x2={cx + R * Math.cos(-0.6)} y2={cy + R * Math.sin(-0.6)} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={cx + 0.62 * R * Math.cos(-0.6) - 2} y={cy + 0.62 * R * Math.sin(-0.6) - 8} class="var">R</text>
		<line x1={cx} y1={cy} x2={cx - r} y2={cy} class="red" stroke-width="1.5" marker-end="url(#{uid}-red)" />
		<text x={cx - r / 2} y={cy + 20} text-anchor="middle" class="var red">r</text>
		<text x={cx - r - dr / 2} y={cy + R + 26} text-anchor="middle" class="red"><tspan class="var">dr</tspan></text>
		<line x1={cx - r - dr / 2} y1={cy + R + 10} x2={cx - r - dr / 2} y2={cy + 6} class="red" stroke-width="1" />

		<!-- side view: walls -->
		<line x1={x0} y1={cy - R} x2={x1} y2={cy - R} class="ink" stroke-width="3" />
		<line x1={x0} y1={cy + R} x2={x1} y2={cy + R} class="ink" stroke-width="3" />
		<line x1={x0} y1={cy} x2={x1} y2={cy} class="muted dash" />
		<line x1={bx} y1={cy - R} x2={bx} y2={cy + R} class="muted" stroke-width="1.2" />
		<polyline points={profile} fill="none" class="blue" stroke-width="1.5" />
		{#each arrows as y (y)}
			<line x1={bx} y1={y} x2={bx + v(y)} y2={y} class={y === cy ? 'red' : 'blue'} stroke-width={y === cy ? 2.5 : 1.6} marker-end="url(#{uid}-{y === cy ? 'red' : 'blue'})" />
		{/each}
		<text x={bx + L + 10} y={cy - 8} class="red"><tspan class="var">v</tspan><tspan dy="4" font-size="11">max</tspan></text>
		<text x={bx + 8} y={cy - R - 10} class="muted"><tspan class="var">v</tspan> = 0 at the wall</text>
	</svg>
</Figure>
