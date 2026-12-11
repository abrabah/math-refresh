<!--
	@component
	Static block diagram of a 4-bit adder-subtractor: four full adders in a row, an XOR on each B
	input, and one SUB wire that drives all the XORs and the first carry-in c₀.
	Used in the combinational-circuits lesson.
-->
<script>
	import { Figure } from '#components';
	import GateShape from './GateShape.svelte';
	import { COLD } from './gates.js';

	const stages = [3, 2, 1, 0].map((bit, k) => ({ bit, x: 60 + 130 * k }));
	const sub = ['₀', '₁', '₂', '₃', '₄'];
	const W = 80; // full-adder box width
	const top = 165; // full-adder box top
	const bot = 220; // and bottom
	const cy = 193; // carry wires
	const subY = 64; // the SUB wire
	const xorY = 112; // XOR gate centres
</script>

<Figure
	alt="Four full adders in a row, bit 3 on the left and bit 0 on the right, each with inputs A and B from above and a sum output S below. Each carry-out feeds the carry-in of the adder to its left; the leftmost carry-out is c4. Each B bit passes through an XOR gate before reaching its adder. A single wire SUB enters from the right, feeds the second input of every XOR, and also becomes the first carry-in c0."
	caption="SUB = 0: B passes through and c₀ = 0, so it adds. SUB = 1: every bit of B is inverted and c₀ = 1, so it adds −B."
	width={620}
>
	<svg viewBox="0 0 620 290">
		<!-- SUB: along the top to every XOR, and down to the first carry-in -->
		<path d="M {stages[0].x + 70} {subY} H 580 M 556 {subY} V {cy} H {stages[3].x + W}" fill="none" stroke={COLD} stroke-width="2.5" />
		<circle cx="556" cy={subY} r="3.5" fill={COLD} stroke="none" />
		<text x="586" y={subY + 5} font-weight="700">SUB</text>
		<text x="562" y={cy + 22} class="small"><tspan class="var">c</tspan>₀</text>

		{#each stages as s, k}
			<!-- A goes straight down, B through an XOR with SUB -->
			<line x1={s.x + 20} y1="40" x2={s.x + 20} y2={top} stroke={COLD} stroke-width="2.5" />
			<line x1={s.x + 50} y1="40" x2={s.x + 50} y2={xorY - 25} stroke={COLD} stroke-width="2.5" />
			<path d="M {s.x + 70} {subY} V {xorY - 25}" fill="none" stroke={COLD} stroke-width="2.5" />
			{#if k > 0}<circle cx={s.x + 70} cy={subY} r="3.5" fill={COLD} stroke="none" />{/if}
			<line x1={s.x + 60} y1={xorY + 28} x2={s.x + 60} y2={top} stroke={COLD} stroke-width="2.5" />
			<g transform="rotate(90 {s.x + 60} {xorY})">
				<GateShape type="XOR" x={s.x + 60} y={xorY} />
			</g>
			<text x={s.x + 20} y="32" text-anchor="middle"><tspan class="var">A</tspan>{sub[s.bit]}</text>
			<text x={s.x + 50} y="32" text-anchor="middle"><tspan class="var">B</tspan>{sub[s.bit]}</text>

			<!-- the full adder and its sum -->
			<line x1={s.x + 40} y1={bot} x2={s.x + 40} y2="250" stroke={COLD} stroke-width="2.5" />
			<rect x={s.x} y={top} width={W} height={bot - top} rx="4" fill="#fff" class="ink" />
			<text x={s.x + 40} y={(top + bot) / 2 + 5} text-anchor="middle" class="small muted">full adder</text>
			<text x={s.x + 40} y="270" text-anchor="middle"><tspan class="var">S</tspan>{sub[s.bit]}</text>

			<!-- carry out, to the left -->
			<line x1={s.x} y1={cy} x2={s.x - 50} y2={cy} stroke={COLD} stroke-width="2.5" />
		{/each}
		<text x="2" y={cy + 22} class="small"><tspan class="var">c</tspan>₄</text>
	</svg>
</Figure>
