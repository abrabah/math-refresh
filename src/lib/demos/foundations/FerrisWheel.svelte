<!--
	@component
	Static diagram: a Ferris wheel of radius 20 m with its centre 22 m above the ground. The rider boards at the
	bottom at t = 0 and has turned through πt/4 after t minutes; their height is h(t). To scale.
	Used in the unit circle lesson.
-->
<script>
	import { Figure } from '#components';

	const k = 5; // px per metre
	const g = 250; // ground
	const cx = 210;
	const cy = g - 22 * k;
	const R = 20 * k;
	const phi = (3 * Math.PI) / 4; // the angle turned, measured from the bottom (t = 3)
	const rider = [cx + R * Math.sin(phi), cy + R * Math.cos(phi)];
	const bottom = [cx, cy + R];
	const ra = 44;
	const xh = cx + R + 40; // the h(t) dimension line
	const xc = cx - R - 40; // the centre-height dimension line
</script>

<Figure
	alt="A Ferris wheel of radius 20 metres whose centre is 22 metres above the ground, so its bottom is 2 metres up. The boarding point at the bottom is marked t equals 0. The rider has turned through an angle pi t over 4 from the bottom, anticlockwise. A red dimension line shows the rider's height above the ground, h of t."
	caption="The centre is 22 m up and the radius is 20 m, so the rider swings between 2 m and 42 m."
	width={440}
>
	<svg viewBox="40 {cy - R - 20} 340 {g - cy + R + 45}">
		<defs>
			<marker id="ferris-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="ferris-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- support and ground -->
		<polyline points="{cx - 90},{g} {cx},{cy} {cx + 90},{g}" fill="none" class="muted" stroke-width="2.5" />
		<line x1="45" y1={g} x2="375" y2={g} class="ink" />

		<!-- wheel -->
		<circle {cx} {cy} r={R} fill="none" class="ink" stroke-width="2.5" />
		<line x1={cx} y1={cy} x2={bottom[0]} y2={bottom[1]} class="ink dash" />
		<line x1={cx} y1={cy} x2={rider[0]} y2={rider[1]} class="ink" />
		<path d="M{cx},{cy + ra} A{ra},{ra} 0 0 0 {cx + ra * Math.sin(phi)},{cy + ra * Math.cos(phi)}" fill="none" class="gold" stroke-width="1.5" />
		<circle {cx} {cy} r="4" />
		<circle cx={bottom[0]} cy={bottom[1]} r="4.5" fill="#fff" class="ink" stroke-width="1.5" />
		<circle cx={rider[0]} cy={rider[1]} r="6" fill="#e05d5d" stroke="none" />

		<text x={cx - 6} y={cy + R / 2 + 22} text-anchor="end">20 m</text>
		<text x={cx + 62 * Math.sin(phi / 2)} y={cy + 62 * Math.cos(phi / 2) + 5} text-anchor="middle" class="small gold">π<tspan class="var">t</tspan>/4</text>
		<text x={bottom[0]} y={g + 20} text-anchor="middle" class="small muted">
			<tspan class="var">t</tspan> = 0
		</text>

		<!-- heights -->
		<line x1={xc} y1={g} x2={xc} y2={cy} class="muted" stroke-width="1.2" marker-start="url(#ferris-arrow)" marker-end="url(#ferris-arrow)" />
		<line x1={xc - 6} y1={cy} x2={cx - 8} y2={cy} class="muted dash" stroke-width="1" />
		<text x={xc - 8} y={(g + cy) / 2 + 5} text-anchor="end">22 m</text>
		<line x1={xh} y1={g} x2={xh} y2={rider[1]} class="red" stroke-width="1.4" marker-start="url(#ferris-arrow-red)" marker-end="url(#ferris-arrow-red)" />
		<line x1={rider[0] + 8} y1={rider[1]} x2={xh + 6} y2={rider[1]} class="red dash" stroke-width="1" />
		<text x={xh + 8} y={(g + rider[1]) / 2 + 5} class="red"><tspan class="var">h</tspan>(<tspan class="var">t</tspan>)</text>
	</svg>
</Figure>
