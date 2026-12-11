<!--
	@component
	Static diagram: the projection P onto the line y = 2x. A vector x = (3, 1) is sent to the foot
	of the perpendicular from its tip, P x = (1, 2). Used by the eigenvalues lesson.
-->
<script>
	import { Figure } from '#components';

	const u = 46; // px per unit
	const ox = 90; // screen position of the origin
	const oy = 240;
	const sx = (/** @type {number} */ x) => ox + x * u;
	const sy = (/** @type {number} */ y) => oy - y * u;
	const X = [3, 1];
	const P = [1, 2];
	// right-angle mark at P, sides along the line (towards O) and along the drop (towards X)
	const a = 0.28;
	const d1 = [-1 / Math.sqrt(5), -2 / Math.sqrt(5)];
	const d2 = [2 / Math.sqrt(5), -1 / Math.sqrt(5)];
	const mark = [
		[P[0] + a * d1[0], P[1] + a * d1[1]],
		[P[0] + a * (d1[0] + d2[0]), P[1] + a * (d1[1] + d2[1])],
		[P[0] + a * d2[0], P[1] + a * d2[1]]
	].map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ');
</script>

<Figure
	alt="Axes with the line y = 2x through the origin. A vector x from the origin to (3, 1), a dashed segment from its tip dropping perpendicularly onto the line, and the projection P x from the origin to the foot (1, 2) on the line."
	caption="P sends each vector to the foot of the perpendicular from its tip to the line."
	width={360}
>
	<svg viewBox="40 10 280 260">
		<defs>
			<marker id="proj-line-arrow-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="proj-line-arrow-green" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2a9d8f" stroke="none" />
			</marker>
			<marker id="proj-line-arrow-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1={sx(-0.8)} y1={sy(0)} x2={sx(4.6)} y2={sy(0)} class="muted" stroke-width="1.2" marker-end="url(#proj-line-arrow-axis)" />
		<line x1={sx(0)} y1={sy(-0.5)} x2={sx(0)} y2={sy(4.9)} class="muted" stroke-width="1.2" marker-end="url(#proj-line-arrow-axis)" />
		<text x={sx(4.6)} y={sy(0) + 20} text-anchor="end" class="var muted">x</text>
		<text x={sx(0) - 10} y={sy(4.9) + 8} text-anchor="end" class="var muted">y</text>

		<!-- the line y = 2x -->
		<line x1={sx(-0.25)} y1={sy(-0.5)} x2={sx(2.45)} y2={sy(4.9)} class="ink" stroke-width="1.5" />
		<text x={sx(2.45) + 8} y={sy(4.9) + 18}><tspan class="var">y</tspan> = 2<tspan class="var">x</tspan></text>

		<!-- vector, drop, projection -->
		<line x1={sx(X[0])} y1={sy(X[1])} x2={sx(P[0])} y2={sy(P[1])} class="muted dash" />
		<polyline points={mark} fill="none" class="ink" stroke-width="1.2" />
		<line x1={sx(0)} y1={sy(0)} x2={sx(X[0]) - 4} y2={sy(X[1]) + 1.3} class="blue" stroke-width="2.5" marker-end="url(#proj-line-arrow-blue)" />
		<line x1={sx(0)} y1={sy(0)} x2={sx(P[0]) - 1.8} y2={sy(P[1]) + 3.6} class="green" stroke-width="3" marker-end="url(#proj-line-arrow-green)" />

		<text x={sx(X[0]) + 8} y={sy(X[1]) + 5} class="var blue" style="font-weight: 700">x</text>
		<text x={sx(P[0]) - 12} y={sy(P[1]) + 2} text-anchor="end" class="green"><tspan class="var">P</tspan><tspan class="var" style="font-weight: 700">x</tspan></text>
	</svg>
</Figure>
