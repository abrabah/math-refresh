<!--
	@component
	Static diagram: the row-times-column layout of AB. B sits above AB and A to its left, so
	row 1 of A and column 1 of B meet at entry (1, 1) of AB. Used by the matrices lesson.
-->
<script>
	import { Figure } from '#components';

	const c = 40; // cell size
	const A = [['1', '2'], ['0', '−1']];
	const B = [['3', '1', '0'], ['2', '−1', '4']];
	const AB = [['7', '−1', '8'], ['−2', '1', '−4']];
	const bx = 170;
	const by = 30;
	const px = bx; // product
	const py = by + 2 * c + 24;
	const ax = px - 2 * c - 24;
	const ay = py;
	const mats = [
		{ m: A, x: ax, y: ay },
		{ m: B, x: bx, y: by },
		{ m: AB, x: px, y: py }
	];

	/** cells of a matrix with its top-left corner at (x, y) */
	const cells = (/** @type {string[][]} */ m, /** @type {number} */ x, /** @type {number} */ y) =>
		m.flatMap((row, i) => row.map((v, j) => ({ v, i, j, x: x + j * c, y: y + i * c })));
	/** square brackets round an r × k block */
	const bracket = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ k) => {
		const h = r * c;
		const w = k * c;
		return [
			`M${x + 6},${y} L${x},${y} L${x},${y + h} L${x + 6},${y + h}`,
			`M${x + w - 6},${y} L${x + w},${y} L${x + w},${y + h} L${x + w - 6},${y + h}`
		];
	};
</script>

<Figure
	alt="Matrix B, two by three, sits above the product AB, and matrix A, two by two, sits to its left. Row 1 of A, holding 1 and 2, is shaded blue. Column 1 of B, holding 3 and 2, is shaded green. They meet at entry (1, 1) of AB, shaded purple, which is 1 times 3 plus 2 times 2 equals 7."
	caption="Row 1 of A meets column 1 of B at entry (1, 1) of AB."
	width={460}
>
	<svg viewBox="20 10 400 250">
		<!-- highlights -->
		<rect x={ax} y={ay} width={2 * c} height={c} class="fill-blue" stroke="none" />
		<rect x={bx} y={by} width={c} height={2 * c} class="fill-green" stroke="none" />
		<rect x={px} y={py} width={c} height={c} class="fill-purple" stroke="none" />
		<line x1={ax + 2 * c} y1={ay + c / 2} x2={px} y2={py + c / 2} class="blue dash" />
		<line x1={bx + c / 2} y1={by + 2 * c} x2={px + c / 2} y2={py} class="green dash" />

		{#each mats as { m, x, y }, n (n)}
			{#each cells(m, x, y) as cell (cell.i + '-' + cell.j)}
				<text
					x={cell.x + c / 2}
					y={cell.y + c / 2 + 5}
					text-anchor="middle"
					class={n === 2 && cell.i === 0 && cell.j === 0 ? 'purple' : ''}
					font-weight={n === 2 && cell.i === 0 && cell.j === 0 ? 700 : 400}>{cell.v}</text
				>
			{/each}
			{#each bracket(x, y, m.length, m[0].length) as d (d)}
				<path {d} fill="none" class="ink" stroke-width="1.5" />
			{/each}
		{/each}

		<text x={ax - 12} y={ay + c + 5} text-anchor="end" class="var">A</text>
		<text x={bx + 3 * c + 12} y={by + c + 5} class="var">B</text>
		<text x={px + 3 * c + 12} y={py + c + 5}><tspan class="var">A</tspan><tspan class="var">B</tspan></text>
		<text x={px} y={py + 2 * c + 26} class="small purple">1·3 + 2·2 = 7</text>
	</svg>
</Figure>
