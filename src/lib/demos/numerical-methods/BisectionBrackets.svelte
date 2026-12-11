<!--
	@component
	Static diagram: bisection on f(x) = x² − 2 over [1, 2]. Top: the graph with a, m, b.
	Below: the first four brackets, each half the previous, all containing √2.
-->
<script>
	import { Figure } from '#components';

	const f = (/** @type {number} */ x) => x * x - 2;
	const X = (/** @type {number} */ x) => 60 + (x - 1) * 400; // 1 → 60, 2 → 460
	const Y = (/** @type {number} */ y) => 112 - y * 36; // axis at 112
	const curve = Array.from({ length: 61 }, (_, i) => 1 + i / 60)
		.map((x) => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`)
		.join(' ');
	const r = Math.SQRT2;
	const brackets = [
		[1, 2],
		[1, 1.5],
		[1.25, 1.5],
		[1.375, 1.5]
	];
	const label = (/** @type {number} */ v) => String(v);
	const rowY = (/** @type {number} */ i) => 182 + i * 30;
</script>

<Figure
	alt="Graph of y = x squared minus 2 for x from 1 to 2. At a = 1 the curve is below the axis, at b = 2 it is above, and it crosses at the square root of 2. Below the graph, four horizontal brackets: [1, 2], then [1, 1.5], then [1.25, 1.5], then [1.375, 1.5], each half as long as the one above, and a dashed vertical line at the root passes through all of them."
	caption="Each step keeps the half where f changes sign, so the bracket halves and √2 (dashed) never escapes."
	width={560}
>
	<svg viewBox="-30 22 580 290">
		<!-- graph -->
		<line x1={X(0.93)} y1={Y(0)} x2={X(2.1)} y2={Y(0)} class="muted" stroke-width="1.2" />
		<polyline points={curve} fill="none" class="blue" />
		<text x={X(1.68)} y={Y(f(1.68)) - 16} text-anchor="end" class="blue"><tspan class="var">y</tspan> = <tspan class="var">x</tspan>² − 2</text>
		<!-- a, m, b -->
		<line x1={X(1)} y1={Y(0)} x2={X(1)} y2={Y(f(1))} class="red dash" />
		<circle cx={X(1)} cy={Y(f(1))} r="4.5" class="red" fill="white" stroke-width="2" />
		<text x={X(1) - 8} y={Y(0) - 8} text-anchor="end" class="var">a</text>
		<line x1={X(2)} y1={Y(0)} x2={X(2)} y2={Y(f(2))} class="blue dash" />
		<circle cx={X(2)} cy={Y(f(2))} r="4.5" class="blue" fill="white" stroke-width="2" />
		<text x={X(2) + 8} y={Y(0) + 18} class="var">b</text>
		<line x1={X(1.5)} y1={Y(0)} x2={X(1.5)} y2={Y(f(1.5))} class="muted" stroke-width="1.5" />
		<circle cx={X(1.5)} cy={Y(f(1.5))} r="4" class="ink" fill="#2b3445" />
		<text x={X(1.5) + 6} y={Y(0) + 18} class="var">m</text>
		<text x={X(1) - 10} y={Y(f(1)) + 5} text-anchor="end" class="small red"><tspan class="var">f</tspan>(<tspan class="var">a</tspan>) &lt; 0</text>
		<text x={X(2) + 10} y={Y(f(2)) + 5} class="small blue"><tspan class="var">f</tspan>(<tspan class="var">b</tspan>) &gt; 0</text>

		<!-- the root, through everything -->
		<line x1={X(r)} y1={Y(0)} x2={X(r)} y2={rowY(3) + 14} class="green dash" />
		<circle cx={X(r)} cy={Y(0)} r="3.5" class="green" fill="#2a9d8f" />
		<text x={X(r) - 4} y={Y(0) - 8} text-anchor="end" class="green">√2</text>

		<!-- the brackets -->
		{#each brackets as [a, b], i}
			{@const y = rowY(i)}
			<line x1={X(a)} y1={y} x2={X(b)} y2={y} class="ink" stroke-width="2.5" />
			<line x1={X(a)} y1={y - 7} x2={X(a)} y2={y + 7} class="red" stroke-width="2.5" />
			<line x1={X(b)} y1={y - 7} x2={X(b)} y2={y + 7} class="blue" stroke-width="2.5" />
			<line x1={X((a + b) / 2)} y1={y - 4} x2={X((a + b) / 2)} y2={y + 4} class="muted" stroke-width="1.5" />
			<text x={X(b) + 12} y={y + 5} class="small">[{label(a)}, {label(b)}]</text>
		{/each}
	</svg>
</Figure>
