<!--
	@component
	Static diagram: a tower of height h sighted from two points on level ground, 20 m apart:
	30° from the farther point, 45° from the nearer one, which is d from the tower. To scale.
	Used in the right-triangle trigonometry lesson (exercise "two-elevations").
-->
<script>
	import { Figure } from '#components';

	const k = 7; // px per metre
	const hm = 10 * (Math.sqrt(3) + 1); // ≈ 27.32 m
	const g = 240;
	const xA = 30; // first sighting
	const xB = xA + 20 * k; // second sighting
	const xT = xB + hm * k; // tower
	const top = g - hm * k;
	const r = 44;
	const rad = (/** @type {number} */ deg) => (deg * Math.PI) / 180;
	const arc = (/** @type {number} */ x, /** @type {number} */ deg) =>
		`M${x + r},${g} A${r},${r} 0 0 0 ${x + r * Math.cos(rad(deg))},${g - r * Math.sin(rad(deg))}`;
	const m = 11;
	const dim = g + 16;
</script>

<Figure
	alt="A tower of height h, in red, on level ground at the right. Two sight lines run to its top: one from a first point on the ground making 30 degrees with the ground, and one from a second point, 20 metres closer, making 45 degrees. The distance from the second point to the foot of the tower is d."
	caption="Two sightings, 20 m apart: one triangle with 30° and a smaller one with 45°, sharing the height h."
	width={480}
>
	<svg viewBox="10 {top - 15} {xT + 50} {g - top + 60}">
		<defs>
			<marker id="tower-sight-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1="15" y1={g} x2={xT + 40} y2={g} class="muted" />
		<rect x={xT} y={top} width="18" height={g - top} fill="#e7e2d6" class="muted" stroke-width="1.2" />
		<line x1={xT} y1={g} x2={xT} y2={top} class="red" stroke-width="2.5" />
		<line x1={xA} y1={g} x2={xT} y2={top} class="ink" />
		<line x1={xB} y1={g} x2={xT} y2={top} class="ink" />
		<polyline points="{xT - m},{g} {xT - m},{g - m} {xT},{g - m}" fill="none" class="ink" stroke-width="1.2" />
		<path d={arc(xA, 30)} fill="none" class="gold" stroke-width="1.5" />
		<path d={arc(xB, 45)} fill="none" class="gold" stroke-width="1.5" />
		<circle cx={xA} cy={g} r="3.5" />
		<circle cx={xB} cy={g} r="3.5" />

		<text x={xA + r + 5} y={g - 7} class="small gold">30°</text>
		<text x={xB + r + 5} y={g - 12} class="small gold">45°</text>
		<text x={xT + 26} y={(g + top) / 2 + 6} class="var red">h</text>

		<line x1={xA} y1={dim} x2={xB} y2={dim} class="muted" stroke-width="1.2" marker-start="url(#tower-sight-arrow)" marker-end="url(#tower-sight-arrow)" />
		<text x={(xA + xB) / 2} y={dim + 20} text-anchor="middle">20 m</text>
		<line x1={xB} y1={dim} x2={xT} y2={dim} class="muted" stroke-width="1.2" marker-start="url(#tower-sight-arrow)" marker-end="url(#tower-sight-arrow)" />
		<text x={(xB + xT) / 2} y={dim + 20} text-anchor="middle" class="var">d</text>
	</svg>
</Figure>
