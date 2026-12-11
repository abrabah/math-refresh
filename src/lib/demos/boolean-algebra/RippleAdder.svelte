<!--
	@component
	A 4-bit ripple-carry adder/subtractor. Click the bits of A and B; watch the carries ripple
	from right to left. In subtract mode, B is inverted and the first carry-in is 1.
-->
<script>
	import { untrack } from 'svelte';
	import DemoFrame from './DemoFrame.svelte';
	import { HOT, COLD } from './gates.js';

	let { initialA = 6, initialB = 7 } = $props();

	const bitsOf = (/** @type {number} */ n) => [0, 1, 2, 3].map((i) => !!(n & (1 << i)));
	let a = $state(untrack(() => bitsOf(initialA))); // index = bit position
	let b = $state(untrack(() => bitsOf(initialB)));
	let sub = $state(false);

	const sim = $derived.by(() => {
		const be = b.map((x) => x !== sub);
		const c = [sub];
		const s = [];
		for (let i = 0; i < 4; i++) {
			s.push(a[i] !== be[i] !== c[i]);
			c.push((a[i] && be[i]) || (c[i] && (a[i] !== be[i])));
		}
		return { be, c, s };
	});

	const val = (/** @type {boolean[]} */ bits) => bits.reduce((t, x, i) => t + (x ? 2 ** i : 0), 0);
	const signed = (/** @type {number} */ u) => (u >= 8 ? u - 16 : u);
	const str = (/** @type {boolean[]} */ bits) => [...bits].reverse().map((x) => (x ? 1 : 0)).join('');
	const fmt = (/** @type {number} */ x) => (x > 0 ? `+${x}` : `${x}`);

	const A = $derived(val(a));
	const B = $derived(val(b));
	const S = $derived(val(sim.s));
	const C4 = $derived(sim.c[4]);
	const V = $derived(sim.c[3] !== sim.c[4]);
	const trueU = $derived(sub ? A - B : A + B);
	const trueS = $derived(sub ? signed(A) - signed(B) : signed(A) + signed(B));

	const cx = (/** @type {number} */ i) => 130 + (3 - i) * 120;
</script>

<DemoFrame caption="Click the bits of A and B. Each FA box is a full adder; the carry out of each stage is the carry in of the next.">
	<div class="row">
		<button class="chip" class:on={!sub} onclick={() => (sub = false)}>A + B</button>
		<button class="chip" class:on={sub} onclick={() => (sub = true)}>A − B</button>
	</div>
	<svg viewBox="0 0 620 250" width="620" role="img" aria-label="4-bit ripple-carry adder">
		{#each [3, 2, 1, 0] as i}
			{@const x = cx(i)}
			<!-- input wires -->
			<path d="M {x - 22} 46 V 100" stroke={a[i] ? HOT : COLD} stroke-width="2.5" fill="none" />
			<path d="M {x + 22} 46 V 70" stroke={b[i] ? HOT : COLD} stroke-width="2.5" fill="none" />
			<path d="M {x + 22} 70 V 100" stroke={sim.be[i] ? HOT : COLD} stroke-width="2.5" fill="none" />
			{#if sub}
				<circle cx={x + 22} cy="70" r="9" class="inv" />
				<text x={x + 22} y="74" class="tiny">⊕1</text>
			{/if}
			<!-- bit buttons -->
			{#each [{ bits: a, dx: -22, n: 'A' }, { bits: b, dx: 22, n: 'B' }] as inp}
				<g
					class="switch"
					role="button"
					tabindex="0"
					aria-label="Toggle {inp.n}{i}"
					onclick={() => (inp.bits[i] = !inp.bits[i])}
					onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (inp.bits[i] = !inp.bits[i]))}
				>
					<rect x={x + inp.dx - 14} y="20" width="28" height="26" rx="6" class:on={inp.bits[i]} />
					<text x={x + inp.dx} y="38" class="bit">{inp.bits[i] ? 1 : 0}</text>
					<text x={x + inp.dx} y="14" class="lbl">{inp.n}{i}</text>
				</g>
			{/each}
			<!-- full adder -->
			<rect x={x - 40} y="100" width="80" height="56" rx="8" class="fa" />
			<text x={x} y="133" class="fa-t">FA</text>
			<!-- sum -->
			<path d="M {x} 156 V 188" stroke={sim.s[i] ? HOT : COLD} stroke-width="2.5" />
			<circle cx={x} cy="202" r="14" class="lamp" class:lit={sim.s[i]} />
			<text x={x} y="207" class="bit">{sim.s[i] ? 1 : 0}</text>
			<text x={x} y="236" class="lbl">S{i}</text>
			<!-- carry into this stage -->
			<path d="M {x + 80} 128 H {x + 40}" stroke={sim.c[i] ? HOT : COLD} stroke-width="2.5" />
			<text x={x + 60} y="121" class="carry" class:hot={sim.c[i]}>c{i}={sim.c[i] ? 1 : 0}</text>
		{/each}
		<!-- carry out -->
		<path d="M {cx(3) - 40} 128 H 30" stroke={C4 ? HOT : COLD} stroke-width="2.5" />
		<text x="50" y="121" class="carry" class:hot={C4}>c4={C4 ? 1 : 0}</text>
	</svg>
	<div class="readout mono">
		<div>A = {str(a)} = {A} unsigned, {fmt(signed(A))} signed</div>
		<div>B = {str(b)} = {B} unsigned, {fmt(signed(B))} signed{#if sub}; inverted: {str(sim.be)}, plus carry-in c0 = 1{/if}</div>
		<div><b>S = {str(sim.s)}</b> = {S} unsigned, {fmt(signed(S))} signed</div>
	</div>
	<div class="verdicts">
		<div>
			<b>Unsigned:</b> A {sub ? '−' : '+'} B = {trueU}.
			{#if !sub}
				{#if C4}<span class="bad">Carry out c4 = 1: the true sum doesn't fit in 4 bits (overflow); S keeps only {trueU} − 16 = {S}.</span>{:else}<span class="ok">c4 = 0: S is correct.</span>{/if}
			{:else if C4}<span class="ok">c4 = 1 means no borrow: A ≥ B, and S is correct.</span>{:else}<span class="bad">c4 = 0 means a borrow: A is less than B, so the unsigned result wraps around to {S}.</span>{/if}
		</div>
		<div>
			<b>Signed:</b> A {sub ? '−' : '+'} B = {fmt(signed(A))} {sub ? '−' : '+'} ({fmt(signed(B))}) = {fmt(trueS)}.
			{#if V}<span class="bad">Overflow V = c3 ⊕ c4 = 1: {fmt(trueS)} is outside −8…+7, so S reads as {fmt(signed(S))}.</span>{:else}<span class="ok">V = c3 ⊕ c4 = 0: S is correct.</span>{/if}
		</div>
	</div>
</DemoFrame>

<style>
	.switch {
		cursor: pointer;
	}
	.switch rect {
		fill: #eef1f5;
		stroke: #2b3445;
		stroke-width: 1.5;
	}
	.switch rect.on {
		fill: #fde2e2;
		stroke: #e05d5d;
	}
	.switch:focus {
		outline: none;
	}
	.bit {
		font: 700 14px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
		pointer-events: none;
	}
	.lbl {
		font: 600 12px var(--font-ui);
		text-anchor: middle;
		fill: #6b7280;
	}
	.tiny {
		font: 700 9px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
	}
	.inv {
		fill: #fff;
		stroke: #7b61c9;
		stroke-width: 1.5;
	}
	.fa {
		fill: #f3f1ec;
		stroke: #2b3445;
		stroke-width: 2;
	}
	.fa-t {
		font: 700 15px var(--font-ui);
		text-anchor: middle;
		fill: #2b3445;
	}
	.carry {
		font: 600 11px var(--font-mono);
		text-anchor: middle;
		fill: #6b7280;
	}
	.carry.hot {
		fill: #e05d5d;
	}
	.lamp {
		fill: #f3f1ec;
		stroke: #2b3445;
		stroke-width: 1.5;
	}
	.lamp.lit {
		fill: #ffd166;
		stroke: #d4a017;
	}
	.readout {
		margin-top: 0.4rem;
		font-size: 0.85rem;
		line-height: 1.6;
	}
	.verdicts {
		margin-top: 0.4rem;
		line-height: 1.6;
	}
</style>
