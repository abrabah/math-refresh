<!--
	@component
	Step through Gaussian elimination on an augmented matrix [A | b], with or without
	partial pivoting, and optionally rounding every operation to a few significant digits
	so the effect of a tiny pivot becomes visible.
-->
<script>
	import { Tex } from '#components';

	const presets = [
		{
			name: '3×3 example',
			M: [
				[2, 1, 1, 5],
				[4, -6, 0, -2],
				[-2, 7, 2, 9]
			],
			digits: 0
		},
		{
			name: 'tiny pivot (3 digits)',
			M: [
				[1e-4, 1, 1],
				[1, 1, 2]
			],
			digits: 3
		},
		{
			name: 'zero pivot',
			M: [
				[0, 1, 1],
				[1, 1, 2]
			],
			digits: 0
		},
		{
			name: '4×4 example',
			M: [
				[1, 1, 0, 3, 4],
				[2, 1, -1, 1, 1],
				[3, -1, -1, 2, -3],
				[-1, 2, 3, -1, 4]
			],
			digits: 0
		}
	];

	let presetIdx = $state(0);
	let pivot = $state(false);
	let digits = $state(0); // 0 = full double precision
	let idx = $state(0);

	/** @param {number} d */
	const rounder = (d) => (/** @type {number} */ v) => (d ? Number(v.toPrecision(d)) : v);

	/**
	 * @param {number[][]} M0 @param {boolean} piv @param {number} d
	 */
	function build(M0, piv, d) {
		const r = rounder(d);
		const M = M0.map((row) => row.map(r));
		const n = M.length;
		const clone = () => M.map((row) => row.slice());
		/** @type {{ M: number[][], text: string, row: number, col: number, x?: number[] | null }[]} */
		const steps = [{ M: clone(), text: 'Start with the augmented matrix [A | b].', row: -1, col: -1 }];
		for (let k = 0; k < n - 1; k++) {
			if (piv) {
				let m = k;
				for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[m][k])) m = i;
				if (m !== k) {
					[M[k], M[m]] = [M[m], M[k]];
					steps.push({ M: clone(), text: `Partial pivoting: swap rows ${k + 1} and ${m + 1}, so the entry of largest size in column ${k + 1} becomes the pivot.`, row: k, col: k });
				}
			}
			if (M[k][k] === 0) {
				steps.push({ M: clone(), text: `The pivot in row ${k + 1} is 0, so we cannot divide by it. Without row swaps, elimination breaks down.`, row: k, col: k, x: null });
				return steps;
			}
			const ls = [];
			for (let i = k + 1; i < n; i++) {
				const l = r(M[i][k] / M[k][k]);
				ls.push(`ℓ${i + 1}${k + 1} = ${fmt(l, d)}`);
				M[i][k] = 0;
				for (let j = k + 1; j <= n; j++) M[i][j] = r(M[i][j] - r(l * M[k][j]));
			}
			steps.push({ M: clone(), text: `Eliminate below the pivot ${fmt(M[k][k], d)} in column ${k + 1}: subtract multiples (${ls.join(', ')}) of row ${k + 1}.`, row: k, col: k });
		}
		if (M[n - 1][n - 1] === 0) {
			steps.push({ M: clone(), text: 'The last pivot is 0: the matrix is singular.', row: n - 1, col: n - 1, x: null });
			return steps;
		}
		const x = Array(n).fill(0);
		for (let i = n - 1; i >= 0; i--) {
			let s = M[i][n];
			for (let j = i + 1; j < n; j++) s = r(s - r(M[i][j] * x[j]));
			x[i] = r(s / M[i][i]);
		}
		steps.push({ M: clone(), text: 'Upper triangular. Back substitution, from the last row up, gives the solution.', row: -1, col: -1, x });
		return steps;
	}

	/** exact-ish reference solution (double precision, partial pivoting) @param {number[][]} M0 */
	function reference(M0) {
		const s = build(M0, true, 0);
		return s[s.length - 1].x;
	}

	/** @param {number} v @param {number} d */
	function fmt(v, d) {
		if (v === 0) return '0';
		const a = Math.abs(v);
		if (a < 1e-3 || a >= 1e5) return v.toExponential(d ? d - 1 : 3).replace('e', '·10^').replace('+', '');
		return String(Number(v.toPrecision(d || 6)));
	}

	const preset = $derived(presets[presetIdx]);
	const steps = $derived(build(preset.M, pivot, digits));
	const cur = $derived(steps[Math.min(idx, steps.length - 1)]);
	const at = $derived(Math.min(idx, steps.length - 1));
	const ref = $derived(reference(preset.M));

	/** @param {number} i */
	function choose(i) {
		presetIdx = i;
		digits = presets[i].digits;
		idx = 0;
	}
</script>

<figure class="plot">
	<div class="row">
		{#each presets as p, i}
			<button class:active={presetIdx === i} onclick={() => choose(i)}>{p.name}</button>
		{/each}
	</div>
	<div class="row">
		<label><input type="checkbox" bind:checked={pivot} onchange={() => (idx = 0)} /> partial pivoting</label>
		<label>
			arithmetic:
			<select bind:value={digits} onchange={() => (idx = 0)}>
				<option value={0}>double (16 digits)</option>
				<option value={4}>4 significant digits</option>
				<option value={3}>3 significant digits</option>
			</select>
		</label>
	</div>

	<table>
		<tbody>
			{#each cur.M as rowv, i}
				<tr class:pivotrow={i === cur.row}>
					{#each rowv as v, j}
						<td class:sep={j === rowv.length - 1} class:pivot={i === cur.row && j === cur.col}>{fmt(v, digits)}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>

	<p class="text">Step {at + 1} of {steps.length}: {cur.text}</p>
	{#if cur.x}
		<p class="text">
			Computed <Tex math={`x = (${cur.x.map((v) => fmt(v, digits)).join(',\\ ')})`} />
			{#if ref}<br />Accurate solution <Tex math={`x = (${ref.map((v) => fmt(v, 0)).join(',\\ ')})`} />{/if}
		</p>
	{/if}

	<div class="row nav">
		<button onclick={() => (idx = 0)} disabled={at === 0}>⏮ reset</button>
		<button onclick={() => (idx = Math.max(0, at - 1))} disabled={at === 0}>◀ back</button>
		<button onclick={() => (idx = Math.min(steps.length - 1, at + 1))} disabled={at === steps.length - 1}>next ▶</button>
	</div>
	<figcaption>The highlighted entry is the current pivot. The last column (after the bar) is the right-hand side b.</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-ui);
		font-size: 0.92rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		align-items: center;
		margin-bottom: 0.5rem;
	}
	.nav {
		justify-content: center;
	}
	button,
	select {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.55rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		color: #fff;
		border-color: var(--accent);
	}
	button:disabled {
		opacity: 0.4;
		cursor: default;
	}
	table {
		margin: 0.6rem auto;
		border-collapse: collapse;
		font-family: var(--font-mono);
	}
	td {
		padding: 0.25rem 0.7rem;
		text-align: right;
		min-width: 4rem;
	}
	td.sep {
		border-left: 2px solid var(--border);
	}
	tr.pivotrow td {
		background: rgba(61, 125, 216, 0.08);
	}
	td.pivot {
		background: rgba(224, 93, 93, 0.25) !important;
		font-weight: 700;
	}
	.text {
		margin: 0.4rem 0;
		min-height: 2.6em;
	}
	figcaption {
		margin-top: 0.4rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		text-align: center;
	}
</style>
