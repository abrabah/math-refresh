<!--
	@component
	Static diagram of a 4-bit shift register: four D flip-flops on one clock, each Q wired to the
	next D. Bits enter one at a time on the left and the whole word can be read from the taps on
	top. Used in the sequential-logic lesson.
-->
<script>
	import { Figure } from '#components';
	import { COLD } from './gates.js';

	const xs = [100, 210, 320, 430];
	const w = 60;
	const top = 70;
	const bot = 140;
	const dy = 90; // D and Q pins
	const ck = 125; // clock pins
	const clkY = 172;
	const tapY = 36;
</script>

<Figure
	alt="Four D flip-flops in a row. A serial input wire enters the first D. Each flip-flop's Q output feeds the next flip-flop's D. A single CLK wire along the bottom drives all four clock inputs. From each Q a wire goes up to a row of taps where the four stored bits can be read at once."
	caption="Each rising clock edge moves every bit one box to the right and lets a new bit in on the left."
	width={560}
>
	<svg viewBox="0 0 560 200">
		<!-- the data path -->
		<path d="M 46 {dy} H {xs[0]}" fill="none" stroke={COLD} stroke-width="2.5" />
		{#each xs as x, i}
			{@const qx = x + w}
			{@const tx = qx + 22}
			<path d="M {qx} {dy} H {i < 3 ? xs[i + 1] : tx} M {tx} {dy} V {tapY}" fill="none" stroke={COLD} stroke-width="2.5" />
			{#if i < 3}<circle cx={tx} cy={dy} r="3.5" fill={COLD} stroke="none" />{/if}
			<circle cx={tx} cy={tapY} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
			<!-- clock -->
			<path d="M {x - 16} {clkY} V {ck} H {x}" fill="none" stroke={COLD} stroke-width="2.5" />
			{#if i < 3}<circle cx={x - 16} cy={clkY} r="3.5" fill={COLD} stroke="none" />{/if}
			<!-- the flip-flop -->
			<rect {x} y={top} width={w} height={bot - top} rx="4" fill="#fff" class="ink" />
			<text x={x + 7} y={dy + 5} class="small"><tspan class="var">D</tspan></text>
			<text x={x + w - 7} y={dy + 5} text-anchor="end" class="small"><tspan class="var">Q</tspan></text>
			<path d="M {x} {ck - 7} L {x + 10} {ck} L {x} {ck + 7}" fill="none" class="ink" stroke-width="1.5" />
		{/each}
		<path d="M 46 {clkY} H {xs[3] - 16}" fill="none" stroke={COLD} stroke-width="2.5" />

		<text x="40" y={dy + 5} text-anchor="end" class="small">in</text>
		<text x="40" y={clkY + 5} text-anchor="end" class="small">CLK</text>
		<text x={(xs[0] + w + 22 + xs[3] + w + 22) / 2} y={tapY - 14} text-anchor="middle" class="small muted">read the whole word here</text>
	</svg>
</Figure>
