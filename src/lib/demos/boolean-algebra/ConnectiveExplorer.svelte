<!--
	@component
	Flip the truth values of two statements P and Q and watch every connective respond.
-->
<script>
	import { Tex } from '#components';
	import DemoFrame from './DemoFrame.svelte';

	let { p = 'It is raining', q = 'I take an umbrella' } = $props();

	let P = $state(true);
	let Q = $state(false);

	const rows = $derived([
		{ tex: '\\lnot P', name: 'NOT P', value: !P, read: `It is not the case that ${p.toLowerCase()}` },
		{ tex: 'P \\land Q', name: 'P AND Q', value: P && Q, read: `${p}, and ${q.toLowerCase()}` },
		{ tex: 'P \\lor Q', name: 'P OR Q', value: P || Q, read: `${p}, or ${q.toLowerCase()} (or both)` },
		{ tex: 'P \\oplus Q', name: 'P XOR Q', value: P !== Q, read: `Either ${p.toLowerCase()} or ${q.toLowerCase()}, but not both` },
		{ tex: 'P \\to Q', name: 'IF P THEN Q', value: !P || Q, read: `If ${p.toLowerCase()}, then ${q.toLowerCase()}` },
		{ tex: 'P \\leftrightarrow Q', name: 'P IFF Q', value: P === Q, read: `${p} if and only if ${q.toLowerCase()}` }
	]);
</script>

<DemoFrame caption="Click P or Q to flip it. Each connective builds a new statement whose truth depends only on the truth of P and Q.">
	<div class="atoms">
		<button class="atom" class:on={P} onclick={() => (P = !P)}>
			<span class="var">P</span>
			<span class="txt">{p}</span>
			<span class="val">{P ? 'TRUE' : 'FALSE'}</span>
		</button>
		<button class="atom" class:on={Q} onclick={() => (Q = !Q)}>
			<span class="var">Q</span>
			<span class="txt">{q}</span>
			<span class="val">{Q ? 'TRUE' : 'FALSE'}</span>
		</button>
	</div>
	<table class="conn">
		<tbody>
			{#each rows as r}
				<tr>
					<td class="sym"><Tex math={r.tex} /></td>
					<td class="read">{r.read}</td>
					<td><span class="pill" class:t={r.value}>{r.value ? 'T' : 'F'}</span></td>
				</tr>
			{/each}
		</tbody>
	</table>
</DemoFrame>

<style>
	.atoms {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.7rem;
		margin-bottom: 0.7rem;
	}
	.atom {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		padding: 0.6rem;
		border-radius: 10px;
		border: 2px solid var(--border-strong);
		background: #f6f6f8;
		cursor: pointer;
		font: inherit;
	}
	.atom.on {
		border-color: #2a9d8f;
		background: #e3f4f1;
	}
	.var {
		font: 700 1.2rem var(--font-mono);
	}
	.txt {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	.val {
		font-weight: 700;
		letter-spacing: 0.05em;
	}
	.atom.on .val {
		color: #2a9d8f;
	}
	.conn {
		width: 100%;
		border-collapse: collapse;
	}
	.conn td {
		padding: 0.35rem 0.5rem;
		border-bottom: 1px solid var(--border);
	}
	.sym {
		width: 6.5rem;
		white-space: nowrap;
	}
	.read {
		color: var(--text);
	}
	.pill {
		display: inline-block;
		width: 1.8rem;
		text-align: center;
		border-radius: 6px;
		font-weight: 700;
		background: #eee;
		color: #888;
	}
	.pill.t {
		background: #2a9d8f;
		color: white;
	}
</style>
