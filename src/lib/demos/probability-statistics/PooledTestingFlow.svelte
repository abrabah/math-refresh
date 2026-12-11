<!--
	@component
	Static diagram: pooled blood testing. Ten samples are mixed into one pool and tested once.
	Negative: all ten are cleared. Positive: each of the ten is tested on its own.
	Used by the mixed problems.
-->
<script>
	import { Figure } from '#components';

	const tube = (/** @type {number} */ x, /** @type {number} */ y, s = 1) =>
		`M${x},${y} V${y + 22 * s} a${5 * s},${5 * s} 0 0,0 ${10 * s},0 V${y} Z`;
	const ten = (/** @type {number} */ x0, /** @type {number} */ y0) =>
		Array.from({ length: 10 }, (_, i) => [x0 + (i % 5) * 16, y0 + Math.floor(i / 5) * 38]);
</script>

<Figure
	alt="Ten small sample tubes are poured into one larger pooled tube, which is tested once. If the pool is negative, all 10 people are cleared. If it is positive, each of the 10 samples is tested individually."
	caption="One test if the pool is clean; if not, the pool test plus one test per person."
	width={600}
>
	<svg viewBox="0 0 580 210">
		<defs>
			<marker id="pooled-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- ten samples -->
		{#each ten(14, 70) as [x, y]}
			<path d={tube(x, y)} class="fill-purple purple" stroke-width="1.5" />
		{/each}
		<text x={50} y={58} text-anchor="middle" class="small muted">10 people</text>

		<line x1={104} y1={105} x2={146} y2={105} class="ink" stroke-width="1.6" marker-end="url(#pooled-arrow)" />

		<!-- pool -->
		<path d={tube(156, 72, 2)} class="fill-purple purple" stroke-width="2" />
		<text x={166} y={58} text-anchor="middle" class="small muted">pool</text>
		<text x={166} y={152} text-anchor="middle">1 test</text>

		<!-- branches -->
		<line x1={190} y1={92} x2={262} y2={52} class="ink" stroke-width="1.6" marker-end="url(#pooled-arrow)" />
		<line x1={190} y1={118} x2={262} y2={158} class="ink" stroke-width="1.6" marker-end="url(#pooled-arrow)" />
		<text x={272} y={45} class="green">negative</text>
		<text x={272} y={65} class="small muted">all 10 cleared</text>
		<text x={272} y={163} class="red">positive</text>

		<line x1={346} y1={158} x2={396} y2={158} class="ink" stroke-width="1.6" marker-end="url(#pooled-arrow)" />
		{#each ten(410, 126) as [x, y]}
			<path d={tube(x, y)} class="fill-purple purple" stroke-width="1.5" />
		{/each}
		<text x={446} y={114} text-anchor="middle" class="small muted">each tested alone</text>
	</svg>
</Figure>
