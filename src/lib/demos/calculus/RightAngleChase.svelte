<!--
	@component
	Static diagram: two movers on perpendicular lines (north and east of a point O), their
	velocity arrows, and the straight-line distance D between them, drawn as a 3-4-5 triangle.
	Used by the related rates lesson (two ships, a police car and a speeder).

	<RightAngleChase origin="lighthouse" a="A" b="B" x="40 km" y="30 km" d="D = 50 km"
		xSpeed="20 km/h" ySpeed="15 km/h" />
	<RightAngleChase ... towards />   the northern mover heads south, towards O
-->
<script>
	import { Figure } from '#components';

	let {
		origin = 'O',
		a = 'A',
		b = 'B',
		x = 'x',
		y = 'y',
		d = 'D',
		xSpeed = '',
		ySpeed = '',
		towards = false,
		caption = 'The gap D is the hypotenuse of a right triangle whose legs x and y both change.'
	} = $props();
	const uid = $props.id();

	const O = { x: 90, y: 250 };
	const Bx = O.x + 240; // east mover
	const Ay = O.y - 180; // north mover
	const len = 58; // velocity arrow length
	// a label is a variable name in italics if it is one letter, else plain text
	const isVar = (/** @type {string} */ s) => /^[a-zA-Z]$/.test(s);
</script>

<Figure
	alt="Two perpendicular roads meet at the {origin}, at a right angle. {a} is {y} north of it, moving {towards ? 'south, towards the ' + origin : 'north'}{ySpeed ? ' at ' + ySpeed : ''}. {b} is {x} east of it, moving east{xSpeed ? ' at ' + xSpeed : ''}. A straight line {d} joins {a} and {b}, the hypotenuse of the right triangle."
	{caption}
	width={500}
>
	<svg viewBox="0 30 460 270">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- roads -->
		<line x1={O.x - 20} y1={O.y} x2={445} y2={O.y} class="muted" stroke-width="1.5" />
		<line x1={O.x} y1={O.y + 20} x2={O.x} y2={38} class="muted" stroke-width="1.5" />
		<text x={445} y={O.y + 20} text-anchor="end" class="small muted">east</text>
		<text x={O.x - 8} y={46} text-anchor="end" class="small muted">north</text>
		<polyline points="{O.x + 12},{O.y} {O.x + 12},{O.y - 12} {O.x},{O.y - 12}" fill="none" class="muted" stroke-width="1.2" />
		<circle cx={O.x} cy={O.y} r="4" class="ink" stroke="none" />
		<text x={O.x - 8} y={O.y + 22} text-anchor="end" class="small muted">{origin}</text>

		<!-- the gap -->
		<line x1={O.x} y1={Ay} x2={Bx} y2={O.y} class="blue" stroke-width="2.2" />
		<text x={(O.x + Bx) / 2 + 12} y={(Ay + O.y) / 2 - 8} class="blue" class:var={isVar(d)}>{d}</text>

		<!-- legs -->
		<text x={(O.x + Bx) / 2} y={O.y + 24} text-anchor="middle" class:var={isVar(x)}>{x}</text>
		<text x={O.x - 12} y={Ay + 0.6 * (O.y - Ay) + 5} text-anchor="end" class:var={isVar(y)}>{y}</text>

		<!-- movers and velocities -->
		<circle cx={O.x} cy={Ay} r="7" class="ink" stroke="none" />
		<text x={O.x - 14} y={Ay + 5} text-anchor="end">{a}</text>
		{#if towards}
			<line x1={O.x - 16} y1={Ay + 16} x2={O.x - 16} y2={Ay + 16 + len} class="red" stroke-width="2" marker-end="url(#{uid}-arr-red)" />
			<text x={O.x - 24} y={Ay + 16 + len / 2 + 5} text-anchor="end" class="red">{ySpeed}</text>
		{:else}
			<line x1={O.x} y1={Ay - 10} x2={O.x} y2={Ay - 10 - len / 2} class="red" stroke-width="2" marker-end="url(#{uid}-arr-red)" />
			<text x={O.x + 12} y={Ay - 16} class="red">{ySpeed}</text>
		{/if}

		<circle cx={Bx} cy={O.y} r="7" class="ink" stroke="none" />
		<text x={Bx} y={O.y + 24} text-anchor="middle">{b}</text>
		<line x1={Bx + 10} y1={O.y - 14} x2={Bx + 10 + len} y2={O.y - 14} class="red" stroke-width="2" marker-end="url(#{uid}-arr-red)" />
		<text x={Bx + 10 + len / 2} y={O.y - 22} text-anchor="middle" class="red">{xSpeed}</text>
	</svg>
</Figure>
