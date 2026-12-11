<!--
	@component
	Static diagram: the s-plane with a single pole at s = a and the region of convergence
	Re s > a shaded to its right. Used by the Laplace transform lesson.

	<SPlaneRoc />                 pole drawn a little right of the origin, labelled a
	<SPlaneRoc pos={-1.5} label="−2" />   pole drawn left of the origin
-->
<script>
	import { Figure } from '#components';

	let { pos = 1.2, label = 'a' } = $props();

	const W = 440;
	const H = 250;
	const ox = 190; // origin
	const oy = 130;
	const u = 50; // px per unit
	const px = $derived(ox + pos * u);
	const top = 20;
	const bottom = 235;
	const right = 420;
</script>

<Figure
	alt="The complex s-plane with axes Re s and Im s. A pole, marked with a cross, sits on the real axis at s = {label}. Everything to the right of the dashed vertical line through the pole is shaded: the region of convergence, Re s > {label}."
	caption="The integral converges to the right of the pole: the shaded half-plane is the region of convergence."
	width={480}
>
	<svg viewBox="0 0 {W} {H}">
		<defs>
			<marker id="sroc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- region of convergence -->
		<rect x={px} y={top} width={right - px} height={bottom - top} class="fill-green" stroke="none" />
		<line x1={px} y1={top} x2={px} y2={bottom} class="green dash" />
		<text x={(px + right) / 2} y={top + 28} text-anchor="middle" class="green">ROC</text>
		<text x={(px + right) / 2} y={top + 50} text-anchor="middle" class="green">Re <tspan class="var">s</tspan> &gt; <tspan class="var">{label}</tspan></text>

		<!-- axes -->
		<line x1="20" y1={oy} x2={right + 8} y2={oy} class="ink" stroke-width="1.5" marker-end="url(#sroc-arrow)" />
		<line x1={ox} y1={bottom + 5} x2={ox} y2={top - 8} class="ink" stroke-width="1.5" marker-end="url(#sroc-arrow)" />
		<text x={right + 4} y={oy + 22} text-anchor="end" class="small">Re <tspan class="var">s</tspan></text>
		<text x={ox - 8} y={top} text-anchor="end" class="small">Im <tspan class="var">s</tspan></text>
		<text x={ox - 8} y={oy + 18} text-anchor="end" class="small muted">0</text>

		<!-- the pole -->
		<g class="red" stroke-width="3">
			<line x1={px - 8} y1={oy - 8} x2={px + 8} y2={oy + 8} />
			<line x1={px - 8} y1={oy + 8} x2={px + 8} y2={oy - 8} />
		</g>
		<text x={px + 8} y={oy + 26} class="var red">{label}</text>
		<text x={px - 12} y={oy - 14} text-anchor="end" class="small red">pole</text>
	</svg>
</Figure>
