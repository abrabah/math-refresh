<!--
	@component
	Pick a gate, toggle its inputs, and see its symbol, output, expression and truth table.
-->
<script>
	import { untrack } from 'svelte';
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';
	import GateShape from './GateShape.svelte';
	import { GATE_FN, inputPinOffsets, HOT, COLD } from './gates.js';

	let { initial = 'AND' } = $props();

	const types = ['NOT', 'AND', 'OR', 'NAND', 'NOR', 'XOR', 'XNOR'];
	const info = /** @type {Record<string, { tex: string, words: string }>} */ ({
		NOT: { tex: 'Y = \\overline{A}', words: 'Output is the opposite of the input (an inverter).' },
		AND: { tex: 'Y = A \\cdot B', words: 'Output is 1 only when every input is 1.' },
		OR: { tex: 'Y = A + B', words: 'Output is 1 when at least one input is 1.' },
		NAND: { tex: 'Y = \\overline{A \\cdot B}', words: 'NOT-AND: output is 0 only when every input is 1.' },
		NOR: { tex: 'Y = \\overline{A + B}', words: 'NOT-OR: output is 1 only when every input is 0.' },
		XOR: { tex: 'Y = A \\oplus B', words: 'Output is 1 when an odd number of inputs are 1 (for two inputs: when they differ).' },
		XNOR: { tex: 'Y = \\overline{A \\oplus B}', words: 'Output is 1 when an even number of inputs are 1 (for two inputs: when they are equal).' }
	});

	let type = $state(untrack(() => initial));
	let three = $state(false);
	let ins = $state([false, false, false]);

	const n = $derived(type === 'NOT' ? 1 : three ? 3 : 2);
	const names = ['A', 'B', 'C'];
	const cur = $derived(ins.slice(0, n));
	const out = $derived(GATE_FN[type](cur));
	const pins = $derived(inputPinOffsets(n));
	const rows = $derived.by(() => {
		const r = [];
		for (let i = 0; i < 2 ** n; i++) {
			const bits = Array.from({ length: n }, (_, k) => !!(i & (1 << (n - 1 - k))));
			r.push({ bits, y: GATE_FN[type](bits) });
		}
		return r;
	});
	const texFor = $derived.by(() => {
		if (n !== 3) return info[type].tex;
		const join = { AND: 'A \\cdot B \\cdot C', OR: 'A + B + C', XOR: 'A \\oplus B \\oplus C' };
		const t = type.replace(/^N|^XN/, (m) => (m === 'XN' ? 'X' : ''));
		const body = join[/** @type {keyof typeof join} */ (t)];
		return type.startsWith('N') || type === 'XNOR' ? `Y = \\overline{${body}}` : `Y = ${body}`;
	});
	const S = 2.2;
</script>

<DemoFrame caption="Choose a gate and click the input switches (or a table row). Red wires carry 1, grey wires carry 0.">
	<div class="row">
		{#each types as t}
			<button class="chip" class:on={type === t} onclick={() => (type = t)}>{t}</button>
		{/each}
		{#if type !== 'NOT'}
			<label class="three"><input type="checkbox" bind:checked={three} /> 3 inputs</label>
		{/if}
	</div>
	<svg viewBox="0 0 360 150" width="360" role="img" aria-label="{type} gate">
		{#each pins as dy, i}
			<path d="M 60 {75 + (i - (n - 1) / 2) * 38} H 95 V {75 + dy * S} H {180 - 25 * S}" fill="none" stroke={cur[i] ? HOT : COLD} stroke-width="3" />
			<g
				class="switch"
				role="button"
				tabindex="0"
				aria-label="Toggle {names[i]}"
				onclick={() => (ins[i] = !ins[i])}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), (ins[i] = !ins[i]))}
			>
				<rect x="28" y={75 + (i - (n - 1) / 2) * 38 - 13} width="32" height="26" rx="6" class:on={cur[i]} />
				<text x="44" y={75 + (i - (n - 1) / 2) * 38 + 5} class="bit">{cur[i] ? 1 : 0}</text>
				<text x="20" y={75 + (i - (n - 1) / 2) * 38 + 5} class="name" text-anchor="end">{names[i]}</text>
			</g>
		{/each}
		<GateShape {type} x={180} y={75} inputs={n} inValues={cur} {out} scale={S} />
		<line x1={180 + 28 * S} y1="75" x2="290" y2="75" stroke={out ? HOT : COLD} stroke-width="3" />
		<circle cx="303" cy="75" r="14" class="lamp" class:lit={out} />
		<text x="303" y="80" class="bit">{out ? 1 : 0}</text>
		<text x="323" y="80" class="name">Y</text>
	</svg>
	<p class="center"><Tex math={texFor} /> <span class="muted">— {info[type].words}</span></p>
	<table class="tt">
		<thead>
			<tr>
				{#each names.slice(0, n) as v}<th>{v}</th>{/each}
				<th class="sep">Y</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as r}
				<tr class:current={r.bits.every((b, k) => b === cur[k])} onclick={() => r.bits.forEach((b, k) => (ins[k] = b))}>
					{#each r.bits as b}<td>{b ? 1 : 0}</td>{/each}
					<td class="sep" class:one={r.y}>{r.y ? 1 : 0}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</DemoFrame>

<style>
	.three {
		margin-left: auto;
		font-size: 0.85rem;
	}
	.center {
		text-align: center;
		margin: 0.3rem 0;
	}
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
		font: 700 15px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
		pointer-events: none;
	}
	.name {
		font: 700 16px var(--font-ui);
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
		filter: drop-shadow(0 0 6px #ffd166);
	}
	tr {
		cursor: pointer;
	}
</style>
