<!--
	@component
	Static diagram: an underdamped pole pair in the s-plane. The pole sits at distance ωn from the
	origin, at angle θ from the negative real axis, with ζ = cos θ, real part −ζωn and imaginary
	part ωn√(1 − ζ²). Drawn for ζ = 0.5 (θ = 60°). Used by the transfer functions lesson.
-->
<script>
	import { Figure } from '#components';

	const ox = 330; // origin
	const oy = 140;
	const r = 120; // ωn in px
	const theta = Math.PI / 3; // ζ = 0.5
	const px = ox - r * Math.cos(theta);
	const py = oy - r * Math.sin(theta);
	const qy = oy + r * Math.sin(theta);
	const ar = 34; // angle arc radius
	const arc = `M ${ox - ar} ${oy} A ${ar} ${ar} 0 0 1 ${ox - ar * Math.cos(theta)} ${oy - ar * Math.sin(theta)}`;
	const mid = theta / 2;
</script>

{#snippet wn(/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ anchor, /** @type {string} */ cls)}
	<text {x} {y} text-anchor={anchor} class={cls}><tspan class="var">ω</tspan><tspan dy="4" font-size="12">n</tspan></text>
{/snippet}

<Figure
	alt="The s-plane with a complex conjugate pair of poles, marked with crosses, in the left half-plane. A blue line of length omega n joins the origin to the upper pole. The angle theta between this line and the negative real axis is marked, with zeta = cos theta. Dashed lines drop from the upper pole to the real axis, at minus zeta omega n, and across to the imaginary axis, at omega n times the square root of 1 minus zeta squared."
	caption="Distance from the origin is ωn; the angle from the negative real axis sets ζ = cos θ."
	width={420}
>
	<svg viewBox="140 0 320 290">
		<defs>
			<marker id="damping-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1="150" y1={oy} x2="440" y2={oy} class="ink" stroke-width="1.5" marker-end="url(#damping-arrow)" />
		<line x1={ox} y1="275" x2={ox} y2="10" class="ink" stroke-width="1.5" marker-end="url(#damping-arrow)" />
		<text x="438" y={oy + 22} text-anchor="end" class="small">Re <tspan class="var">s</tspan></text>
		<text x={ox + 10} y="20" class="small">Im <tspan class="var">s</tspan></text>

		<!-- construction lines from the upper pole -->
		<line x1={px} y1={py} x2={px} y2={oy} class="muted dash" />
		<line x1={px} y1={py} x2={ox} y2={py} class="muted dash" />
		<text x={px} y={oy + 24} text-anchor="middle">−ζ<tspan class="var">ω</tspan><tspan dy="4" font-size="12">n</tspan></text>
		<text x={ox + 10} y={py + 5}><tspan class="var">ω</tspan><tspan dy="4" font-size="12">n</tspan><tspan dy="-4">√(1 − ζ²)</tspan></text>

		<!-- the radius and the angle -->
		<line x1={ox} y1={oy} x2={px} y2={py} class="blue" stroke-width="2.5" />
		{@render wn(296, 76, 'start', 'blue')}
		<path d={arc} fill="none" class="purple" stroke-width="1.8" />
		<text x={ox - (ar + 14) * Math.cos(mid)} y={oy - (ar + 14) * Math.sin(mid) + 6} text-anchor="middle" class="var purple">θ</text>

		<!-- the conjugate pair -->
		{#each [py, qy] as y}
			<g class="red" stroke-width="3">
				<line x1={px - 8} y1={y - 8} x2={px + 8} y2={y + 8} />
				<line x1={px - 8} y1={y + 8} x2={px + 8} y2={y - 8} />
			</g>
		{/each}

		<text x="160" y="40" class="purple">ζ = cos <tspan class="var">θ</tspan></text>
	</svg>
</Figure>
