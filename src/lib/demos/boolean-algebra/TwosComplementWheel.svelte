<!--
	@component
	The 16 four-bit patterns arranged in a circle, with their unsigned and two's-complement
	meanings. Adding moves the pointer clockwise; crossing 1111→0000 is an unsigned carry,
	crossing 0111→1000 is a signed overflow.
-->
<script>
	import DemoFrame from './DemoFrame.svelte';

	let pos = $state(5);
	let k = $state(3);
	let message = $state('');
	let lastFrom = $state(/** @type {number|null} */ (null));

	const signed = (/** @type {number} */ v) => (v >= 8 ? v - 16 : v);
	const bin = (/** @type {number} */ v) => v.toString(2).padStart(4, '0');

	const R = 120;
	const cx = 170;
	const cy = 170;
	/** @param {number} i @param {number} r */
	const pt = (i, r) => {
		const a = (i / 16) * 2 * Math.PI - Math.PI / 2;
		return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
	};

	const hand = $derived(pt(pos, R - 58));

	/** @param {number} d */
	function add(d) {
		const from = pos;
		const raw = from + d;
		const to = ((raw % 16) + 16) % 16;
		const carry = raw > 15 || raw < 0;
		const s = signed(from) + d;
		const overflow = s > 7 || s < -8;
		lastFrom = from;
		pos = to;
		const parts = [];
		parts.push(`${bin(from)} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} → ${bin(to)}.`);
		parts.push(
			carry
				? `Unsigned: ${from} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} = ${raw}, which doesn't fit in 0…15, so it wrapped to ${to} (${d >= 0 ? 'carry out' : 'borrow'}).`
				: `Unsigned: ${from} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} = ${to}. Correct.`
		);
		parts.push(
			overflow
				? `Signed: ${signed(from)} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} = ${s}, outside −8…7: OVERFLOW, the result reads as ${signed(to)}.`
				: `Signed: ${signed(from)} ${d >= 0 ? '+' : '−'} ${Math.abs(d)} = ${signed(to)}. Correct.`
		);
		message = parts.join(' ');
	}
</script>

<DemoFrame caption="Four bits give 16 patterns. Read them as unsigned (outer ring, grey) or as two's complement (inner ring, coloured). Adding means walking clockwise.">
	<svg viewBox="0 0 340 340" width="340" role="img" aria-label="Two's complement wheel">
		<!-- the two danger lines -->
		{#each [[15.5, 'unsigned wrap'], [7.5, 'signed overflow']] as [b, name]}
			{@const [x1, y1] = pt(Number(b), 40)}
			{@const [x2, y2] = pt(Number(b), 165)}
			<line {x1} {y1} {x2} {y2} stroke={name === 'unsigned wrap' ? '#8a94a6' : '#e05d5d'} stroke-width="2" stroke-dasharray="5 4" />
		{/each}
		<circle {cx} {cy} r={R} fill="none" stroke="#e7e3da" stroke-width="34" />
		{#each Array(16) as _, i}
			{@const [x, y] = pt(i, R)}
			{@const [xo, yo] = pt(i, R + 32)}
			{@const [xi, yi] = pt(i, R - 34)}
			<g class="cell" role="button" tabindex="0" aria-label="pattern {bin(i)}" onclick={() => ((lastFrom = null), (message = ''), (pos = i))} onkeydown={(e) => e.key === 'Enter' && (pos = i)}>
				<circle cx={x} cy={y} r="16" class:cur={pos === i} class:from={lastFrom === i && pos !== i} />
				<text {x} y={y + 4} class="pat">{bin(i)}</text>
			</g>
			<text x={xo} y={yo + 4} class="uns">{i}</text>
			<text x={xi} y={yi + 4} class="sgn" class:neg={i >= 8}>{signed(i)}</text>
		{/each}
		<line x1={cx} y1={cy} x2={hand[0]} y2={hand[1]} stroke="#2b3445" stroke-width="3" stroke-linecap="round" />
		<circle {cx} {cy} r="5" fill="#2b3445" />
		<text x={cx} y={cy + 30} class="big">{bin(pos)}</text>
		<text x={cx} y={cy + 48} class="small">= {pos} unsigned, {signed(pos)} signed</text>
	</svg>
	<div class="row center">
		<button class="chip" onclick={() => add(1)}>+1</button>
		<button class="chip" onclick={() => add(-1)}>−1</button>
		<label>k = <input type="number" min="1" max="15" bind:value={k} /></label>
		<button class="chip" onclick={() => add(Math.max(1, Math.min(15, Math.round(k || 1))))}>+k</button>
		<button class="chip" onclick={() => add(-Math.max(1, Math.min(15, Math.round(k || 1))))}>−k</button>
	</div>
	<p class="msg" class:empty={!message}>{message || 'Press a button to add or subtract. Watch the two dashed lines.'}</p>
</DemoFrame>

<style>
	.cell {
		cursor: pointer;
	}
	.cell circle {
		fill: white;
		stroke: #d3cec3;
		stroke-width: 1.5;
	}
	.cell circle.cur {
		fill: #ffd166;
		stroke: #d4a017;
		stroke-width: 2.5;
	}
	.cell circle.from {
		stroke: #3d7dd8;
		stroke-width: 2.5;
	}
	.pat {
		font: 700 9px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
		pointer-events: none;
	}
	.uns {
		font: 600 12px var(--font-ui);
		text-anchor: middle;
		fill: #8a94a6;
	}
	.sgn {
		font: 700 12px var(--font-ui);
		text-anchor: middle;
		fill: #2a9d8f;
	}
	.sgn.neg {
		fill: #7b61c9;
	}
	.big {
		font: 700 16px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
	}
	.small {
		font: 11px var(--font-ui);
		text-anchor: middle;
		fill: #6b7280;
	}
	.center {
		justify-content: center;
	}
	input[type='number'] {
		width: 3.5rem;
		font: inherit;
		padding: 0.15rem 0.3rem;
		border: 1.5px solid var(--border-strong);
		border-radius: 6px;
	}
	.msg {
		text-align: center;
		min-height: 2.6em;
		margin: 0.4rem 0 0;
	}
	.msg.empty {
		color: var(--text-muted);
	}
</style>
