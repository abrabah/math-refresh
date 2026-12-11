<!--
	@component
	Type a Boolean expression (and optionally a second one): see its full truth table,
	whether it is a tautology / contradiction, and whether the two are equivalent.
	Variables are single letters.
-->
<script>
	import { compileBoolean } from '#lib/utils/boolean.js';
	import DemoFrame from './DemoFrame.svelte';

	let { expr = "A'B + AB'", compare = undefined, caption = '' } = $props();

	let f = $state(expr);
	let g = $state(compare ?? '');
	const comparing = compare !== undefined;

	const KEYWORDS = new Set(['and', 'or', 'not', 'xor', 'true', 'false']);
	/** @param {string} s */
	function lettersIn(s) {
		const words = s.match(/[A-Za-z_][A-Za-z_0-9]*/g) ?? [];
		const out = new Set();
		for (const w of words) if (!KEYWORDS.has(w.toLowerCase())) for (const ch of w) if (/[A-Za-z]/.test(ch)) out.add(ch);
		return [...out];
	}

	const result = $derived.by(() => {
		const vars = [...new Set([...lettersIn(f), ...(comparing ? lettersIn(g) : [])])].sort();
		if (vars.length > 5) return { error: 'Use at most 5 variables.' };
		/** @type {any} */
		let F, G;
		try {
			F = compileBoolean(f || '0', vars);
		} catch (e) {
			return { error: `F: ${/** @type {Error} */ (e).message}` };
		}
		if (comparing) {
			try {
				G = compileBoolean(g || '0', vars);
			} catch (e) {
				return { error: `G: ${/** @type {Error} */ (e).message}` };
			}
		}
		const rows = [];
		for (let i = 0; i < 2 ** vars.length; i++) {
			/** @type {Record<string, boolean>} */
			const env = {};
			vars.forEach((v, k) => (env[v] = !!(i & (1 << (vars.length - 1 - k)))));
			rows.push({ env, f: F(env), g: G ? G(env) : false });
		}
		return { vars, rows };
	});

	/** @param {boolean[]} col */
	function classify(col) {
		if (col.every(Boolean)) return 'a tautology (always 1)';
		if (!col.some(Boolean)) return 'a contradiction (always 0)';
		return `contingent (1 in ${col.filter(Boolean).length} of ${col.length} rows)`;
	}
</script>

<DemoFrame {caption}>
	<div class="row">
		<label class="mono" for="tt-f">F =</label>
		<input id="tt-f" class="expr" bind:value={f} spellcheck="false" autocomplete="off" />
	</div>
	{#if comparing}
		<div class="row">
			<label class="mono" for="tt-g">G =</label>
			<input id="tt-g" class="expr" bind:value={g} spellcheck="false" autocomplete="off" />
		</div>
	{/if}
	<p class="muted small">
		Type <span class="mono">A'</span> or <span class="mono">not A</span> for NOT, <span class="mono">AB</span> or <span class="mono">A and B</span> for AND,
		<span class="mono">A + B</span> or <span class="mono">A or B</span> for OR, <span class="mono">A ^ B</span> for XOR. Variables are single letters.
	</p>
	{#if result.error}
		<p class="err">{result.error}</p>
	{:else if result.rows}
		<table class="tt">
			<thead>
				<tr>
					{#each result.vars as v}<th>{v}</th>{/each}
					<th class="sep">F</th>
					{#if comparing}<th>G</th><th>same?</th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each result.rows as r}
					<tr class:diff={comparing && r.f !== r.g}>
						{#each result.vars as v}<td>{r.env[v] ? 1 : 0}</td>{/each}
						<td class="sep" class:one={r.f}>{r.f ? 1 : 0}</td>
						{#if comparing}
							<td class:one={r.g}>{r.g ? 1 : 0}</td>
							<td>{r.f === r.g ? '✓' : '✗'}</td>
						{/if}
					</tr>
				{/each}
			</tbody>
		</table>
		<p class="verdict">
			F is {classify(result.rows.map((r) => r.f))}.
			{#if comparing}
				<br />G is {classify(result.rows.map((r) => r.g))}.
				<br />
				{#if result.rows.every((r) => r.f === r.g)}
					<span class="ok">F and G are equivalent: identical in every row.</span>
				{:else}
					<span class="bad">F and G are not equivalent: they differ in {result.rows.filter((r) => r.f !== r.g).length} row(s), highlighted.</span>
				{/if}
			{/if}
		</p>
	{/if}
</DemoFrame>

<style>
	.small {
		font-size: 0.8rem;
		margin: 0.2rem 0 0.4rem;
	}
	tr.diff td {
		background: #fdecea;
	}
	.verdict {
		text-align: center;
		margin: 0.4rem 0 0;
	}
	label {
		font-weight: 700;
	}
</style>
