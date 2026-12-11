<!--
	@component
	Static diagram: an inverted cone (point down) partly filled, drawn to scale, with the tank's
	height and top radius, the liquid's depth h and surface radius r, and the inflow.
	Used by the related rates lesson.

	<ConicalTank height={6} radius={3} depth={4} rate="2 m³/min" />
-->
<script>
	import { Figure } from '#components';

	let { height = 6, radius = 3, depth = 4, rate = '2 m³/min', unit = 'm', what = 'water' } = $props();
	const uid = $props.id();

	const H = 220; // drawn height of the tank
	const R = $derived((radius / height) * H); // drawn top radius
	const h = $derived((depth / height) * H); // drawn depth
	const r = $derived((R * h) / H); // drawn surface radius
	const k = 0.2; // ellipse flattening
	const cx = $derived(R + 95);
	const yA = 290; // apex
	const yT = yA - H; // top rim
	const yW = $derived(yA - h); // liquid surface
	const width = $derived(2 * R + 190);
</script>

<Figure
	alt="An inverted cone, point down, {height} {unit} tall with top radius {radius} {unit}. It holds {what} to a depth h, with surface radius r. A dashed axis runs from the point to the centre of the top, so the {what} and the full cone form similar right triangles. {what === 'water' ? 'Water' : 'Grain'} pours in at the top at {rate}."
	caption="The {what} is a smaller cone of the same shape, so r and h keep the same ratio as {radius} and {height}."
	width={Math.min(460, width * 1.25)}
>
	<svg viewBox="0 18 {width} 300">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="{uid}-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- the liquid: a smaller cone with its surface ellipse -->
		<path d="M{cx - r},{yW} L{cx},{yA} L{cx + r},{yW} A{r},{r * k} 0 0 1 {cx - r},{yW} Z" class="fill-blue" stroke="none" />
		<ellipse cx={cx} cy={yW} rx={r} ry={r * k} class="fill-blue blue" stroke-width="1.5" />

		<!-- the tank -->
		<path d="M{cx - R},{yT} L{cx},{yA} L{cx + R},{yT}" fill="none" class="ink" />
		<ellipse cx={cx} cy={yT} rx={R} ry={R * k} fill="none" class="ink" />
		<line x1={cx} y1={yA} x2={cx} y2={yT} class="muted dash" />

		<!-- top radius -->
		<line x1={cx} y1={yT} x2={cx + R} y2={yT} class="muted" stroke-width="1.5" />
		<text x={cx + R * 0.62} y={yT - R * k - 7} text-anchor="middle" class="muted">{radius} {unit}</text>

		<!-- surface radius r -->
		<line x1={cx} y1={yW} x2={cx + r} y2={yW} class="red" stroke-width="2" />
		<text x={cx + r / 2} y={yW - 4} text-anchor="middle" class="var red" style="paint-order: stroke; stroke: #e4edfa; stroke-width: 5px">r</text>

		<!-- tank height, on the left -->
		<line x1={cx - R - 30} y1={yT} x2={cx - R - 30} y2={yA} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<line x1={cx - R - 38} y1={yA} x2={cx - 6} y2={yA} class="muted dash" stroke-width="1" />
		<text x={cx - R - 38} y={(yT + yA) / 2 + 5} text-anchor="end" class="muted">{height} {unit}</text>

		<!-- depth h, on the right -->
		<line x1={cx + R + 30} y1={yW} x2={cx + R + 30} y2={yA} class="red" stroke-width="1.5" marker-start="url(#{uid}-arr-red)" marker-end="url(#{uid}-arr-red)" />
		<line x1={cx + r + 6} y1={yW} x2={cx + R + 38} y2={yW} class="muted dash" stroke-width="1" />
		<line x1={cx + 6} y1={yA} x2={cx + R + 38} y2={yA} class="muted dash" stroke-width="1" />
		<text x={cx + R + 40} y={(yW + yA) / 2 + 6} class="var red">h</text>

		<!-- inflow -->
		<line x1={cx} y1={yT - 52} x2={cx} y2={yT - R * k - 14} class="blue" stroke-width="2" marker-end="url(#{uid}-arr-blue)" />
		<text x={cx - 10} y={yT - 36} text-anchor="end" class="blue">{rate}</text>
	</svg>
</Figure>
