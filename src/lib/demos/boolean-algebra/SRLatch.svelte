<!--
	@component
	An SR latch made from two cross-coupled NOR gates. Toggle S and R and watch Q remember
	its value when both inputs return to 0.
-->
<script>
	import DemoFrame from './DemoFrame.svelte';
	import GateShape from './GateShape.svelte';
	import Waveform from './Waveform.svelte';
	import { HOT, COLD } from './gates.js';

	let S = $state(false);
	let R = $state(false);
	let q = $state(false);
	/** @type {{ S: boolean, R: boolean, Q: boolean, Qb: boolean }[]} */
	let history = $state([{ S: false, R: false, Q: false, Qb: true }]);

	const invalid = $derived(S && R);
	const Q = $derived(invalid ? false : q);
	const Qb = $derived(invalid ? false : !q);

	function update() {
		if (S && !R) q = true;
		else if (R && !S) q = false;
		history = [...history, { S, R, Q: S && R ? false : q, Qb: S && R ? false : !q }].slice(-20);
	}
	const toggleS = () => ((S = !S), update());
	const toggleR = () => ((R = !R), update());

	const mode = $derived(invalid ? 'forbidden' : S ? 'set' : R ? 'reset' : 'hold');
</script>

<DemoFrame caption="Toggle S (set) and R (reset). With S = R = 0 the latch holds whatever it last stored.">
	<svg viewBox="0 0 440 240" width="440" role="img" aria-label="SR latch from two NOR gates">
		<!-- inputs -->
		<path d="M 76 60 H 195" stroke={R ? HOT : COLD} stroke-width="2.5" fill="none" />
		<path d="M 76 180 H 195" stroke={S ? HOT : COLD} stroke-width="2.5" fill="none" />
		<!-- outputs -->
		<path d="M 248 70 H 368" stroke={Q ? HOT : COLD} stroke-width="2.5" fill="none" />
		<path d="M 248 170 H 368" stroke={Qb ? HOT : COLD} stroke-width="2.5" fill="none" />
		<!-- feedback: Q to lower gate, Q' to upper gate -->
		<path d="M 290 70 V 112 H 175 V 160 H 195" stroke={Q ? HOT : COLD} stroke-width="2.5" fill="none" />
		<path d="M 310 170 V 132 H 160 V 80 H 195" stroke={Qb ? HOT : COLD} stroke-width="2.5" fill="none" />
		<circle cx="290" cy="70" r="3.5" fill={Q ? HOT : COLD} />
		<circle cx="310" cy="170" r="3.5" fill={Qb ? HOT : COLD} />
		<GateShape type="NOR" x={220} y={70} inValues={[R, Qb]} out={Q} />
		<GateShape type="NOR" x={220} y={170} inValues={[Q, S]} out={Qb} />
		{#each [{ n: 'R', y: 60, v: R, f: toggleR }, { n: 'S', y: 180, v: S, f: toggleS }] as inp}
			<g
				class="switch"
				role="button"
				tabindex="0"
				aria-label="Toggle {inp.n}"
				onclick={inp.f}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inp.f())}
			>
				<rect x="46" y={inp.y - 13} width="30" height="26" rx="6" class:on={inp.v} />
				<text x="61" y={inp.y + 5} class="bit">{inp.v ? 1 : 0}</text>
				<text x="38" y={inp.y + 5} class="name" text-anchor="end">{inp.n}</text>
			</g>
		{/each}
		{#each [{ n: 'Q', y: 70, v: Q }, { n: 'Q', y: 170, v: Qb, bar: true }] as o}
			<circle cx="380" cy={o.y} r="12" class="lamp" class:lit={o.v} />
			<text x="380" y={o.y + 5} class="bit">{o.v ? 1 : 0}</text>
			<text x="398" y={o.y + 5} class="name" text-decoration={o.bar ? 'overline' : undefined}>{o.n}</text>
		{/each}
	</svg>
	<p class="status" class:warn={invalid}>
		{#if mode === 'set'}<b>Set</b> (S = 1): Q is forced to 1.
		{:else if mode === 'reset'}<b>Reset</b> (R = 1): Q is forced to 0.
		{:else if mode === 'hold'}<b>Hold</b> (S = R = 0): the feedback loop keeps Q = {q ? 1 : 0}. This is memory!
		{:else}<b>Forbidden</b> (S = R = 1): both outputs are 0, so Q̄ is no longer the complement of Q. If S and R drop to 0 at the same instant, the final state is unpredictable.{/if}
	</p>
	<Waveform
		steps={20}
		signals={[
			{ name: 'S', values: history.map((h) => h.S), color: '#7b61c9' },
			{ name: 'R', values: history.map((h) => h.R), color: '#f4a261' },
			{ name: 'Q', values: history.map((h) => h.Q), color: '#e05d5d' }
		]}
		label="each step = one change of S or R →"
	/>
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
	.name {
		font: 700 15px var(--font-ui);
		fill: #2b3445;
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
	.status {
		text-align: center;
		margin: 0.3rem 0;
	}
	.status.warn {
		color: var(--danger);
	}
</style>
