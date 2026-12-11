<!--
	@component
	Static diagram: a random variable as a function. The 8 outcomes of three coin tosses, each with
	an arrow to its number of heads on a number line. Used by the random-variables lesson.
-->
<script>
	import { Figure } from '#components';

	const outcomes = ['TTT', 'HTT', 'THT', 'TTH', 'HHT', 'HTH', 'THH', 'HHH'];
	const heads = (/** @type {string} */ o) => [...o].filter((c) => c === 'H').length;
	const bx = (/** @type {number} */ i) => 22 + i * 66 + (i > 0 ? 8 : 0) + (i > 3 ? 8 : 0) + (i > 6 ? 8 : 0); // gaps between groups
	const bw = 54;
	const vx = (/** @type {number} */ v) => 90 + v * 135;
	const lineY = 170;
</script>

<Figure
	alt="Eight boxes along the top hold the outcomes of three coin tosses: TTT, HTT, THT, TTH, HHT, HTH, THH, HHH. An arrow runs from each box down to a number line marked 0, 1, 2, 3: TTT to 0, the three outcomes with one head to 1, the three with two heads to 2, and HHH to 3. The arrow from HTH to 2 is highlighted."
	caption="X sends every outcome to a number: its count of heads. Several outcomes can share a value."
	width={580}
>
	<svg viewBox="0 0 590 215">
		<defs>
			<marker id="rv-map-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="rv-map-arrow-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>
		<text x="22" y="16" class="small muted">outcomes</text>
		{#each outcomes as o, i}
			{@const hot = o === 'HTH'}
			<line x1={bx(i) + bw / 2} y1="54" x2={vx(heads(o))} y2={lineY - 10} class={hot ? 'red' : 'muted'} stroke-width={hot ? 2 : 1.2} marker-end="url(#rv-map-arrow{hot ? '-red' : ''})" />
			<rect x={bx(i)} y="26" width={bw} height="28" rx="4" class={hot ? 'fill-red red' : 'fill-blue blue'} stroke-width="1.5" />
			<text x={bx(i) + bw / 2} y="45" text-anchor="middle" class={hot ? 'red' : ''}>{o}</text>
		{/each}
		<line x1="50" y1={lineY} x2="540" y2={lineY} class="ink" stroke-width="1.5" />
		{#each [0, 1, 2, 3] as v}
			<circle cx={vx(v)} cy={lineY} r="5" class={v === 2 ? 'red' : 'ink'} fill={v === 2 ? '#e05d5d' : '#2b3445'} />
			<text x={vx(v)} y={lineY + 26} text-anchor="middle">{v}</text>
		{/each}
		<text x="548" y={lineY + 5} class="var">X</text>
	</svg>
</Figure>
