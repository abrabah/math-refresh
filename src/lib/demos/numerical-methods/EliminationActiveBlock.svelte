<!--
	@component
	Static diagram: one step of Gaussian elimination on a 6 × 6 matrix, at pivot column k = 2.
	Rows above are finished, the pivot's column below becomes zeros (the multipliers go into L),
	and the trailing (n − k) × (n − k) block is updated.
-->
<script>
	import { Figure } from '#components';

	const n = 6;
	const k = 1; // 0-based pivot index, i.e. column k = 2
	const c = 38;
	const x0 = 40;
	const y0 = 40;
	/** @param {number} i @param {number} j */
	function kind(i, j) {
		if (i < k) return 'done';
		if (j < k) return 'zero';
		if (i === k && j === k) return 'pivot';
		if (i === k) return 'pivotrow';
		if (j === k) return 'mult';
		return 'update';
	}
	/** @type {Record<string, string>} */
	const fill = {
		done: '#eef0f4',
		zero: '#ffffff',
		pivot: 'rgba(244, 162, 97, 0.75)',
		pivotrow: 'rgba(244, 162, 97, 0.25)',
		mult: 'rgba(224, 93, 93, 0.25)',
		update: 'rgba(61, 125, 216, 0.18)'
	};
	const cells = Array.from({ length: n * n }, (_, t) => ({ i: Math.floor(t / n), j: t % n }));
	const bx = x0 + (k + 1) * c; // trailing block left
	const by = y0 + (k + 1) * c; // trailing block top
	const end = x0 + n * c;
</script>

<Figure
	alt="A 6 by 6 grid of matrix entries during elimination of column 2. Row 1 is finished. Column 1 below row 1 is already zero. The pivot entry in row 2, column 2 is highlighted orange, and the rest of row 2 is the pivot row. The four entries below the pivot are red: they become zero, and their multipliers go into L. The 4 by 4 block below and right of the pivot is blue: every entry there is updated, at 2 flops each. Braces mark its size as n minus k."
	caption="Eliminating column k touches only the blue (n − k) × (n − k) block, and that block shrinks every step."
	width={500}
>
	<svg viewBox="10 10 480 330">
		{#each cells as { i, j }}
			{@const t = kind(i, j)}
			<rect x={x0 + j * c} y={y0 + i * c} width={c} height={c} fill={fill[t]} stroke="#c3c9d4" stroke-width="1" />
			{#if t === 'zero'}
				<text x={x0 + j * c + c / 2} y={y0 + i * c + c / 2 + 5} text-anchor="middle" class="small muted">0</text>
			{:else if t === 'mult'}
				<text x={x0 + j * c + c / 2} y={y0 + i * c + c / 2 + 5} text-anchor="middle" class="small red">→0</text>
			{/if}
		{/each}
		<rect x={x0} y={y0} width={n * c} height={n * c} fill="none" class="ink" stroke-width="1.5" />
		<rect x={bx} y={by} width={(n - k - 1) * c} height={(n - k - 1) * c} fill="none" class="blue" stroke-width="2.5" />

		<text x={x0 + k * c + c / 2} y={y0 - 10} text-anchor="middle" class="orange">column <tspan class="var">k</tspan></text>
		<!-- labels on the right -->
		<line x1={end + 8} y1={y0 + k * c + c / 2} x2={end + 22} y2={y0 + k * c + c / 2} class="orange" stroke-width="1.5" />
		<text x={end + 28} y={y0 + k * c + c / 2 + 5} class="orange">pivot row</text>
		<text x={end + 28} y={y0 + c / 2 + 5} class="muted">finished</text>
		<path d="M{end + 8},{by} h8 v{(n - k - 1) * c} h-8" fill="none" class="blue" stroke-width="1.5" />
		<text x={end + 28} y={by + ((n - k - 1) * c) / 2 - 4} class="blue">updated,</text>
		<text x={end + 28} y={by + ((n - k - 1) * c) / 2 + 16} class="blue">2 flops each</text>
		<!-- multiplier note below the column -->
		<text x={x0 + k * c + c / 2} y={y0 + n * c + 22} text-anchor="middle" class="red small">multipliers → <tspan class="var" font-size="15">L</tspan></text>
		<!-- size of the block -->
		<path d="M{bx},{y0 + n * c + 34} v6 H{end} v-6" fill="none" class="blue" stroke-width="1.5" />
		<text x={(bx + end) / 2} y={y0 + n * c + 58} text-anchor="middle" class="blue"><tspan class="var">n</tspan> − <tspan class="var">k</tspan></text>
	</svg>
</Figure>
