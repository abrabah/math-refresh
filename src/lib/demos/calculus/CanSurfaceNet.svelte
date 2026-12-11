<!--
	@component
	Static diagram: a closed cylindrical can of radius r and height h, and its surface unrolled
	into two discs (πr² each) and a rectangle 2πr wide and h high.
-->
<script>
	import { Figure } from '#components';

	// the can
	const cx = 90;
	const rx = 50;
	const ry = 14;
	const top = 70;
	const bot = 200;
	// the net: drawn radius 36, so the rectangle is 2π·36 ≈ 226 wide; height = can height
	const nr = 36;
	const nx = 250; // rectangle left
	const nw = 2 * Math.PI * nr;
	const ny = 95; // rectangle top
	const nh = bot - top - 30;
	const dc = nx + 60; // discs' centre x
</script>

<Figure
	alt="Left: a closed cylinder with radius r across the top and height h. Right: its surface laid flat: a rectangle 2 pi r wide and h high, with a disc of area pi r squared attached above and another below."
	caption="Cut the side and unroll it: a rectangle 2πr by h, plus two discs. That's A = 2πr² + 2πrh."
	width={540}
>
	<svg viewBox="0 10 540 270">
		<defs>
			<marker id="can-net-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- the can: side, hidden back of the bottom, front of the bottom, top -->
		<path d="M {cx - rx} {top} L {cx - rx} {bot} A {rx} {ry} 0 0 0 {cx + rx} {bot} L {cx + rx} {top} Z" class="fill-blue" stroke="none" />
		<path d="M {cx - rx} {top} L {cx - rx} {bot} A {rx} {ry} 0 0 0 {cx + rx} {bot} L {cx + rx} {top}" fill="none" class="blue" />
		<path d="M {cx - rx} {bot} A {rx} {ry} 0 0 1 {cx + rx} {bot}" fill="none" class="blue dash" />
		<ellipse {cx} cy={top} {rx} {ry} class="fill-gold gold" />
		<line x1={cx} y1={top} x2={cx + rx} y2={top} class="red" />
		<circle {cx} cy={top} r="2.5" />
		<text x={cx + rx / 2} y={top - ry - 6} text-anchor="middle" class="var red">r</text>
		<line x1={cx + rx + 18} y1={top} x2={cx + rx + 18} y2={bot} class="muted" stroke-width="1.2" marker-start="url(#can-net-arrow)" marker-end="url(#can-net-arrow)" />
		<text x={cx + rx + 28} y={(top + bot) / 2 + 6} class="var">h</text>

		<!-- unroll arrow -->
		<line x1="185" y1="145" x2="232" y2="145" class="muted" stroke-width="1.5" marker-end="url(#can-net-arrow)" />

		<!-- the net -->
		<circle cx={dc} cy={ny - nr} r={nr} class="fill-gold gold" />
		<circle cx={dc} cy={ny + nh + nr} r={nr} class="fill-gold gold" />
		<rect x={nx} y={ny} width={nw} height={nh} class="fill-blue blue" />
		<text x={dc} y={ny - nr + 5} text-anchor="middle">π<tspan class="var">r</tspan>²</text>
		<text x={dc} y={ny + nh + nr + 5} text-anchor="middle">π<tspan class="var">r</tspan>²</text>
		<line x1={nx + 4} y1={ny + 16} x2={nx + nw - 4} y2={ny + 16} class="muted" stroke-width="1.2" marker-start="url(#can-net-arrow)" marker-end="url(#can-net-arrow)" />
		<text x={nx + nw / 2} y={ny + 38} text-anchor="middle" class="muted">2π<tspan class="var">r</tspan></text>
		<text x={nx + nw / 2} y={ny + nh - 18} text-anchor="middle">area 2π<tspan class="var">rh</tspan></text>
		<text x={nx + nw + 12} y={ny + nh / 2 + 6} class="var">h</text>
	</svg>
</Figure>
