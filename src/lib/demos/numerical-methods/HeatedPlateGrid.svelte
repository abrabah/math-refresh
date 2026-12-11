<!--
	@component
	Static diagram: the heated plate on a grid. Top edge at 100 °C, the other three at 0 °C,
	5 × 5 interior unknowns, and the five-point stencil: u at (i, j) is the average of its four neighbours.
-->
<script>
	import { Figure } from '#components';

	const n = 5; // interior points per side
	const h = 56;
	const x0 = 110;
	const y0 = 50;
	const L = (n + 1) * h;
	const P = (/** @type {number} */ i, /** @type {number} */ j) => [x0 + i * h, y0 + L - j * h]; // i right, j up
	const idx = Array.from({ length: n + 2 }, (_, k) => k);
	const ci = 2;
	const cj = 3;
	const [cx, cy] = P(ci, cj);
	const nb = [
		{ di: -1, dj: 0, label: 'i−1,j', dx: 7, dy: -11, anchor: 'start' },
		{ di: 1, dj: 0, label: 'i+1,j', dx: 7, dy: -11, anchor: 'start' },
		{ di: 0, dj: 1, label: 'i,j+1', dx: 7, dy: -11, anchor: 'start' },
		{ di: 0, dj: -1, label: 'i,j−1', dx: 7, dy: 24, anchor: 'start' }
	];
</script>

<Figure
	alt="A square plate covered by a grid with 5 by 5 interior points. The grid points on the top edge are red and labelled 100 degrees; the points on the left, right and bottom edges are blue and labelled 0 degrees. One interior point, u i j, is joined in green to its four neighbours: left u i minus 1 j, right u i plus 1 j, above u i j plus 1, below u i j minus 1."
	caption="Each interior temperature is the average of its four neighbours: one equation per green cross."
	width={520}
>
	<svg viewBox="40 15 490 412">
		<rect x={x0} y={y0} width={L} height={L} class="fill-blue" stroke="none" />
		{#each idx as k}
			<line x1={x0 + k * h} y1={y0} x2={x0 + k * h} y2={y0 + L} class="muted" stroke-width="0.8" />
			<line x1={x0} y1={y0 + k * h} x2={x0 + L} y2={y0 + k * h} class="muted" stroke-width="0.8" />
		{/each}
		<line x1={x0} y1={y0} x2={x0 + L} y2={y0} class="red" stroke-width="5" />
		<path d="M{x0},{y0} V{y0 + L} H{x0 + L} V{y0}" fill="none" class="blue" stroke-width="3" />

		{#each idx as i}
			{#each idx as j}
				{@const [x, y] = P(i, j)}
				{#if j === n + 1}
					<circle cx={x} cy={y} r="5" fill="#e05d5d" stroke="none" />
				{:else if i === 0 || i === n + 1 || j === 0}
					<circle cx={x} cy={y} r="5" fill="#3d7dd8" stroke="none" />
				{:else}
					<circle cx={x} cy={y} r="3.5" fill="#8a94a6" stroke="none" />
				{/if}
			{/each}
		{/each}

		<!-- stencil -->
		{#each nb as s}
			{@const [x, y] = P(ci + s.di, cj + s.dj)}
			<line x1={cx} y1={cy} x2={x} y2={y} class="green" stroke-width="3.5" />
		{/each}
		{#each nb as s}
			{@const [x, y] = P(ci + s.di, cj + s.dj)}
			<circle cx={x} cy={y} r="6" fill="#2a9d8f" stroke="none" />
			<text x={x + s.dx} y={y + s.dy} text-anchor={s.anchor} class="green"><tspan class="var">u</tspan><tspan dy="4" font-size="12">{s.label}</tspan></text>
		{/each}
		<circle cx={cx} cy={cy} r="8" fill="#2b3445" stroke="none" />
		<text x={cx + 9} y={cy + 24} ><tspan class="var">u</tspan><tspan dy="4" font-size="12">i,j</tspan></text>

		<!-- edge temperatures -->
		<text x={x0 + L / 2} y={y0 - 14} text-anchor="middle" class="red">100 °C</text>
		<text x={x0 + L / 2} y={y0 + L + 26} text-anchor="middle" class="blue">0 °C</text>
		<text x={x0 - 14} y={y0 + L / 2 + 5} text-anchor="end" class="blue">0 °C</text>
		<text x={x0 + L + 14} y={y0 + L / 2 + 5} class="blue">0 °C</text>
	</svg>
</Figure>
