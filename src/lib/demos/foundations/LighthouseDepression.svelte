<!--
	@component
	Static diagram: a lighthouse on a 45 m cliff, looking down at a boat at an angle of depression of 12°,
	measured below the horizontal. The distance d from the foot of the cliff is unknown. To scale.
	Used in the right-triangle trigonometry lesson (exercise "lighthouse").
-->
<script>
	import { Figure } from '#components';

	const k = 1.9; // px per metre
	const sea = 200;
	const xc = 70; // cliff edge
	const H = 45 * k;
	const top = sea - H;
	const d = (45 / Math.tan((12 * Math.PI) / 180)) * k; // ≈ 211.7 m
	const xb = xc + d;
	const a = (12 * Math.PI) / 180;
	const r = 120;
	const m = 10;
</script>

<Figure
	alt="A cliff 45 metres high with a lighthouse on top, at the left. A dashed horizontal line runs right from the top of the cliff. A line of sight runs down from the top of the cliff to a boat on the sea, making a 12 degree angle below the horizontal. The distance d along the sea from the foot of the cliff to the boat is marked in red."
	caption="The angle of depression is measured down from the horizontal at the top of the cliff."
	width={520}
>
	<svg viewBox="0 {top - 52} {xb + 50} {H + 90}">
		<!-- cliff and lighthouse -->
		<polygon points="0,{sea} 0,{top} {xc},{top} {xc},{sea}" fill="#e7e2d6" class="muted" stroke-width="1.2" />
		<polygon points="{xc - 22},{top} {xc - 18},{top - 34} {xc - 10},{top - 34} {xc - 6},{top}" fill="#fff" class="ink" stroke-width="1.5" />
		<rect x={xc - 20} y={top - 42} width="12" height="8" class="fill-gold gold" stroke-width="1.5" />

		<!-- sea -->
		<line x1="0" y1={sea} x2={xb + 45} y2={sea} class="blue" />

		<!-- horizontal and line of sight -->
		<line x1={xc} y1={top} x2={xb + 20} y2={top} class="muted dash" />
		<line x1={xc} y1={top} x2={xb} y2={sea} class="ink" />
		<path d="M{xc + r},{top} A{r},{r} 0 0 1 {xc + r * Math.cos(a)},{top + r * Math.sin(a)}" fill="none" class="gold" stroke-width="1.5" />
		<text x={xc + r + 8} y={top + 18} class="small gold">12°</text>

		<!-- boat -->
		<path d="M{xb - 12},{sea - 7} L{xb + 12},{sea - 7} L{xb + 7},{sea} L{xb - 7},{sea} Z" class="ink" />
		<line x1={xb} y1={sea - 7} x2={xb} y2={sea - 20} class="ink" stroke-width="1.5" />

		<!-- dimensions -->
		<polyline points="{xc + m},{sea} {xc + m},{sea - m} {xc},{sea - m}" fill="none" class="muted" stroke-width="1.2" />
		<text x={xc - 10} y={top + H / 2 + 5} text-anchor="end">45 m</text>
		<line x1={xc} y1={sea + 14} x2={xb} y2={sea + 14} class="red" stroke-width="1.2" marker-start="url(#lighthouse-arrow)" marker-end="url(#lighthouse-arrow)" />
		<text x={(xc + xb) / 2} y={sea + 32} text-anchor="middle" class="var red">d</text>

		<defs>
			<marker id="lighthouse-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>
	</svg>
</Figure>
