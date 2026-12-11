<!--
	@component
	Static diagram: a² − b² = (a + b)(a − b). A b × b corner is cut from an a × a square; the
	L-shape left over is cut in two and rearranged into an (a + b) by (a − b) rectangle.
-->
<script>
	import { Figure } from '#components';

	const a = 160;
	const b = 60;
	const ox = 40; // left square, top-left
	const oy = 74;
	const rx = 320; // rectangle on the right, top-left
	const ry = oy + b; // aligned with the bottom of the square
</script>

<Figure
	alt="Left: a square of side a with a smaller b by b square removed from its bottom-right corner, leaving an L-shape of area a² − b². The L-shape is cut into a blue a by (a − b) strip and a green (a − b) by b piece. Right: the green piece is turned and put next to the blue strip, making a rectangle of width a + b and height a − b."
	caption="Move the green piece and the L-shape becomes a rectangle: a² − b² = (a + b)(a − b)."
	width={560}
>
	<svg viewBox="0 0 600 272">
		<defs>
			<marker id="diff-squares-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- the square with a corner cut out -->
		<rect x={ox} y={oy} width={a} height={a - b} class="fill-blue blue" />
		<rect x={ox} y={oy + a - b} width={a - b} height={b} class="fill-green green" />
		<rect x={ox + a - b} y={oy + a - b} width={b} height={b} fill="none" class="muted dash" />
		<text x={ox + a / 2} y={oy - 10} text-anchor="middle" class="var">a</text>
		<text x={ox - 12} y={oy + a / 2 + 5} text-anchor="middle" class="var">a</text>
		<text x={ox + a - b / 2} y={oy + a + 22} text-anchor="middle" class="var">b</text>
		<text x={ox + a + 12} y={oy + a - b / 2 + 5} text-anchor="middle" class="var">b</text>
		<text x={ox + a / 2} y="24" text-anchor="middle"><tspan class="var">a</tspan>² − <tspan class="var">b</tspan>²</text>

		<line x1={ox + a + 40} y1={ry + (a - b) / 2} x2={rx - 30} y2={ry + (a - b) / 2} class="muted" stroke-width="1.5" marker-end="url(#diff-squares-arrow)" />

		<!-- rearranged into a rectangle -->
		<rect x={rx} y={ry} width={a} height={a - b} class="fill-blue blue" />
		<rect x={rx + a} y={ry} width={b} height={a - b} class="fill-green green" />
		<text x={rx + (a + b) / 2} y={ry + a - b + 24} text-anchor="middle"><tspan class="var">a</tspan> + <tspan class="var">b</tspan></text>
		<text x={rx + a + b + 12} y={ry + (a - b) / 2 + 5}><tspan class="var">a</tspan> − <tspan class="var">b</tspan></text>
		<text x={rx + (a + b) / 2} y="24" text-anchor="middle">(<tspan class="var">a</tspan> + <tspan class="var">b</tspan>)(<tspan class="var">a</tspan> − <tspan class="var">b</tspan>)</text>
	</svg>
</Figure>
