<!--
	@component
	Static diagram: the salary example as a see-saw. Nine $40k salaries stacked on the left,
	the founder's $1,000k on the far right, balancing on a pivot at the mean, $136k.
	Used by the describing-data lesson.
-->
<script>
	import { Figure } from '#components';

	const sx = (/** @type {number} */ v) => 40 + v * 0.48; // $k → px
	const y = 112; // top of the beam
	const blk = 9; // block height
	const xs = sx(40);
	const xf = sx(1000);
	const xm = sx(136);
</script>

<Figure
	alt="A beam with a stack of nine blocks at 40 thousand dollars and a single block at 1,000 thousand dollars, balanced on a pivot at the mean, 136 thousand. The stack is 96 from the pivot, the single block 864."
	caption="Nine salaries $96k left of the pivot balance one salary $864k right of it: 9 × 96 = 864."
>
	<svg viewBox="0 0 560 200">
		<defs>
			<marker id="mean-balance-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- weights -->
		{#each Array(9) as _, i}
			<rect x={xs - 10} y={y - blk * (i + 1)} width="20" height={blk} class="fill-blue blue" stroke-width="1.5" />
		{/each}
		<rect x={xf - 10} y={y - blk} width="20" height={blk} class="fill-red red" stroke-width="1.5" />
		<text x={xs} y={y - 9 * blk - 10} text-anchor="middle" class="blue">9 × $40k</text>
		<text x={xf} y={y - blk - 10} text-anchor="end" class="red">founder $1,000k</text>

		<!-- beam and pivot -->
		<rect x="28" y={y} width="504" height="7" fill="#e9edf3" class="muted" stroke-width="1.5" />
		<polygon points="{xm},{y + 7} {xm - 13},{y + 31} {xm + 13},{y + 31}" class="fill-green green" />
		<text x={xm + 18} y={y + 28} class="green">mean $136k</text>

		<!-- lever arms -->
		<line x1={xm} y1="170" x2={xs} y2="170" class="muted" stroke-width="1.2" marker-end="url(#mean-balance-arrow)" />
		<line x1={xm} y1="170" x2={xf} y2="170" class="muted" stroke-width="1.2" marker-end="url(#mean-balance-arrow)" />
		<line x1={xm} y1="148" x2={xm} y2="178" class="muted" stroke-width="1" />
		<text x={(xs + xm) / 2} y="190" text-anchor="middle" class="small">$96k</text>
		<text x={(xm + xf) / 2} y="190" text-anchor="middle" class="small">$864k</text>
	</svg>
</Figure>
