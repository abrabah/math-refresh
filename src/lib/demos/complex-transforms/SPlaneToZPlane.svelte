<!--
	@component
	Static diagram: the map z = e^{sT} from the s-plane to the z-plane. The left half-plane (shaded)
	lands inside the unit circle, the imaginary axis on the circle, and s = 0 at z = 1.
	Used by the z-transform lesson.
-->
<script>
	import { Figure } from '#components';

	const sy = 125; // both panels' real axes
	const sx = 150; // s-plane origin
	const zx = 445; // z-plane origin
	const R = 72; // unit circle radius
</script>

<Figure
	alt="Two planes side by side, joined by an arrow labelled z = e to the sT. On the left, the s-plane with its left half shaded green, labelled Re s < 0, the imaginary axis drawn in blue, and the origin s = 0 marked with a gold dot. On the right, the z-plane with the unit circle drawn in blue and its inside shaded green, labelled |z| < 1, and the point z = 1 marked with a gold dot."
	caption="Same colour, same place: the left half-plane goes inside the circle, the imaginary axis onto it, and s = 0 to z = 1."
	width={600}
>
	<svg viewBox="10 10 545 230">
		<defs>
			<marker id="s2z-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- s-plane -->
		<rect x="30" y="30" width={sx - 30} height="190" class="fill-green" stroke="none" />
		<line x1="30" y1={sy} x2="255" y2={sy} class="ink" stroke-width="1.5" marker-end="url(#s2z-arrow)" />
		<line x1={sx} y1="220" x2={sx} y2="26" class="blue" stroke-width="3" />
		<text x="40" y="48" class="muted"><tspan class="var">s</tspan>-plane</text>
		<text x="90" y="180" text-anchor="middle" class="green">Re <tspan class="var">s</tspan> &lt; 0</text>
		<circle cx={sx} cy={sy} r="5.5" fill="#d4a017" stroke="none" />
		<text x={sx + 10} y={sy + 22} class="gold"><tspan class="var">s</tspan> = 0</text>
		<text x={sx + 10} y="40" class="small blue">Re <tspan class="var">s</tspan> = 0</text>

		<!-- the map -->
		<line x1="268" y1="80" x2="338" y2="80" class="ink" stroke-width="1.5" marker-end="url(#s2z-arrow)" />
		<text x="303" y="68" text-anchor="middle"><tspan class="var">z</tspan> = <tspan class="var">e</tspan><tspan dy="-7" font-size="12" font-style="italic">sT</tspan></text>

		<!-- z-plane -->
		<circle cx={zx} cy={sy} r={R} class="fill-green blue" stroke-width="3" />
		<line x1="350" y1={sy} x2="545" y2={sy} class="ink" stroke-width="1.5" marker-end="url(#s2z-arrow)" />
		<line x1={zx} y1="220" x2={zx} y2="26" class="ink" stroke-width="1.5" marker-end="url(#s2z-arrow)" />
		<text x="352" y="48" class="muted"><tspan class="var">z</tspan>-plane</text>
		<text x={zx - 34} y={sy + 34} text-anchor="middle" class="green">|<tspan class="var">z</tspan>| &lt; 1</text>
		<circle cx={zx + R} cy={sy} r="5.5" fill="#d4a017" stroke="none" />
		<text x={zx + R + 6} y={sy + 22} class="gold"><tspan class="var">z</tspan> = 1</text>
		<text x={zx + 0.72 * R + 8} y={sy - 0.72 * R - 6} class="small blue">|<tspan class="var">z</tspan>| = 1</text>
	</svg>
</Figure>
