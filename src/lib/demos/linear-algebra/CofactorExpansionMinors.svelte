<!--
	@component
	Static diagram: cofactor expansion along row 1 of [[1, 2, −1], [3, 0, 2], [1, 4, 1]]. For each
	entry of the first row, its row and column are crossed out and the 2×2 minor that remains is
	shaded. Used by the determinants lesson.
-->
<script>
	import { Figure } from '#components';

	const M = [['1', '2', '−1'], ['3', '0', '2'], ['1', '4', '1']];
	const c = 34;
	const xs = [40, 215, 390];
	const y0 = 60;
	const heads = ['+ 1 ×', '− 2 ×', '+ (−1) ×'];
	const minors = ['−8', '1', '12'];
</script>

<Figure
	alt="Three copies of the 3 by 3 matrix with rows 1, 2, minus 1; 3, 0, 2; 1, 4, 1. In each copy, row 1 and one column are crossed out, the entry where they cross is circled, and the four remaining entries, the minor, are shaded. The entries 1, 2 and minus 1 are taken with signs plus, minus, plus, and their minors are minus 8, 1 and 12."
	caption="Cross out the entry's row and column: the 2×2 that's left is its minor. Signs go +, −, +."
	width={560}
>
	<svg viewBox="20 20 530 205">
		{#each xs as x0, j (j)}
			{#each M as row, r (r)}
				{#each row as v, k (k)}
					{@const crossed = r === 0 || k === j}
					{#if !crossed}<rect x={x0 + k * c + 2} y={y0 + r * c + 2} width={c - 4} height={c - 4} rx="4" class="fill-green" stroke="none" />{/if}
					<text x={x0 + k * c + c / 2} y={y0 + r * c + c / 2 + 5} text-anchor="middle" class={crossed && !(r === 0 && k === j) ? 'muted' : ''}>{v}</text>
				{/each}
			{/each}
			<!-- strike row 1 and column j -->
			<line x1={x0 + 2} y1={y0 + c / 2} x2={x0 + 3 * c - 2} y2={y0 + c / 2} class="red" stroke-width="1.5" />
			<line x1={x0 + j * c + c / 2} y1={y0 + 2} x2={x0 + j * c + c / 2} y2={y0 + 3 * c - 2} class="red" stroke-width="1.5" />
			<circle cx={x0 + j * c + c / 2} cy={y0 + c / 2} r="14" fill="white" class="blue" stroke-width="2" />
			<text x={x0 + j * c + c / 2} y={y0 + c / 2 + 5} text-anchor="middle" class="blue" font-weight="700">{M[0][j]}</text>
			<!-- brackets -->
			<path d="M{x0 + 6},{y0} L{x0},{y0} L{x0},{y0 + 3 * c} L{x0 + 6},{y0 + 3 * c}" fill="none" class="ink" stroke-width="1.5" />
			<path d="M{x0 + 3 * c - 6},{y0} L{x0 + 3 * c},{y0} L{x0 + 3 * c},{y0 + 3 * c} L{x0 + 3 * c - 6},{y0 + 3 * c}" fill="none" class="ink" stroke-width="1.5" />

			<text x={x0 + 1.5 * c} y={y0 - 16} text-anchor="middle" class="blue">{heads[j]}</text>
			<text x={x0 + 1.5 * c} y={y0 + 3 * c + 30} text-anchor="middle" class="green">minor = {minors[j]}</text>
		{/each}
	</svg>
</Figure>
