<!--
	@component
	Static diagram: the 2 × 3 working-preference table with its margins fixed. Choose the two green
	cells a and b and the margins force the other four, so df = (2 − 1)(3 − 1) = 2.
	Used by the chi-square lesson.
-->
<script>
	import { Figure } from '#components';

	const x0 = 10, lw = 100, cw = 110, tw = 70;
	const y0 = 10, hh = 32, rh = 50;
	const colX = (/** @type {number} */ j) => x0 + lw + j * cw; // left edge of data column j
	const rowY = (/** @type {number} */ i) => y0 + hh + i * rh; // top of data row i
	const heads = ['Office', 'Hybrid', 'Remote'];
	const rows = ['Under 35', '35 and over'];
	const rowTot = [130, 120];
	const colTot = [80, 110, 60];
	const W = lw + 3 * cw + tw;
	const H = hh + 2 * rh + 36;
</script>

<Figure
	alt="A table with rows Under 35 and 35 and over, columns Office, Hybrid and Remote, row totals 130 and 120, column totals 80, 110 and 60, and grand total 250. The first two cells of the first row are green and hold free values a and b. The other four cells are blue and are forced by the totals: 130 − a − b, 80 − a, 110 − b, and a + b − 70."
	caption="Pick the two green cells and the totals force the other four: 2 degrees of freedom."
	width={560}
>
	<svg viewBox="0 0 {W + 20} {H + 20}">
		<!-- cells -->
		{#each [0, 1] as i}
			{#each [0, 1, 2] as j}
				<rect x={colX(j)} y={rowY(i)} width={cw} height={rh} class={i === 0 && j < 2 ? 'fill-green' : 'fill-blue'} stroke="none" />
			{/each}
		{/each}

		<!-- grid -->
		{#each [y0, rowY(0), rowY(1), rowY(2), y0 + H] as y}
			<line x1={x0} y1={y} x2={x0 + W} y2={y} class="muted" stroke-width="1" />
		{/each}
		{#each [0, 1, 2, 3] as j}
			<line x1={colX(j)} y1={y0} x2={colX(j)} y2={y0 + H} class="muted" stroke-width="1" />
		{/each}
		<rect x={colX(0)} y={rowY(0)} width={3 * cw} height={2 * rh} fill="none" class="ink" stroke-width="1.5" />

		<!-- headers and totals -->
		{#each heads as h, j}
			<text x={colX(j) + cw / 2} y={y0 + 22} text-anchor="middle" class="muted" font-weight="600" style="fill: #6b7280">{h}</text>
			<text x={colX(j) + cw / 2} y={rowY(2) + 24} text-anchor="middle">{colTot[j]}</text>
		{/each}
		<text x={colX(3) + tw / 2} y={y0 + 22} text-anchor="middle" font-weight="600" style="fill: #6b7280">total</text>
		{#each rows as r, i}
			<text x={x0 + 4} y={rowY(i) + 31} style="fill: #6b7280" font-weight="600">{r}</text>
			<text x={colX(3) + tw / 2} y={rowY(i) + 31} text-anchor="middle">{rowTot[i]}</text>
		{/each}
		<text x={colX(3) + tw / 2} y={rowY(2) + 24} text-anchor="middle">250</text>

		<!-- the free cells -->
		<text x={colX(0) + cw / 2} y={rowY(0) + 32} text-anchor="middle" class="var green" style="font-size: 20px">a</text>
		<text x={colX(1) + cw / 2} y={rowY(0) + 32} text-anchor="middle" class="var green" style="font-size: 20px">b</text>
		<!-- the forced cells -->
		<text x={colX(2) + cw / 2} y={rowY(0) + 31} text-anchor="middle" class="blue">130 − <tspan class="var">a</tspan> − <tspan class="var">b</tspan></text>
		<text x={colX(0) + cw / 2} y={rowY(1) + 31} text-anchor="middle" class="blue">80 − <tspan class="var">a</tspan></text>
		<text x={colX(1) + cw / 2} y={rowY(1) + 31} text-anchor="middle" class="blue">110 − <tspan class="var">b</tspan></text>
		<text x={colX(2) + cw / 2} y={rowY(1) + 31} text-anchor="middle" class="blue"><tspan class="var">a</tspan> + <tspan class="var">b</tspan> − 70</text>
	</svg>
</Figure>
