<!--
	@component
	A conditional and its converse, inverse and contrapositive, side by side.
	Pick a scenario, click a row: matching colours mark the pairs that are equivalent.
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';

	const scenarios = [
		{ name: 'Squares', p: 'the shape is a square', q: 'the shape is a rectangle', P: 'it is a square', Q: 'it is a rectangle', nP: 'it is not a square', nQ: 'it is not a rectangle' },
		{ name: 'Late fee', p: 'you pay by the 5th', q: 'there is no late fee', P: 'you pay by the 5th', Q: 'there is no late fee', nP: "you don't pay by the 5th", nQ: 'there is a late fee' },
		{ name: 'Numbers', p: 'n is divisible by 4', q: 'n is even', P: 'n is divisible by 4', Q: 'n is even', nP: 'n is not divisible by 4', nQ: 'n is odd' },
		{ name: 'Rain', p: 'it rains', q: 'the ground is wet', P: 'it rains', Q: 'the ground is wet', nP: "it doesn't rain", nQ: 'the ground is dry' }
	];
	let k = $state(0);
	const s = $derived(scenarios[k]);
	let row = $state(2);

	const cols = $derived([
		{ name: 'Original', tex: 'P \\to Q', text: `If ${s.P}, then ${s.Q}.`, f: (/** @type {boolean} */ P, /** @type {boolean} */ Q) => !P || Q, color: '#3d7dd8' },
		{ name: 'Converse', tex: 'Q \\to P', text: `If ${s.Q}, then ${s.P}.`, f: (/** @type {boolean} */ P, /** @type {boolean} */ Q) => !Q || P, color: '#e07a5f' },
		{ name: 'Inverse', tex: '\\lnot P \\to \\lnot Q', text: `If ${s.nP}, then ${s.nQ}.`, f: (/** @type {boolean} */ P, /** @type {boolean} */ Q) => P || !Q, color: '#e07a5f' },
		{ name: 'Contrapositive', tex: '\\lnot Q \\to \\lnot P', text: `If ${s.nQ}, then ${s.nP}.`, f: (/** @type {boolean} */ P, /** @type {boolean} */ Q) => Q || !P, color: '#3d7dd8' }
	]);
	const rows = [
		[false, false],
		[false, true],
		[true, false],
		[true, true]
	];
</script>

<DemoFrame caption="Blue columns always agree with each other, and so do the orange ones. A conditional is equivalent to its contrapositive, never (in general) to its converse.">
	<div class="row">
		{#each scenarios as sc, i}
			<button class="chip" class:on={k === i} onclick={() => (k = i)}>{sc.name}</button>
		{/each}
	</div>
	<p class="muted">
		<Tex math="P" />: {s.p}. &nbsp; <Tex math="Q" />: {s.q}.
	</p>
	<div class="cards">
		{#each cols as c}
			<div class="card" style="--c: {c.color}">
				<div class="head"><b>{c.name}</b> <Tex math={c.tex} /></div>
				<div class="text">{c.text}</div>
				<div class="val" class:t={c.f(rows[row][0], rows[row][1])}>{c.f(rows[row][0], rows[row][1]) ? 'TRUE' : 'FALSE'} in the highlighted row</div>
			</div>
		{/each}
	</div>
	<table class="tt">
		<thead>
			<tr>
				<th>P</th><th>Q</th>
				{#each cols as c, i}<th class:sep={i === 0} style="color: {c.color}"><Tex math={c.tex} /></th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each rows as r, i}
				<tr class:current={row === i} onclick={() => (row = i)}>
					<td>{r[0] ? 1 : 0}</td><td>{r[1] ? 1 : 0}</td>
					{#each cols as c, j}<td class:sep={j === 0} class:one={c.f(r[0], r[1])}>{c.f(r[0], r[1]) ? 1 : 0}</td>{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</DemoFrame>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 0.5rem;
		margin: 0.5rem 0;
	}
	.card {
		border: 1.5px solid var(--c);
		border-radius: 10px;
		padding: 0.5rem 0.7rem;
		background: color-mix(in srgb, var(--c) 6%, white);
	}
	.head {
		display: flex;
		justify-content: space-between;
		color: var(--c);
	}
	.text {
		margin: 0.3rem 0;
	}
	.val {
		font-size: 0.8rem;
		font-weight: 700;
		color: #c0392b;
	}
	.val.t {
		color: #2f855a;
	}
	tr {
		cursor: pointer;
	}
</style>
