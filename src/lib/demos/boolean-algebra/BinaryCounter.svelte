<!--
	@component
	A 4-bit synchronous counter. Each clock pulse adds (or subtracts) one; the waveforms show
	that bit Q0 toggles every pulse, Q1 every two pulses, and so on.
-->
<script>
	import DemoFrame from './DemoFrame.svelte';
	import Waveform from './Waveform.svelte';

	let count = $state(0);
	let up = $state(true);
	let decade = $state(false);
	let counts = $state([0]);

	function tick() {
		const mod = decade ? 10 : 16;
		count = up ? (count + 1) % mod : (count + mod - 1) % mod;
		counts = [...counts, count].slice(-17);
	}
	function reset() {
		count = 0;
		counts = [0];
	}
	function setDecade(/** @type {boolean} */ v) {
		decade = v;
		if (v && count > 9) reset();
	}

	// two half-steps per clock period: CLK high then low
	const clk = $derived(counts.flatMap((_, i) => (i === 0 ? [false, false] : [true, false])));
	const bit = (/** @type {number} */ k) => counts.flatMap((c) => [!!(c & (1 << k)), !!(c & (1 << k))]);
	const bits = $derived([3, 2, 1, 0].map((k) => !!(count & (1 << k))));
</script>

<DemoFrame caption="Press Clock to count. Each bit is one flip-flop; together they store a number from 0 to 15 (or 0 to 9 in decade mode).">
	<div class="row controls">
		<button class="btn primary small" onclick={tick}>Clock ⎍</button>
		<button class="chip" class:on={up} onclick={() => (up = true)}>Count up</button>
		<button class="chip" class:on={!up} onclick={() => (up = false)}>Count down</button>
		<button class="chip" class:on={!decade} onclick={() => setDecade(false)}>mod 16</button>
		<button class="chip" class:on={decade} onclick={() => setDecade(true)}>mod 10</button>
		<button class="btn small ghost" onclick={reset}>Reset</button>
	</div>
	<div class="ffs">
		{#each bits as b, i}
			<div class="ff" class:on={b}>
				<div class="lbl">Q{3 - i}</div>
				<div class="val">{b ? 1 : 0}</div>
				<div class="lbl">weight {2 ** (3 - i)}</div>
			</div>
		{/each}
		<div class="eq">= <b>{count}</b></div>
	</div>
	<Waveform
		steps={34}
		step={14}
		signals={[
			{ name: 'CLK', values: clk, color: '#2b3445' },
			{ name: 'Q0', values: bit(0), color: '#e05d5d' },
			{ name: 'Q1', values: bit(1), color: '#f4a261' },
			{ name: 'Q2', values: bit(2), color: '#2a9d8f' },
			{ name: 'Q3', values: bit(3), color: '#7b61c9' }
		]}
	/>
</DemoFrame>

<style>
	.controls {
		justify-content: center;
	}
	.ffs {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 0.5rem;
		margin: 0.6rem 0;
	}
	.ff {
		width: 4.5rem;
		text-align: center;
		border: 2px solid var(--border-strong);
		border-radius: 10px;
		padding: 0.3rem 0;
		background: #f6f6f8;
	}
	.ff.on {
		border-color: #e05d5d;
		background: #fde2e2;
	}
	.val {
		font: 700 1.6rem var(--font-mono);
	}
	.lbl {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	.eq {
		font: 1.6rem var(--font-mono);
		margin-left: 0.6rem;
	}
</style>
