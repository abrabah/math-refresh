<!--
	@component
	Gated D latch versus edge-triggered D flip-flop, side by side. Change D and the clock
	and compare the waveforms: the latch is transparent while CLK = 1, the flip-flop only
	samples D at the rising edge of CLK.
-->
<script>
	import DemoFrame from './DemoFrame.svelte';
	import Waveform from './Waveform.svelte';

	let D = $state(false);
	let CLK = $state(false);
	let ql = $state(false);
	let qf = $state(false);
	/** @type {{ clk: boolean, d: boolean, ql: boolean, qf: boolean }[]} */
	let history = $state([{ clk: false, d: false, ql: false, qf: false }]);
	let lastEvent = $state('');

	/** @param {boolean} newD @param {boolean} newClk */
	function step(newD, newClk) {
		const rising = !CLK && newClk;
		D = newD;
		CLK = newClk;
		if (CLK) ql = D;
		if (rising) {
			qf = D;
			lastEvent = `Rising edge: the flip-flop captured D = ${D ? 1 : 0}.`;
		} else if (CLK) lastEvent = 'CLK is high: the latch is transparent, so its Q follows D. The flip-flop ignores D.';
		else lastEvent = 'CLK is low: both hold their stored values.';
		history = [...history, { clk: CLK, d: D, ql, qf }].slice(-24);
	}
	function pulse() {
		step(D, true);
		step(D, false);
	}
	function reset() {
		D = false;
		CLK = false;
		ql = false;
		qf = false;
		lastEvent = '';
		history = [{ clk: false, d: false, ql: false, qf: false }];
	}
</script>

<DemoFrame caption="Each button press is one time step. Try: set CLK = 1, then toggle D a few times. The latch copies every change; the flip-flop doesn't.">
	<div class="row controls">
		<button class="btn small" class:primary={D} onclick={() => step(!D, CLK)}>D = {D ? 1 : 0} (toggle)</button>
		<button class="btn small" class:primary={CLK} onclick={() => step(D, !CLK)}>CLK = {CLK ? 1 : 0} (toggle)</button>
		<button class="btn small" onclick={pulse}>Clock pulse ⎍</button>
		<button class="btn small ghost" onclick={reset}>Reset</button>
	</div>
	<div class="boxes">
		<div class="box">
			<div class="title">Gated D latch</div>
			<div class="muted small">level-sensitive: Q = D while CLK = 1</div>
			<div class="q" class:on={ql}>Q = {ql ? 1 : 0}</div>
		</div>
		<div class="box">
			<div class="title">D flip-flop</div>
			<div class="muted small">edge-triggered: Q = D at each rising edge ↑</div>
			<div class="q" class:on={qf}>Q = {qf ? 1 : 0}</div>
		</div>
	</div>
	{#if lastEvent}<p class="event">{lastEvent}</p>{/if}
	<Waveform
		steps={24}
		step={22}
		signals={[
			{ name: 'CLK', values: history.map((h) => h.clk), color: '#2b3445' },
			{ name: 'D', values: history.map((h) => h.d), color: '#7b61c9' },
			{ name: 'Q latch', values: history.map((h) => h.ql), color: '#f4a261' },
			{ name: 'Q flip', values: history.map((h) => h.qf), color: '#e05d5d' }
		]}
	/>
</DemoFrame>

<style>
	.controls {
		justify-content: center;
	}
	.boxes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.6rem;
		margin: 0.5rem 0;
	}
	.box {
		border: 1.5px solid var(--border-strong);
		border-radius: 10px;
		padding: 0.5rem;
		text-align: center;
	}
	.title {
		font-weight: 700;
	}
	.small {
		font-size: 0.8rem;
	}
	.q {
		margin-top: 0.3rem;
		font: 700 1.2rem var(--font-mono);
		display: inline-block;
		padding: 0.1rem 0.7rem;
		border-radius: 8px;
		background: #f3f1ec;
	}
	.q.on {
		background: #ffd166;
	}
	.event {
		text-align: center;
		margin: 0.2rem 0;
		font-size: 0.88rem;
	}
</style>
