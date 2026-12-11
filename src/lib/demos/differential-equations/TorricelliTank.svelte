<!--
	@component
	Static diagram: a cylindrical tank of cross-section A, water depth h, draining through a hole
	of area a in the bottom with outflow speed √(2gh) (Torricelli's law).
-->
<script>
	import { Figure } from '#components';

	const L = 90; // tank's left wall
	const R = 250; // right wall
	const cx = (L + R) / 2;
	const rx = (R - L) / 2;
	const ry = 13;
	const top = 30;
	const surf = 95; // water surface
	const bot = 225; // bottom (centre of the bottom ellipse)
</script>

<Figure
	alt="A cylindrical tank with cross-sectional area A, filled with water to depth h. Water leaves through a small hole of area a in the bottom as a jet with speed square root of 2 g h."
	caption="The level h falls as water leaves through the hole at speed √(2gh)."
	width={440}
>
	<svg viewBox="0 10 440 320">
		<defs>
			<marker id="torricelli-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="torricelli-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- water body and surface -->
		<path
			d="M{L},{surf} L{L},{bot} A{rx},{ry} 0 0 0 {R},{bot} L{R},{surf} A{rx},{ry} 0 0 1 {L},{surf} Z"
			class="fill-blue"
			stroke="none"
		/>
		<ellipse cx={cx} cy={surf} {rx} {ry} class="fill-blue blue" />
		<text x={cx} y={surf + 5} text-anchor="middle">area <tspan class="var">A</tspan></text>

		<!-- tank outline -->
		<ellipse cx={cx} cy={top} {rx} {ry} fill="none" class="muted" stroke-width="1.5" />
		<line x1={L} y1={top} x2={L} y2={bot} class="ink" />
		<line x1={R} y1={top} x2={R} y2={bot} class="ink" />
		<path d="M{L},{bot} A{rx},{ry} 0 0 1 {R},{bot}" fill="none" class="muted dash" />
		<path d="M{L},{bot} A{rx},{ry} 0 0 0 {R},{bot}" fill="none" class="ink" />

		<!-- hole and jet -->
		<path
			d="M{cx - 6},{bot + ry} C{cx - 6},{bot + ry + 30} {cx - 3},{bot + ry + 50} {cx - 3},{bot + ry + 70} L{cx + 3},{bot + ry + 70} C{cx + 3},{bot + ry + 50} {cx + 6},{bot + ry + 30} {cx + 6},{bot + ry} Z"
			class="fill-blue blue"
			stroke-width="1.2"
		/>
		<line x1={cx - 70} y1={bot + ry + 28} x2={cx - 10} y2={bot + ry + 3} class="muted" stroke-width="1" />
		<text x={cx - 74} y={bot + ry + 33} text-anchor="end">hole, area <tspan class="var">a</tspan></text>
		<line x1={cx + 22} y1={bot + ry + 8} x2={cx + 22} y2={bot + ry + 62} class="muted" stroke-width="1.5" marker-end="url(#torricelli-arrow)" />
		<text x={cx + 32} y={bot + ry + 42}>speed √(2<tspan class="var">g</tspan><tspan class="var">h</tspan>)</text>

		<!-- depth h -->
		<line x1={R + 30} y1={surf} x2={R + 30} y2={bot} class="red" stroke-width="1.5" marker-start="url(#torricelli-arrow-red)" marker-end="url(#torricelli-arrow-red)" />
		<line x1={R + 4} y1={surf} x2={R + 38} y2={surf} class="muted" stroke-width="1" />
		<line x1={R + 4} y1={bot} x2={R + 38} y2={bot} class="muted" stroke-width="1" />
		<text x={R + 44} y={(surf + bot) / 2 + 6} class="var red">h</text>
	</svg>
</Figure>
