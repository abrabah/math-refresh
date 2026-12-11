<!--
	@component
	Static diagram for the pilots' 1 in 60 rule: the intended track, a track a small angle θ off it,
	and the gap between them after 60 miles. The angle is exaggerated so it can be seen.
-->
<script>
	import { Figure } from '#components';

	// start A, track length L (60 miles), drawn angle 10° (exaggerated)
	const A = [50, 140];
	const L = 420;
	const ang = (10 * Math.PI) / 180;
	const B = [A[0] + L, A[1]]; // on course after 60 miles
	const C = [A[0] + L, A[1] - L * Math.tan(ang)]; // where you actually are
	const r = 95; // angle arc radius
	const arc = `M ${A[0] + r} ${A[1]} A ${r} ${r} 0 0 0 ${A[0] + r * Math.cos(ang)} ${A[1] - r * Math.sin(ang)}`;
</script>

<Figure
	alt="A horizontal line from the start labelled intended track, 60 miles. A second line leaves the start at a small angle theta equal to 1 degree above it. After 60 miles the vertical gap between the two lines, at right angles to the track, is labelled about 1 mile."
	caption="The angle is exaggerated. The gap is 60 tan θ ≈ 60 θ, and 1° ≈ 1/57 rad, so about 1 mile."
	width={540}
>
	<svg viewBox="0 20 540 175">
		<defs>
			<marker id="one-sixty-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- intended and actual tracks -->
		<line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} class="blue" />
		<line x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} class="red" />
		<text x={A[0] + 190} y={A[1] - 45} class="red" text-anchor="middle" transform="rotate(-10 {A[0] + 190} {A[1] - 45})">actual track</text>

		<!-- the angle -->
		<path d={arc} fill="none" class="red" stroke-width="1.5" />
		<text x={A[0] + r + 8} y={A[1] - 3} class="red small">θ = 1°</text>

		<!-- the gap, at right angles to the track -->
		<line x1={B[0]} y1={B[1]} x2={C[0]} y2={C[1]} class="ink dash" />
		<polyline points="{B[0] - 10},{B[1]} {B[0] - 10},{B[1] - 10} {B[0]},{B[1] - 10}" fill="none" class="ink" stroke-width="1.2" />
		<text x={B[0] + 10} y={(B[1] + C[1]) / 2 + 5}>≈ 1 mile</text>

		<!-- start and the 60 miles -->
		<circle cx={A[0]} cy={A[1]} r="4" />
		<text x={A[0]} y={A[1] - 12} text-anchor="middle" class="small">start</text>
		<text x={A[0] + L / 2 + 40} y={A[1] - 8} class="blue small" text-anchor="middle">intended track</text>
		<line x1={A[0]} y1={A[1] + 22} x2={B[0]} y2={B[1] + 22} class="muted" stroke-width="1.2" marker-start="url(#one-sixty-arrow)" marker-end="url(#one-sixty-arrow)" />
		<text x={A[0] + L / 2} y={A[1] + 42} text-anchor="middle" class="muted">60 miles</text>
	</svg>
</Figure>
