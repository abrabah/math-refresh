<!--
	@component
	Static diagram: 16 sample points in the unit square. Left: plain uniform sampling, with clumps
	and gaps. Right: stratified sampling, one uniform point in each cell of a 4 × 4 grid.
-->
<script>
	import { Figure } from '#components';

	// a small fixed LCG, so the picture is the same every time
	let seed = 7;
	const rand = () => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return seed / 2147483648;
	};
	const N = 16;
	const plain = Array.from({ length: N }, () => [rand(), rand()]);
	const strat = Array.from({ length: N }, (_, t) => [((t % 4) + rand()) / 4, (Math.floor(t / 4) + rand()) / 4]);
	const S = 200;
	const panels = [
		{ ox: 30, pts: plain, title: 'plain', grid: false },
		{ ox: 300, pts: strat, title: 'stratified', grid: true }
	];
	const cells = [1, 2, 3];
</script>

<Figure
	alt="Two unit squares with 16 sample points each. Left, plain Monte Carlo: the points are uniformly random, so some areas have clumps of points and others are empty. Right, stratified sampling: the square is divided into a 4 by 4 grid and there is exactly one random point in each cell."
	caption="Sixteen points either way. Stratifying puts one in every cell, so no region gets lucky or unlucky."
	width={540}
>
	<svg viewBox="10 10 510 255">
		{#each panels as p}
			<rect x={p.ox} y="40" width={S} height={S} class="fill-blue" stroke="#8a94a6" stroke-width="1.5" />
			{#if p.grid}
				{#each cells as c}
					<line x1={p.ox + (c * S) / 4} y1="40" x2={p.ox + (c * S) / 4} y2={40 + S} class="muted dash" stroke-width="1" />
					<line x1={p.ox} y1={40 + (c * S) / 4} x2={p.ox + S} y2={40 + (c * S) / 4} class="muted dash" stroke-width="1" />
				{/each}
			{/if}
			{#each p.pts as [u, v]}
				<circle cx={p.ox + u * S} cy={40 + S - v * S} r="4.5" fill="#e05d5d" stroke="none" />
			{/each}
			<text x={p.ox + S / 2} y="28" text-anchor="middle">{p.title}</text>
		{/each}
	</svg>
</Figure>
