<!--
	@component
	Static diagram: the mirror plane x + 2y + 2z = 0 seen edge-on, with its normal n = (1, 2, 2) at
	the origin, the lamp at (3, 3, 3) above it and the unknown image below, at the same distance.
	Drawn to scale in the plane through the origin that contains n and the lamp.
	Used by the mixed problems of the linear algebra module.
-->
<script>
	import { Figure } from '#components';

	const u = 24; // px per unit
	const O = [150, 160];
	// the lamp is 5 units from the plane and √2 units along it
	const L = [O[0] + Math.SQRT2 * u, O[1] - 5 * u];
	const F = [L[0], O[1]]; // foot on the mirror
	const I = [L[0], O[1] + 5 * u];
	const tick = (/** @type {number} */ y) => `M${L[0] - 6},${y - 3} L${L[0] + 6},${y + 3}`;
</script>

<Figure
	alt="Side view of the mirror plane x + 2y + 2z = 0 as a horizontal line through the origin O, with the normal vector n = (1, 2, 2) drawn upward from O. The lamp at (3, 3, 3) is above the mirror, slightly to the right of n. A dashed line drops from the lamp perpendicular to the mirror and continues the same distance below it, to the unknown image."
	caption="Edge-on view of the mirror: the image is straight through the mirror, as far below as the lamp is above."
	width={420}
>
	<svg viewBox="20 20 390 290">
		<defs>
			<marker id="mirror-side-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2a9d8f" stroke="none" />
			</marker>
		</defs>

		<!-- the mirror, edge-on, with a hatched back -->
		<line x1="40" y1={O[1]} x2="380" y2={O[1]} class="ink" stroke-width="3" />
		<text x="380" y={O[1] - 10} text-anchor="end" class="small muted">mirror <tspan font-style="italic">x</tspan> + 2<tspan font-style="italic">y</tspan> + 2<tspan font-style="italic">z</tspan> = 0</text>

		<!-- normal at the origin -->
		<line x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] - 3 * u} class="green" stroke-width="2.5" marker-end="url(#mirror-side-arrow)" />
		<text x={O[0] - 10} y={O[1] - 3 * u + 10} text-anchor="end" class="green"><tspan class="var" style="font-weight: 700">n</tspan> = (1, 2, 2)</text>
		<circle cx={O[0]} cy={O[1]} r="3.5" stroke="none" />
		<text x={O[0] - 8} y={O[1] + 20} text-anchor="end" class="var">O</text>

		<!-- perpendicular through the lamp and the image -->
		<line x1={L[0]} y1={L[1]} x2={I[0]} y2={I[1]} class="muted dash" />
		<polyline points="{F[0]},{F[1] - 12} {F[0] + 12},{F[1] - 12} {F[0] + 12},{F[1]}" fill="none" class="ink" stroke-width="1.2" />
		<path d={tick((L[1] + F[1]) / 2)} class="ink" stroke-width="1.5" />
		<path d={tick((F[1] + I[1]) / 2)} class="ink" stroke-width="1.5" />

		<circle cx={L[0]} cy={L[1]} r="7" class="gold" fill="#f6dc8a" />
		<text x={L[0] + 14} y={L[1] + 5}>lamp (3, 3, 3)</text>
		<circle cx={I[0]} cy={I[1]} r="7" class="gold dash" fill="none" />
		<text x={I[0] + 14} y={I[1] + 5}>image ?</text>
	</svg>
</Figure>
