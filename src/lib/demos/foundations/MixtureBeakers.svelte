<!--
	@component
	Static diagram: a mixture problem as three beakers, "x litres at 20 % + y litres at 50 %
	= 10 litres at 30 %". Darker liquid means a stronger solution.

	<MixtureBeakers />
-->
<script>
	import { Figure } from '#components';

	const bw = 96; // beaker width
	const bh = 130; // beaker height
	const top = 24;
	const beakers = [
		{ x: 30, level: 0.5, pct: 20, amount: 'x', unit: ' litres' },
		{ x: 222, level: 0.35, pct: 50, amount: 'y', unit: ' litres' },
		{ x: 414, level: 0.85, pct: 30, amount: '10', unit: ' litres' }
	];
	const tint = (/** @type {number} */ pct) => `rgba(42, 157, 143, ${0.12 + pct / 100})`;
</script>

<Figure
	alt="Three beakers: x litres of 20 % acid, plus y litres of 50 % acid, equals 10 litres of 30 % acid. The stronger the solution, the darker the liquid."
	caption="Count two things on each side: the litres, and the pure acid in them."
	width={540}
>
	<svg viewBox="0 0 540 {top + bh + 56}">
		{#each beakers as b}
			{@const ly = top + bh * (1 - b.level)}
			<rect x={b.x + 2} y={ly} width={bw - 4} height={top + bh - ly - 2} fill={tint(b.pct)} stroke="none" />
			<line x1={b.x + 2} y1={ly} x2={b.x + bw - 2} y2={ly} class="green" stroke-width="1.5" />
			<path d="M{b.x - 6},{top} L{b.x},{top + 6} V{top + bh - 8} Q{b.x},{top + bh} {b.x + 8},{top + bh} H{b.x + bw - 8} Q{b.x + bw},{top + bh} {b.x + bw},{top + bh - 8} V{top} " fill="none" class="ink" />
			<text x={b.x + bw / 2} y={(ly + top + bh) / 2 + 6} text-anchor="middle" font-weight="600">{b.pct} %</text>
			<text x={b.x + bw / 2} y={top + bh + 30} text-anchor="middle">{#if b.amount.length === 1}<tspan class="var">{b.amount}</tspan>{:else}{b.amount}{/if}{b.unit}</text>
		{/each}
		<text x={(30 + bw + 222) / 2} y={top + bh * 0.6} text-anchor="middle" font-size="30">+</text>
		<text x={(222 + bw + 414) / 2} y={top + bh * 0.6} text-anchor="middle" font-size="30">=</text>
	</svg>
</Figure>
