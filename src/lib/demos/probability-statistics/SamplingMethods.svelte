<!--
	@component
	Static diagram: the same population of 36 drawn three times, sampled by simple random,
	stratified and cluster sampling. Red dots are the sample. Used by the sampling lesson.
-->
<script>
	import { Figure } from '#components';

	const N = 6; // 6 × 6 population
	const g = 22; // dot spacing
	const top = 30;
	const panels = [20, 200, 380];
	const cells = Array.from({ length: N * N }, (_, i) => [i % N, Math.floor(i / N)]);
	const at = (/** @type {number} */ p, /** @type {number} */ c, /** @type {number} */ r) => [panels[p] + 11 + c * g, top + 11 + r * g];

	// chosen units, as "col,row"
	const srs = new Set(['1,0', '4,1', '0,2', '3,3', '5,3', '2,5']);
	const strat = new Set(['1,0', '4,1', '0,2', '5,3', '2,4', '4,5']);
	const clusters = [[1, 0], [0, 2]]; // block col, block row (each block is 2 × 2)
	const inCluster = (/** @type {number} */ c, /** @type {number} */ r) =>
		clusters.some(([bc, br]) => Math.floor(c / 2) === bc && Math.floor(r / 2) === br);
	const chosen = [
		(/** @type {number} */ c, /** @type {number} */ r) => srs.has(`${c},${r}`),
		(/** @type {number} */ c, /** @type {number} */ r) => strat.has(`${c},${r}`),
		inCluster
	];
	const strata = ['fill-blue', 'fill-gold', 'fill-purple'];
	const titles = ['simple random', 'stratified', 'cluster'];
</script>

<Figure
	alt="Three copies of a 6 by 6 grid of dots, each with 6 red dots chosen. Simple random: 6 dots scattered anywhere. Stratified: the grid is split into three coloured bands of two rows, and 2 dots are chosen in each band. Cluster: the grid is split into nine 2 by 2 blocks, and every dot in two whole blocks is chosen."
	caption="Simple random picks anyone, stratified picks some from every band, cluster takes whole groups."
>
	<svg viewBox="10 0 520 210">
		{#each panels as px, p}
			{#if p === 1}
				{#each strata as cls, s}
					<rect x={px} y={top + s * 2 * g} width={N * g} height={2 * g} class={cls} stroke="none" />
				{/each}
			{/if}
			{#if p === 2}
				{#each [0, 1, 2] as bc}
					{#each [0, 1, 2] as br}
						<rect x={px + bc * 2 * g + 2} y={top + br * 2 * g + 2} width={2 * g - 4} height={2 * g - 4} rx="7" fill="none" class="muted" stroke-width="1.2" />
					{/each}
				{/each}
			{/if}
			{#each cells as [c, r]}
				{@const [x, y] = at(p, c, r)}
				{#if chosen[p](c, r)}
					<circle cx={x} cy={y} r="6" fill="#e05d5d" stroke="none" />
				{:else}
					<circle cx={x} cy={y} r="5" fill="white" class="muted" stroke-width="1.5" />
				{/if}
			{/each}
			<text x={px + (N * g) / 2} y={top + N * g + 26} text-anchor="middle">{titles[p]}</text>
		{/each}
	</svg>
</Figure>
