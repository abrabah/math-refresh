<!--
	@component
	Static diagram: the cdf of the number of heads in three tosses, a staircase whose jumps are the
	pmf values 1/8, 3/8, 3/8, 1/8. Used by the random-variables lesson.
-->
<script>
	import { Figure } from '#components';

	const sx = (/** @type {number} */ v) => 130 + v * 90;
	const sy = (/** @type {number} */ p) => 180 - p * 150;
	const levels = [0, 1 / 8, 1 / 2, 7 / 8, 1];
	const jumps = ['1/8', '3/8', '3/8', '1/8'];
</script>

<Figure
	alt="A staircase graph of F(x) for x from −1 to 4. It is 0 before x = 0, jumps to 1/8 at 0, to 1/2 at 1, to 7/8 at 2 and to 1 at 3. Each step has a filled dot at its left end and an open dot at its right end. The jumps are marked +1/8, +3/8, +3/8, +1/8."
	caption="F(x) = P(X ≤ x) jumps at each possible value, by that value's probability."
	width={500}
>
	<svg viewBox="30 0 470 215">
		<!-- axes -->
		<line x1={sx(-1.1)} y1={sy(0)} x2={sx(4.2)} y2={sy(0)} class="ink" stroke-width="1.5" />
		<line x1={sx(-1.1)} y1={sy(0)} x2={sx(-1.1)} y2={sy(1.08)} class="ink" stroke-width="1.5" />
		<text x={sx(4.2) + 8} y={sy(0) + 5} class="var">x</text>
		<text x={sx(-1.1) + 8} y={sy(1.08) + 4}><tspan class="var">F</tspan>(<tspan class="var">x</tspan>)</text>
		{#each levels.slice(1) as p, i}
			<line x1={sx(-1.1) - 4} y1={sy(p)} x2={sx(-1.1)} y2={sy(p)} class="ink" stroke-width="1.5" />
			<text x={sx(-1.1) - 8} y={sy(p) + 5} text-anchor="end" class="small">{['1/8', '1/2', '7/8', '1'][i]}</text>
			<line x1={sx(-1.1)} y1={sy(p)} x2={sx(i)} y2={sy(p)} class="muted" stroke-width="0.8" stroke-dasharray="3 4" />
		{/each}
		{#each [0, 1, 2, 3] as v}
			<line x1={sx(v)} y1={sy(0)} x2={sx(v)} y2={sy(0) + 5} class="ink" stroke-width="1.5" />
			<text x={sx(v)} y={sy(0) + 22} text-anchor="middle">{v}</text>
		{/each}

		<!-- steps -->
		{#each levels as p, i}
			<line x1={sx(i === 0 ? -1.1 : i - 1)} y1={sy(p)} x2={sx(i === 4 ? 4.2 : i)} y2={sy(p)} class="blue" stroke-width="3" />
		{/each}
		{#each jumps as j, i}
			<line x1={sx(i)} y1={sy(levels[i])} x2={sx(i)} y2={sy(levels[i + 1])} class="red dash" />
			<text x={sx(i) + 7} y={(sy(levels[i]) + sy(levels[i + 1])) / 2 + 5} class="small red">+{j}</text>
			<circle cx={sx(i)} cy={sy(levels[i])} r="4.5" fill="#fff" class="blue" />
			<circle cx={sx(i)} cy={sy(levels[i + 1])} r="4.5" fill="#3d7dd8" class="blue" />
		{/each}
	</svg>
</Figure>
