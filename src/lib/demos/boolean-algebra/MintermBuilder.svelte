<!--
	@component
	Click the output column of a truth table to define any Boolean function, and read off
	its minterm list, canonical sum of products, maxterm list and canonical product of sums.
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';
	import { minimize, sopTex } from './minimize.js';

	let { vars: initialVars = 3, ones: initialOnes = [1, 2, 3, 5] } = $props();

	let n = $state(initialVars);
	/** @type {boolean[]} */
	let out = $state(Array.from({ length: 16 }, (_, m) => initialOnes.includes(m)));

	const names = $derived(['A', 'B', 'C', 'D'].slice(0, n));
	const count = $derived(2 ** n);
	const bit = (/** @type {number} */ m, /** @type {number} */ k) => (m >> (n - 1 - k)) & 1;
	const minterm = (/** @type {number} */ m) => names.map((v, k) => (bit(m, k) ? v : `\\overline{${v}}`)).join('');
	const maxterm = (/** @type {number} */ m) => '(' + names.map((v, k) => (bit(m, k) ? `\\overline{${v}}` : v)).join(' + ') + ')';

	const ones = $derived([...Array(count).keys()].filter((m) => out[m]));
	const zeros = $derived([...Array(count).keys()].filter((m) => !out[m]));
	const sop = $derived(ones.length ? ones.map(minterm).join(' + ') : '0');
	const pos = $derived(zeros.length ? zeros.map(maxterm).join('') : '1');
	const minimal = $derived(sopTex(minimize(n, ones), names));

	/** @param {number} k */
	function setN(k) {
		n = k;
		out = Array(16).fill(false);
	}
</script>

<DemoFrame caption="Click an output (F) to flip it. Each 1 contributes its minterm to the SOP; each 0 contributes its maxterm to the POS.">
	<div class="row">
		{#each [2, 3, 4] as k}<button class="chip" class:on={n === k} onclick={() => setN(k)}>{k} variables</button>{/each}
		<button class="chip" onclick={() => (out = out.map((v) => !v))}>Complement F</button>
	</div>
	<div class="layout">
		<table class="tt">
			<thead>
				<tr>
					<th>row</th>
					{#each names as v}<th>{v}</th>{/each}
					<th class="sep">F</th>
					<th class="sep">minterm</th>
					<th>maxterm</th>
				</tr>
			</thead>
			<tbody>
				{#each Array(count) as _, m}
					<tr>
						<td class="muted">{m}</td>
						{#each names as _, k}<td>{bit(m, k)}</td>{/each}
						<td class="sep">
							<button class="outbit" class:one={out[m]} onclick={() => (out[m] = !out[m])} aria-label="Toggle output of row {m}">{out[m] ? 1 : 0}</button>
						</td>
						<td class="sep term" class:dim={!out[m]}><Tex math={`m_{${m}} = ${minterm(m)}`} /></td>
						<td class="term" class:dim={out[m]}><Tex math={`M_{${m}} = ${maxterm(m)}`} /></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="results">
		<div><span class="lbl">Minterm list</span> <Tex math={`F = \\textstyle\\sum m(${ones.join(', ')})`} /></div>
		<div><span class="lbl">Canonical SOP</span> <Tex math={`F = ${sop}`} /></div>
		<div><span class="lbl">Maxterm list</span> <Tex math={`F = \\textstyle\\prod M(${zeros.join(', ')})`} /></div>
		<div><span class="lbl">Canonical POS</span> <Tex math={`F = ${pos}`} /></div>
		<div class="minimal"><span class="lbl">Simplest SOP (preview of lesson 8)</span> <Tex math={`F = ${minimal}`} /></div>
	</div>
</DemoFrame>

<style>
	.layout {
		overflow-x: auto;
	}
	.outbit {
		width: 2rem;
		font: 700 0.95rem var(--font-mono);
		border: 1.5px solid var(--border-strong);
		border-radius: 6px;
		background: #f6f6f8;
		cursor: pointer;
	}
	.outbit.one {
		background: #fde2e2;
		border-color: #e05d5d;
		color: #c0392b;
	}
	.term {
		text-align: left !important;
		font-size: 0.85rem;
	}
	.dim {
		opacity: 0.25;
	}
	.results {
		display: grid;
		gap: 0.3rem;
		margin-top: 0.5rem;
		overflow-x: auto;
	}
	.lbl {
		display: inline-block;
		min-width: 9.5rem;
		font-weight: 600;
		color: var(--text-muted);
		font-size: 0.85rem;
	}
	.minimal {
		margin-top: 0.3rem;
		padding-top: 0.4rem;
		border-top: 1px dashed var(--border-strong);
	}
</style>
