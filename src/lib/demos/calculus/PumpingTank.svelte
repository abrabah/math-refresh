<!--
	@component
	Static diagram: a full tank being pumped out over the top, with one thin horizontal layer of
	water (red), the distance it rises, and its radius. Drawn to scale. Used by the physics and
	engineering applications lesson and the mixed problems.

	<PumpingTank shape="cylinder" radius={2} height={5} />   y up from the bottom, layer rises 5 − y
	<PumpingTank shape="cone" radius={2} height={4} />       vertex down, layer radius y/2
	<PumpingTank shape="hemisphere" radius={2} />            y down from the rim, layer radius √(4 − y²)
-->
<script>
	import { Figure } from '#components';

	let { shape = 'cylinder', radius = 2, height = 5 } = $props();
	const uid = $props.id();

	const H = $derived(shape === 'hemisphere' ? radius : height); // metres
	const s = $derived(shape === 'cylinder' ? 40 : 45); // px per metre
	const k = 0.24; // ellipse flattening
	const cx = $derived(radius * s + 95);
	const yT = 62; // rim
	const yB = $derived(yT + H * s); // bottom
	/** radius in metres at height h above the bottom */
	const rAt = (/** @type {number} */ h) =>
		shape === 'cylinder' ? radius : shape === 'cone' ? (radius * h) / H : Math.sqrt(Math.max(0, radius ** 2 - (radius - h) ** 2));
	const yOf = (/** @type {number} */ h) => yB - h * s;

	// the highlighted layer
	const hL = $derived(shape === 'cylinder' ? 0.4 * H : shape === 'cone' ? 0.55 * H : 0.5 * H);
	const t = 11; // drawn thickness (px)
	const y1 = $derived(yOf(hL)); // bottom face of the layer
	const y2 = $derived(y1 - t); // top face
	const r1 = $derived(rAt(hL) * s);
	const r2 = $derived(rAt(hL + t / s) * s);

	/** lower (front) half of the ellipse at height y, radius r, from left to right */
	const front = (/** @type {number} */ r, /** @type {number} */ y, dir = 1) =>
		dir > 0 ? `M${cx - r},${y} A${r},${r * k} 0 0 0 ${cx + r},${y}` : `A${r},${r * k} 0 0 1 ${cx - r},${y}`;

	// the body of water: silhouette from the rim down and back up
	const body = $derived.by(() => {
		const n = 40;
		const hs = Array.from({ length: n + 1 }, (_, i) => H - (H * i) / n);
		const left = hs.map((h) => `L${cx - rAt(h) * s},${yOf(h)}`).join(' ');
		const right = [...hs].reverse().map((h) => `L${cx + rAt(h) * s},${yOf(h)}`).join(' ');
		const R = radius * s;
		const bottom = shape === 'cylinder' ? `A${R},${R * k} 0 0 0 ${cx + R},${yB}` : '';
		return `M${cx - R},${yT} ${left} ${bottom} ${right} A${R},${R * k} 0 0 1 ${cx - R},${yT} Z`;
	});

	const R = $derived(radius * s);
	const xDim = $derived(cx + R + 30); // right-hand dimension line
	const total = $derived(cx + R + 120);

	const what = $derived(
		shape === 'cylinder'
			? `A vertical cylinder of radius ${radius} m and height ${height} m, full of water. A thin horizontal layer of thickness Δy sits at height y above the bottom; it has to rise ${height} − y to reach the top.`
			: shape === 'cone'
				? `A cone with its vertex at the bottom, ${height} m tall with top radius ${radius} m, full of water. A thin horizontal layer at height y above the vertex has radius y/2 and has to rise ${height} − y to reach the top.`
				: `A hemispherical bowl of radius ${radius} m, full of water. A thin horizontal layer at depth y below the rim has radius √(${radius ** 2} − y²) and has to rise y to reach the rim.`
	);
</script>

<Figure
	alt="{what} An arrow above the tank shows the water leaving over the top."
	caption={shape === 'hemisphere'
		? 'Measure y down from the rim: a layer at depth y is a thin disc that climbs y to get out.'
		: shape === 'cylinder'
			? `Every layer weighs the same, but each one climbs a different distance, ${height} − y, to the top.`
			: 'Layers near the top are wider and heavier, but have less far to climb.'}
	width={Math.min(420, total * 1.15)}
>
	<svg viewBox="0 0 {total} {yB + R * k + 12}">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-out" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- water and tank wall -->
		<path d={body} class="fill-blue ink" />
		{#if shape === 'cylinder'}
			<path d="M{cx - R},{yB} A{R},{R * k} 0 0 1 {cx + R},{yB}" fill="none" class="muted dash" />
		{/if}
		<ellipse {cx} cy={yT} rx={R} ry={R * k} fill="#dfe9f8" class="ink" />

		<!-- the layer -->
		<path
			d="{front(r1, y1)} L{cx + r2},{y2} {front(r2, y2, -1)} Z"
			fill="#f6d5d5"
			class="red"
			stroke-width="1.6"
		/>
		<ellipse {cx} cy={y2} rx={r2} ry={r2 * k} fill="#f1c4c4" class="red" stroke-width="1.6" />

		<!-- radius labels -->
		<line x1={cx} y1={yT} x2={cx + R} y2={yT} class="ink" stroke-width="1.3" />
		<circle {cx} cy={yT} r="2.5" class="ink" stroke="none" />
		<text x={cx + R / 2} y={yT - R * k - 7} text-anchor="middle" class="small">{radius} m</text>
		{#if shape !== 'cylinder'}
			{#if shape === 'cone'}
				<line x1={cx} y1={y2} x2={cx + r2} y2={y2} class="red" stroke-width="1.3" />
				<text x={cx + r1 / 2} y={y1 + r1 * k + 20} text-anchor="middle" class="red"><tspan class="var">y</tspan>/2</text>
			{:else}
				<line x1={cx} y1={y2} x2={cx - r2} y2={y2} class="red" stroke-width="1.3" />
				<text x={cx - r2 - 8} y={y2 + 5} text-anchor="end" class="red">√({radius ** 2} − <tspan class="var">y</tspan>²)</text>
			{/if}
		{:else}
			<text x={cx - r1 - 8} y={y1 - 1} text-anchor="end" class="small red">Δ<tspan class="var">y</tspan></text>
		{/if}

		<!-- distances -->
		{#if shape === 'hemisphere'}
			<line x1={xDim} y1={yT} x2={xDim} y2={y2} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
			<text x={xDim + 8} y={(yT + y2) / 2 + 5} class="var red">y</text>
			<line x1={cx + r2 + 4} y1={y2} x2={xDim + 6} y2={y2} class="muted" stroke-width="1" />
			<line x1={cx + R + 4} y1={yT} x2={xDim + 6} y2={yT} class="muted" stroke-width="1" />
		{:else}
			<line x1={cx + r2 + 4} y1={y2} x2={xDim + 6} y2={y2} class="muted" stroke-width="1" />
			<line x1={cx + R + 4} y1={yT} x2={xDim + 6} y2={yT} class="muted" stroke-width="1" />
			<line x1={(shape === 'cylinder' ? cx + R : cx) + 4} y1={yB} x2={xDim + 6} y2={yB} class="muted" stroke-width="1" />
			<line x1={xDim} y1={yB} x2={xDim} y2={y2 + 1} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
			<text x={xDim + 8} y={(yB + y2) / 2 + 5} class="var red">y</text>
			<line x1={xDim} y1={y2 - 1} x2={xDim} y2={yT} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
			<text x={xDim + 8} y={(y2 + yT) / 2 + 5}>{height} − <tspan class="var">y</tspan></text>
			<!-- overall height -->
			<line x1={cx - R - 34} y1={yB} x2={cx - R - 34} y2={yT} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
			<text x={cx - R - 42} y={(yB + yT) / 2 + 5} text-anchor="end" class="small muted">{height} m</text>
		{/if}

		<!-- out over the top -->
		<path d="M{cx},{yT - 6} L{cx},{yT - 52}" class="blue" stroke-width="2" marker-end="url(#{uid}-out)" />
		<text x={cx - 8} y={yT - 36} text-anchor="end" class="small blue">out</text>
	</svg>
</Figure>
