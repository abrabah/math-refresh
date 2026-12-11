<!--
	@component
	Static diagram: a grid with m = 5 points per axis in 1, 2 and 3 dimensions: 5, 25 and 125 points.
-->
<script>
	import { Figure } from '#components';

	const m = 5;
	const s = 26;
	const r = 3.6;
	const idx = Array.from({ length: m }, (_, i) => i);
	const base = 190;
	// 3-D: oblique projection; paint the back layers first
	const ox3 = 400;
	const P3 = (/** @type {number} */ i, /** @type {number} */ j, /** @type {number} */ k) => [ox3 + i * s + k * s * 0.55, base - j * s - k * s * 0.4];
	const pts3 = idx
		.flatMap((k) => idx.flatMap((j) => idx.map((i) => ({ i, j, k }))))
		.sort((a, b) => b.k - a.k);
	const corner = (/** @type {number} */ i, /** @type {number} */ j, /** @type {number} */ k) => P3(i * (m - 1), j * (m - 1), k * (m - 1)).join(',');
</script>

<Figure
	alt="Three grids with 5 points per axis. In one dimension, a row of 5 points. In two dimensions, a 5 by 5 square of 25 points. In three dimensions, a 5 by 5 by 5 cube of 125 points."
	caption="Five points per axis: 5 in one dimension, 25 in two, 125 in three, and 5ᵈ in d dimensions."
	width={600}
>
	<svg viewBox="0 12 640 238">
		<!-- 1-D -->
		{#each idx as i}
			<circle cx={40 + i * s} cy={base} r={r} fill="#3d7dd8" stroke="none" />
		{/each}
		<line x1={40} y1={base} x2={40 + (m - 1) * s} y2={base} class="muted" stroke-width="1" />
		<text x={40 + ((m - 1) * s) / 2} y="34" text-anchor="middle" class="muted"><tspan class="var">d</tspan> = 1</text>
		<text x={40 + ((m - 1) * s) / 2} y={base + 32} text-anchor="middle" class="blue">5 points</text>

		<!-- 2-D -->
		<rect x="200" y={base - (m - 1) * s} width={(m - 1) * s} height={(m - 1) * s} fill="none" class="muted" stroke-width="1" />
		{#each idx as i}
			{#each idx as j}
				<circle cx={200 + i * s} cy={base - j * s} r={r} fill="#3d7dd8" stroke="none" />
			{/each}
		{/each}
		<text x={200 + ((m - 1) * s) / 2} y="34" text-anchor="middle" class="muted"><tspan class="var">d</tspan> = 2</text>
		<text x={200 + ((m - 1) * s) / 2} y={base + 32} text-anchor="middle" class="blue">25 points</text>

		<!-- 3-D -->
		<polygon points="{corner(0, 0, 1)} {corner(1, 0, 1)} {corner(1, 1, 1)} {corner(0, 1, 1)}" fill="none" class="muted" stroke-width="1" />
		{#each [[0, 0], [1, 0], [1, 1], [0, 1]] as [a, b]}
			<line x1={P3(a * (m - 1), b * (m - 1), 0)[0]} y1={P3(a * (m - 1), b * (m - 1), 0)[1]} x2={P3(a * (m - 1), b * (m - 1), m - 1)[0]} y2={P3(a * (m - 1), b * (m - 1), m - 1)[1]} class="muted" stroke-width="1" />
		{/each}
		{#each pts3 as { i, j, k }}
			{@const [x, y] = P3(i, j, k)}
			<circle cx={x} cy={y} r={r - k * 0.35} fill={k === 0 ? '#3d7dd8' : '#a9c3ec'} stroke="white" stroke-width="0.8" />
		{/each}
		<polygon points="{corner(0, 0, 0)} {corner(1, 0, 0)} {corner(1, 1, 0)} {corner(0, 1, 0)}" fill="none" class="muted" stroke-width="1" />
		<text x={ox3 + ((m - 1) * s) / 2 + 28} y="34" text-anchor="middle" class="muted"><tspan class="var">d</tspan> = 3</text>
		<text x={ox3 + ((m - 1) * s) / 2} y={base + 32} text-anchor="middle" class="blue">125 points</text>
	</svg>
</Figure>
