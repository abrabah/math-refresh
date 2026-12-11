<!--
	@component
	Static diagram: the courier's 11 delivery times as dots, and their box plot underneath on the
	same scale, with the 1.5 × IQR fences and the outlier. Used by the spread-and-shape lesson.
-->
<script>
	import { Figure } from '#components';

	const data = [12, 15, 17, 18, 20, 21, 22, 24, 25, 27, 48];
	const sx = (/** @type {number} */ v) => 50 + v * 9;
	const [q1, med, q3] = [17, 21, 25];
	const [lo, hi] = [5, 37]; // fences
	const top = 84;
	const bot = 116;
	const mid = (top + bot) / 2;
	const axis = 168;
</script>

<Figure
	alt="Eleven delivery times plotted as dots on a scale from 0 to 50 minutes, with a box plot below. The box runs from Q1 = 17 to Q3 = 25 with the median line at 21, so the IQR is 8. Whiskers reach 12 and 27. Dashed fences stand at 5 and 37, and the value 48 lies beyond the upper fence, drawn as a red open circle marked outlier."
	caption="The box holds the middle half of the times; 48 is past the upper fence, so it gets its own dot."
	width={560}
>
	<svg viewBox="20 0 540 200">
		<!-- fences -->
		{#each [[lo, 'lower fence 5'], [hi, 'upper fence 37']] as [v, t]}
			<line x1={sx(+v)} y1="30" x2={sx(+v)} y2={axis} class="orange dash" />
			<text x={sx(+v)} y="22" text-anchor="middle" class="small orange">{t}</text>
		{/each}

		<!-- the data -->
		{#each data as v}
			{#if v > hi}
				<circle cx={sx(v)} cy="46" r="4.5" fill="none" class="red" />
			{:else}
				<circle cx={sx(v)} cy="46" r="4.5" class="fill-blue blue" stroke-width="1.5" />
			{/if}
		{/each}

		<!-- the box plot -->
		<line x1={sx(12)} y1={mid} x2={sx(q1)} y2={mid} class="ink" />
		<line x1={sx(q3)} y1={mid} x2={sx(27)} y2={mid} class="ink" />
		<line x1={sx(12)} y1={mid - 9} x2={sx(12)} y2={mid + 9} class="ink" />
		<line x1={sx(27)} y1={mid - 9} x2={sx(27)} y2={mid + 9} class="ink" />
		<rect x={sx(q1)} y={top} width={sx(q3) - sx(q1)} height={bot - top} class="fill-blue ink" />
		<line x1={sx(med)} y1={top} x2={sx(med)} y2={bot} class="green" stroke-width="3" />
		<circle cx={sx(48)} cy={mid} r="5" fill="none" class="red" />
		<text x={sx(48)} y={mid - 12} text-anchor="middle" class="small red">outlier</text>
		<text x={sx(q1)} y={top - 7} text-anchor="middle" class="small">Q₁</text>
		<text x={sx(med)} y={top - 7} text-anchor="middle" class="small green">median</text>
		<text x={sx(q3)} y={top - 7} text-anchor="middle" class="small">Q₃</text>
		<!-- IQR -->
		<line x1={sx(q1)} y1={bot + 8} x2={sx(q1)} y2={bot + 14} class="muted" stroke-width="1.2" />
		<line x1={sx(q3)} y1={bot + 8} x2={sx(q3)} y2={bot + 14} class="muted" stroke-width="1.2" />
		<line x1={sx(q1)} y1={bot + 14} x2={sx(q3)} y2={bot + 14} class="muted" stroke-width="1.2" />
		<text x={sx(med)} y={bot + 31} text-anchor="middle" class="small">IQR = 8</text>

		<!-- axis -->
		<line x1={sx(0)} y1={axis} x2={sx(52)} y2={axis} class="ink" stroke-width="1.5" />
		{#each [0, 10, 20, 30, 40, 50] as v}
			<line x1={sx(v)} y1={axis} x2={sx(v)} y2={axis + 5} class="ink" stroke-width="1.5" />
			<text x={sx(v)} y={axis + 22} text-anchor="middle">{v}</text>
		{/each}
		<text x={sx(52) + 6} y={axis + 5}>min</text>
	</svg>
</Figure>
