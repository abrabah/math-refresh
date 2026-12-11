<!--
	@component
	A small logic-circuit simulator. Click the input switches; wires carrying 1 turn red and
	the output lamps light up. Optionally shows the circuit's full truth table.

	circuit = {
		width, height,
		inputs:  [{ id: 'A', x, y, label? }],
		gates:   [{ id: 'g1', type: 'AND', x, y, in: ['A', 'B'], via?: [x1, x2], label? }],
		outputs: [{ id: 'S', x, y, from: 'g1', label?, via? }]
	}
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';
	import GateShape from './GateShape.svelte';
	import { GATE_FN, inputPinOffsets, PIN_IN_X, PIN_OUT_X, HOT, COLD } from './gates.js';

	let { circuit, table = true, caption = '', exprs = [], title = '' } = $props();

	/** @type {Record<string, boolean>} */
	let inVals = $state({});

	/** @param {Record<string, boolean>} ins */
	function evaluate(ins) {
		/** @type {Record<string, boolean>} */
		const v = { ...ins };
		for (const g of circuit.gates) v[g.id] = false;
		for (let pass = 0; pass < 30; pass++) {
			let changed = false;
			for (const g of circuit.gates) {
				const nv = GATE_FN[g.type](g.in.map((/** @type {string} */ s) => !!v[s]));
				if (nv !== v[g.id]) {
					v[g.id] = nv;
					changed = true;
				}
			}
			if (!changed) break;
		}
		return v;
	}

	const values = $derived(evaluate(inVals));

	/** @param {string} id */
	function sourcePoint(id) {
		const inp = circuit.inputs.find((/** @type {any} */ i) => i.id === id);
		if (inp) return [inp.x + 16, inp.y];
		const g = circuit.gates.find((/** @type {any} */ g) => g.id === id);
		return [g.x + PIN_OUT_X, g.y];
	}

	const fanout = $derived.by(() => {
		/** @type {Record<string, number>} */
		const f = {};
		for (const g of circuit.gates) for (const s of g.in) f[s] = (f[s] ?? 0) + 1;
		for (const o of circuit.outputs) f[o.from] = (f[o.from] ?? 0) + 1;
		return f;
	});

	/** @param {string} src @param {number} dx @param {number} dy @param {number | null | undefined} via */
	function wire(src, dx, dy, via) {
		const [sx, sy] = sourcePoint(src);
		if (Math.abs(sy - dy) < 0.5) return { d: `M ${sx} ${sy} H ${dx}`, dot: null, src };
		const mx = via ?? (sx + dx) / 2;
		return { d: `M ${sx} ${sy} H ${mx} V ${dy} H ${dx}`, dot: fanout[src] > 1 ? [mx, sy] : null, src };
	}

	const wires = $derived.by(() => {
		const list = [];
		for (const g of circuit.gates) {
			const pins = inputPinOffsets(g.in.length);
			g.in.forEach((/** @type {string} */ s, /** @type {number} */ i) => list.push(wire(s, g.x + PIN_IN_X, g.y + pins[i], g.via?.[i])));
		}
		for (const o of circuit.outputs) list.push(wire(o.from, o.x - 11, o.y, o.via));
		return list;
	});

	const inputIds = $derived(circuit.inputs.map((/** @type {any} */ i) => i.id));
	const rows = $derived.by(() => {
		const n = inputIds.length;
		const out = [];
		for (let r = 0; r < 2 ** n; r++) {
			/** @type {Record<string, boolean>} */
			const env = {};
			inputIds.forEach((/** @type {string} */ id, /** @type {number} */ k) => (env[id] = !!(r & (1 << (n - 1 - k)))));
			out.push({ env, v: evaluate(env) });
		}
		return out;
	});
	const isCurrent = (/** @type {Record<string, boolean>} */ env) => inputIds.every((/** @type {string} */ id) => !!inVals[id] === env[id]);

	/** @param {string} id */
	function toggle(id) {
		inVals[id] = !inVals[id];
	}
</script>

<DemoFrame {caption}>
	{#if title}<div class="title">{title}</div>{/if}
	<svg viewBox="0 0 {circuit.width} {circuit.height}" width={circuit.width} role="img" aria-label="Logic circuit">
		{#each wires as w}
			<path d={w.d} fill="none" stroke={values[w.src] ? HOT : COLD} stroke-width="2.5" stroke-linejoin="round" />
			{#if w.dot}<circle cx={w.dot[0]} cy={w.dot[1]} r="3.5" fill={values[w.src] ? HOT : COLD} />{/if}
		{/each}
		{#each circuit.gates as g}
			<GateShape
				type={g.type}
				x={g.x}
				y={g.y}
				inputs={g.in.length}
				inValues={g.in.map((/** @type {string} */ s) => values[s])}
				out={values[g.id]}
				label={g.label ?? ''}
			/>
		{/each}
		{#each circuit.inputs as inp}
			<g
				class="switch"
				role="button"
				tabindex="0"
				aria-label="Toggle input {inp.label ?? inp.id}"
				onclick={() => toggle(inp.id)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), toggle(inp.id))}
			>
				<line x1={inp.x + 14} y1={inp.y} x2={inp.x + 16} y2={inp.y} stroke={values[inp.id] ? HOT : COLD} stroke-width="2.5" />
				<rect x={inp.x - 14} y={inp.y - 12} width="28" height="24" rx="6" class:on={values[inp.id]} />
				<text x={inp.x} y={inp.y + 5} class="bit">{values[inp.id] ? 1 : 0}</text>
				<text x={inp.x - 20} y={inp.y + 5} class="name" text-anchor="end">{inp.label ?? inp.id}</text>
			</g>
		{/each}
		{#each circuit.outputs as o}
			<circle cx={o.x} cy={o.y} r="11" class="lamp" class:lit={values[o.from]} />
			<text x={o.x} y={o.y + 4.5} class="bit small">{values[o.from] ? 1 : 0}</text>
			<text x={o.x + 17} y={o.y + 5} class="name">{o.label ?? o.id}</text>
		{/each}
	</svg>
	{#if exprs.length}
		<div class="exprs">
			{#each exprs as e}<Tex math={e} />{/each}
		</div>
	{/if}
	{#if table}
		<table class="tt">
			<thead>
				<tr>
					{#each circuit.inputs as inp}<th>{inp.label ?? inp.id}</th>{/each}
					{#each circuit.outputs as o, k}<th class:sep={k === 0}>{o.label ?? o.id}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each rows as row}
					<tr class:current={isCurrent(row.env)} onclick={() => (inVals = { ...row.env })}>
						{#each inputIds as id}<td>{row.env[id] ? 1 : 0}</td>{/each}
						{#each circuit.outputs as o, k}<td class:sep={k === 0} class:one={row.v[o.from]}>{row.v[o.from] ? 1 : 0}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="muted hint">Click a switch, or a row of the table, to set the inputs.</p>
	{/if}
</DemoFrame>

<style>
	.title {
		font-weight: 700;
		text-align: center;
		margin-bottom: 0.3rem;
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
	.switch:focus rect {
		stroke-width: 3;
	}
	.bit {
		font: 700 14px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
		pointer-events: none;
	}
	.bit.small {
		font-size: 11px;
	}
	.name {
		font: 700 14px var(--font-ui);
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
	.exprs {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		justify-content: center;
		margin-top: 0.4rem;
	}
	tr {
		cursor: pointer;
	}
	.hint {
		text-align: center;
		font-size: 0.8rem;
		margin: 0.2rem 0 0;
	}
</style>
