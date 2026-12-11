<!--
	@component
	Static diagram: the partial sums of the alternating harmonic series 1 − 1/2 + 1/3 − 1/4 + ⋯
	on a number line. Each step (an arrow) is shorter than the last and reverses direction, so the
	sums zig-zag in on the limit ln 2 from both sides. Used by the convergence tests lesson.
-->
<script>
	import { Figure } from '#components';

	const s = 400; // px per unit
	const x0 = 30; // position of 0
	const X = (/** @type {number} */ v) => x0 + v * s;
	const n = 8;
	const sums = (() => {
		const out = [0];
		for (let k = 1; k <= n; k++) out.push(out[k - 1] + (k % 2 ? 1 : -1) / k);
		return out;
	})();
	const top = 30;
	const step = 17;
	const line = top + n * step + 14;
	const stepLabels = ['+1', '−½', '+⅓', '−¼'];
	const L = Math.log(2);
</script>

<Figure
	alt="A number line from 0 to 1. Arrows, one below the other, show the partial sums of 1 − 1/2 + 1/3 − 1/4 + ⋯: right to S₁ = 1, back left to S₂ = 0.5, right to S₃ ≈ 0.83, left to S₄ ≈ 0.58, and so on. The steps shrink and alternate, closing in on ln 2 ≈ 0.69, marked with a dashed line."
	caption="Each step overshoots, but by less each time: the partial sums trap the limit between them."
	width={500}
>
	<svg viewBox="0 10 480 {line + 40 - 10}">
		<defs>
			<marker id="alt-sums-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<line x1={X(L)} y1={top - 12} x2={X(L)} y2={line} class="red dash" />
		<text x={X(L)} y={top - 16} text-anchor="middle" class="small red">ln 2</text>

		{#each sums.slice(1) as v, i}
			{@const y = top + i * step}
			<line x1={X(sums[i])} y1={y} x2={X(v)} y2={y} class="blue" stroke-width="1.8" marker-end="url(#alt-sums-arr)" />
			<line x1={X(v)} y1={y} x2={X(v)} y2={line} class="muted" stroke-width="0.8" stroke-dasharray="2 3" />
			{#if i < 4}
				<text x={X(sums[i] + 0.25 * (v - sums[i]))} y={y - 4} text-anchor="middle" class="small muted">{stepLabels[i]}</text>
			{/if}
		{/each}

		<line x1={X(0) - 8} y1={line} x2={X(1.08)} y2={line} class="ink" stroke-width="1.5" />
		{#each [0, 0.5, 1] as v}
			<line x1={X(v)} y1={line - 5} x2={X(v)} y2={line + 5} class="ink" stroke-width="1.5" />
		{/each}
		<text x={X(0)} y={line + 22} text-anchor="middle" class="small muted">0</text>
		{#each [1, 2, 3, 4] as k}
			<text x={X(sums[k])} y={line + 22} text-anchor="middle" class="small"><tspan class="var">S</tspan>{['₁', '₂', '₃', '₄'][k - 1]}</text>
		{/each}
	</svg>
</Figure>
