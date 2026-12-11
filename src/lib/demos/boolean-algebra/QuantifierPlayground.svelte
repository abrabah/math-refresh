<!--
	@component
	Quantifiers over a small domain of whole numbers. Choose predicates P and Q, click numbers
	to add or remove them from the domain, and see which quantified statements are true,
	with a witness or counterexample highlighted.
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';

	const isPrime = (/** @type {number} */ n) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d !== 0);
	const preds = [
		{ name: 'is even', f: (/** @type {number} */ n) => n % 2 === 0 },
		{ name: 'is odd', f: (/** @type {number} */ n) => n % 2 === 1 },
		{ name: 'is prime', f: isPrime },
		{ name: 'is a perfect square', f: (/** @type {number} */ n) => Number.isInteger(Math.sqrt(n)) },
		{ name: 'is a multiple of 3', f: (/** @type {number} */ n) => n % 3 === 0 },
		{ name: 'is greater than 5', f: (/** @type {number} */ n) => n > 5 },
		{ name: 'is less than 20', f: (/** @type {number} */ n) => n < 20 }
	];

	let pi = $state(2);
	let qi = $state(1);
	let domain = $state([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
	const all = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
	const P = $derived(preds[pi].f);
	const Q = $derived(preds[qi].f);

	/** @param {number} n */
	function toggle(n) {
		domain = domain.includes(n) ? domain.filter((x) => x !== n) : [...domain, n].sort((a, b) => a - b);
	}

	const statements = $derived([
		{
			tex: '\\forall x\\;P(x)',
			text: `Every x ${preds[pi].name}.`,
			bad: domain.filter((x) => !P(x)),
			kind: 'forall'
		},
		{
			tex: '\\exists x\\;P(x)',
			text: `Some x ${preds[pi].name}.`,
			good: domain.filter((x) => P(x)),
			kind: 'exists'
		},
		{
			tex: '\\forall x\\;\\big(P(x) \\to Q(x)\\big)',
			text: `Every x that ${preds[pi].name} also ${preds[qi].name}.`,
			bad: domain.filter((x) => P(x) && !Q(x)),
			kind: 'forall'
		},
		{
			tex: '\\exists x\\;\\big(P(x) \\land Q(x)\\big)',
			text: `Some x ${preds[pi].name} and ${preds[qi].name}.`,
			good: domain.filter((x) => P(x) && Q(x)),
			kind: 'exists'
		}
	]);
	let sel = $state(0);
	const marked = $derived(new Set(statements[sel].kind === 'forall' ? statements[sel].bad : statements[sel].good));
	const truth = (/** @type {any} */ s) => (s.kind === 'forall' ? s.bad.length === 0 : s.good.length > 0);
</script>

<DemoFrame caption="Click a number to remove it from (or return it to) the domain. Click a statement to see its counterexamples (red) or witnesses (green).">
	<div class="row">
		<span><b>P(x):</b> x</span>
		<select bind:value={pi}>{#each preds as p, i}<option value={i}>{p.name}</option>{/each}</select>
		<span><b>Q(x):</b> x</span>
		<select bind:value={qi}>{#each preds as p, i}<option value={i}>{p.name}</option>{/each}</select>
	</div>
	<div class="tiles">
		{#each all as n}
			<button
				class="tile"
				class:out={!domain.includes(n)}
				class:p={domain.includes(n) && P(n)}
				class:mark-bad={statements[sel].kind === 'forall' && marked.has(n)}
				class:mark-good={statements[sel].kind === 'exists' && marked.has(n)}
				onclick={() => toggle(n)}
			>
				{n}
				<small>{P(n) ? 'P' : ''}{Q(n) ? ' Q' : ''}</small>
			</button>
		{/each}
	</div>
	<p class="muted small">Domain: {domain.length ? domain.join(', ') : '(empty)'}. Shaded tiles satisfy P.</p>
	<div class="stmts">
		{#each statements as s, i}
			<button class="stmt" class:sel={sel === i} onclick={() => (sel = i)}>
				<span class="tex"><Tex math={s.tex} /></span>
				<span class="text">{s.text}</span>
				<span class="val" class:t={truth(s)}>{truth(s) ? 'TRUE' : 'FALSE'}</span>
				<span class="why muted">
					{#if s.kind === 'forall'}
						{s.bad.length ? `counterexample${s.bad.length > 1 ? 's' : ''}: ${s.bad.join(', ')}` : domain.length ? 'no counterexample' : 'vacuously true: the domain is empty'}
					{:else}
						{s.good.length ? `witness${s.good.length > 1 ? 'es' : ''}: ${s.good.join(', ')}` : 'no witness'}
					{/if}
				</span>
			</button>
		{/each}
	</div>
</DemoFrame>

<style>
	select {
		font: inherit;
		padding: 0.2rem 0.4rem;
		border-radius: 6px;
		border: 1.5px solid var(--border-strong);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 0.35rem;
		margin: 0.6rem 0 0.3rem;
	}
	.tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.35rem 0;
		font: 700 1.05rem var(--font-mono);
		border: 2px solid var(--border-strong);
		border-radius: 8px;
		background: white;
		cursor: pointer;
	}
	.tile small {
		font: 0.65rem var(--font-ui);
		color: var(--text-muted);
		min-height: 0.8rem;
	}
	.tile.p {
		background: #dbe8fa;
	}
	.tile.out {
		opacity: 0.3;
		border-style: dashed;
	}
	.tile.mark-bad {
		border-color: #c0392b;
		box-shadow: 0 0 0 2px #f5b7b1;
	}
	.tile.mark-good {
		border-color: #2f855a;
		box-shadow: 0 0 0 2px #b7e1c8;
	}
	.small {
		font-size: 0.8rem;
		margin: 0;
	}
	.stmts {
		display: grid;
		gap: 0.35rem;
		margin-top: 0.5rem;
	}
	.stmt {
		display: grid;
		grid-template-columns: 11rem 1fr 4rem;
		align-items: center;
		gap: 0.2rem 0.6rem;
		text-align: left;
		font: inherit;
		padding: 0.4rem 0.6rem;
		border: 1.5px solid var(--border);
		border-radius: 8px;
		background: white;
		cursor: pointer;
	}
	.stmt.sel {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.val {
		font-weight: 700;
		color: #c0392b;
		text-align: right;
	}
	.val.t {
		color: #2f855a;
	}
	.why {
		grid-column: 2 / 4;
		font-size: 0.8rem;
	}
	@media (max-width: 560px) {
		.stmt {
			grid-template-columns: 1fr 4rem;
		}
		.text {
			grid-column: 1 / 3;
		}
	}
</style>
