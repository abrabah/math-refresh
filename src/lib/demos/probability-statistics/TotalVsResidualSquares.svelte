<!--
	@component
	Static diagram: the five ad-spend points twice. Left, their vertical gaps to the mean ȳ = 9
	(SST = 38). Right, their gaps to the least-squares line ŷ = 3.3 + 1.9x (SSE = 1.9).
	Used by the linear regression lesson.
-->
<script>
	import { Figure } from '#components';

	const pts = [[1, 5], [2, 8], [3, 8], [4, 11], [5, 13]];
	const panels = [0, 270];
	const X = (/** @type {number} */ p, /** @type {number} */ x) => p + 40 + (x - 0.5) * 40;
	const Y = (/** @type {number} */ y) => 214 - (y - 3) * 14;
	const fit = (/** @type {number} */ x) => 3.3 + 1.9 * x;
</script>

<Figure
	alt="The five ad-spend data points drawn twice. Left: a horizontal line at the mean y-bar = 9, with red vertical gaps from each point to it, of sizes 4, 1, 1, 2 and 4; their squares add to SST = 38. Right: the least-squares line y-hat = 3.3 + 1.9x, with red gaps from each point to it, all under 1; their squares add to SSE = 1.9."
	caption="The line shrinks the squared gaps from 38 to 1.9, so R² = 1 − 1.9/38 = 0.95."
	width={560}
>
	<svg viewBox="0 0 540 260">
		{#each panels as p, k}
			<!-- axes -->
			<line x1={X(p, 0.5)} y1={Y(3)} x2={X(p, 5.6)} y2={Y(3)} class="muted" stroke-width="1.5" />
			<line x1={X(p, 0.5)} y1={Y(3)} x2={X(p, 0.5)} y2={Y(15)} class="muted" stroke-width="1.5" />
			{#each [1, 2, 3, 4, 5] as t}
				<line x1={X(p, t)} y1={Y(3)} x2={X(p, t)} y2={Y(3) + 5} class="muted" stroke-width="1.2" />
				<text x={X(p, t)} y={Y(3) + 20} text-anchor="middle" class="small muted">{t}</text>
			{/each}
			{#each [5, 9, 13] as t}
				<line x1={X(p, 0.5) - 5} y1={Y(t)} x2={X(p, 0.5)} y2={Y(t)} class="muted" stroke-width="1.2" />
				<text x={X(p, 0.5) - 9} y={Y(t) + 4} text-anchor="end" class="small muted">{t}</text>
			{/each}

			<!-- the reference: mean or fitted line -->
			{#if k === 0}
				<line x1={X(p, 0.6)} y1={Y(9)} x2={X(p, 5.5)} y2={Y(9)} class="gold" stroke-width="2.5" />
				<text x={X(p, 5.5) + 4} y={Y(9) + 5} class="gold"><tspan class="var">ȳ</tspan></text>
			{:else}
				<line x1={X(p, 0.6)} y1={Y(fit(0.6))} x2={X(p, 5.5)} y2={Y(fit(5.5))} class="gold" stroke-width="2.5" />
				<text x={X(p, 5.5) + 4} y={Y(fit(5.5)) + 5} class="gold"><tspan class="var">ŷ</tspan></text>
			{/if}

			<!-- gaps and points -->
			{#each pts as [x, y]}
				<line x1={X(p, x)} y1={Y(y)} x2={X(p, x)} y2={Y(k === 0 ? 9 : fit(x))} class="red" stroke-width="2.5" />
				<circle cx={X(p, x)} cy={Y(y)} r="5" fill="#3d7dd8" stroke="white" stroke-width="1.2" />
			{/each}

			<text x={X(p, 3)} y={18} text-anchor="middle">{k === 0 ? 'gaps to the mean' : 'gaps to the line'}</text>
			<text x={X(p, 3)} y={Y(3) + 42} text-anchor="middle" class="red">{k === 0 ? 'SST = 38' : 'SSE = 1.9'}</text>
		{/each}
	</svg>
</Figure>
