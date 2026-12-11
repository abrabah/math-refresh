<!--
	@component
	Click bits to build a binary number and see it in decimal (unsigned and two's complement),
	hexadecimal and octal. Buttons add/subtract 1, invert and shift.
-->
<script>
	import { untrack } from 'svelte';
	import DemoFrame from './DemoFrame.svelte';

	let { bits = 8, start = 45, caption = 'Click a bit to flip it. Each bit is worth twice the one to its right.' } = $props();

	const n = untrack(() => bits);
	const size = 2 ** n;
	let value = $state(untrack(() => start) % size);
	let typed = $state('');

	const bitArr = $derived(Array.from({ length: n }, (_, i) => (value >> (n - 1 - i)) & 1));
	const signed = $derived(value >= size / 2 ? value - size : value);
	const hex = $derived(value.toString(16).toUpperCase().padStart(Math.ceil(n / 4), '0'));
	const oct = $derived(value.toString(8));
	const sum = $derived(
		bitArr
			.map((b, i) => (b ? 2 ** (n - 1 - i) : null))
			.filter((x) => x !== null)
			.join(' + ') || '0'
	);
	/** nibble groups for the hex view */
	const nibbles = $derived.by(() => {
		const s = bitArr.join('');
		const out = [];
		for (let i = s.length; i > 0; i -= 4) out.unshift(s.slice(Math.max(0, i - 4), i));
		return out;
	});

	/** @param {number} i */
	function flip(i) {
		value ^= 1 << (n - 1 - i);
	}
	const wrap = (/** @type {number} */ v) => ((v % size) + size) % size;

	let error = $state('');
	function setTyped() {
		const t = typed.trim().toLowerCase();
		let v = NaN;
		if (/^-?\d+$/.test(t)) v = parseInt(t, 10);
		else if (/^0x[0-9a-f]+$/.test(t)) v = parseInt(t.slice(2), 16);
		else if (/^0b[01]+$/.test(t)) v = parseInt(t.slice(2), 2);
		if (!Number.isFinite(v) || v < -size / 2 || v >= size) {
			error = `Type a whole number from ${-size / 2} to ${size - 1} (or 0x… / 0b…).`;
			return;
		}
		error = '';
		value = wrap(v);
	}
</script>

<DemoFrame {caption}>
	<div class="bits" style="grid-template-columns: repeat({n}, 1fr)">
		{#each bitArr as b, i}
			<div class="col">
				<span class="place">{2 ** (n - 1 - i)}</span>
				<button class="bit" class:on={b} class:sign={i === 0} onclick={() => flip(i)} aria-label="bit worth {2 ** (n - 1 - i)}">{b}</button>
				<span class="place muted">2<sup>{n - 1 - i}</sup></span>
			</div>
		{/each}
	</div>
	<div class="row center">
		<button class="chip" onclick={() => (value = wrap(value + 1))}>+1</button>
		<button class="chip" onclick={() => (value = wrap(value - 1))}>−1</button>
		<button class="chip" onclick={() => (value = wrap(~value))}>invert all</button>
		<button class="chip" onclick={() => (value = wrap(value << 1))}>shift left (×2)</button>
		<button class="chip" onclick={() => (value = value >> 1)}>shift right (÷2)</button>
		<button class="chip" onclick={() => (value = 0)}>clear</button>
	</div>
	<table class="out">
		<tbody>
			<tr><th>Unsigned decimal</th><td class="mono"><b>{value}</b> <span class="muted">= {sum}</span></td></tr>
			<tr><th>Two's complement</th><td class="mono"><b>{signed}</b> <span class="muted">{bitArr[0] ? `(sign bit set: ${value} − ${size})` : '(sign bit 0: same as unsigned)'}</span></td></tr>
			<tr><th>Hexadecimal</th><td class="mono"><b>0x{hex}</b> <span class="muted">groups of 4: {nibbles.join(' ')}</span></td></tr>
			<tr><th>Octal</th><td class="mono"><b>{oct}</b><sub>8</sub></td></tr>
		</tbody>
	</table>
	<form class="row center" onsubmit={(e) => (e.preventDefault(), setTyped())}>
		<label for="bc-in">Set to:</label>
		<input id="bc-in" class="expr small" bind:value={typed} placeholder="e.g. 200, -7, 0x3F, 0b1010" autocomplete="off" />
		<button class="chip" type="submit">Go</button>
	</form>
	{#if error}<p class="err center">{error}</p>{/if}
</DemoFrame>

<style>
	.bits {
		display: grid;
		gap: 0.3rem;
		max-width: 34rem;
		margin: 0 auto 0.4rem;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.place {
		font: 0.75rem var(--font-mono);
	}
	.bit {
		width: 100%;
		max-width: 3rem;
		aspect-ratio: 1;
		font: 700 1.3rem var(--font-mono);
		border: 2px solid var(--border-strong);
		border-radius: 8px;
		background: #f3f1ec;
		color: #8a94a6;
		cursor: pointer;
	}
	.bit.on {
		background: #fde2e2;
		border-color: #e05d5d;
		color: #c0392b;
	}
	.bit.sign {
		box-shadow: inset 0 -4px 0 #7b61c9;
	}
	.center {
		justify-content: center;
		text-align: center;
	}
	.out {
		margin: 0.5rem auto;
		border-collapse: collapse;
	}
	.out th {
		text-align: right;
		padding: 0.25rem 0.8rem 0.25rem 0;
		font-weight: 600;
		color: var(--text-muted);
		white-space: nowrap;
	}
	.out td {
		padding: 0.25rem 0;
	}
	input.small {
		flex: 0 1 14rem;
		min-width: 8rem;
	}
</style>
