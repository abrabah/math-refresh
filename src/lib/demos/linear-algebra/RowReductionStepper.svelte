<!--
	@component
	Step-by-step Gauss–Jordan elimination on an augmented matrix, with exact fractions.
	Pick an example or type your own; press Next to perform one row operation at a time.
	Phase 1 (forward elimination) reaches echelon form; phase 2 reaches reduced echelon form.
-->
<script>
	import { Tex } from '#components';

	const examples = [
		{ label: 'One solution', text: '1 1 1 6; 2 1 -1 1; 1 -1 2 5' },
		{ label: 'Infinitely many', text: '1 2 -1 3; 2 4 1 9; 3 6 0 12' },
		{ label: 'No solution', text: '1 1 1 2; 1 2 3 5; 2 3 4 9' }
	];

	let text = $state(examples[0].text);
	let step = $state(0);

	// ---------- exact fractions ----------
	/** @typedef {[number, number]} Frac  numerator, positive denominator */
	/** @param {number} a @param {number} b @returns {number} */
	const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
	/** @param {number} n @param {number} d @returns {Frac} */
	const fr = (n, d = 1) => {
		if (!Number.isFinite(n) || !Number.isFinite(d)) return [NaN, 1];
		if (d < 0) [n, d] = [-n, -d];
		const g = gcd(n, d) || 1;
		return [n / g, d / g];
	};
	/** @param {Frac} x @param {Frac} y */
	const sub = (x, y) => fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
	/** @param {Frac} x @param {Frac} y */
	const mul = (x, y) => fr(x[0] * y[0], x[1] * y[1]);
	/** @param {Frac} x @param {Frac} y */
	const div = (x, y) => fr(x[0] * y[1], x[1] * y[0]);
	/** @param {Frac} x */
	const isZero = (x) => x[0] === 0;
	/** @param {Frac} x */
	const tex = (x) => (x[1] === 1 ? String(x[0]) : `${x[0] < 0 ? '-' : ''}\\tfrac{${Math.abs(x[0])}}{${x[1]}}`);
	/** @param {Frac} x  coefficient in front of a row name, e.g. "2R_1" */
	const coef = (x) => (x[0] === x[1] ? '' : tex(x));

	/** @param {string} s @returns {Frac} */
	function parseEntry(s) {
		if (s.includes('/')) {
			const [n, d] = s.split('/').map(Number);
			return fr(n, d);
		}
		const x = Number(s);
		const dec = (s.split('.')[1] ?? '').length;
		return fr(Math.round(x * 10 ** dec), 10 ** dec);
	}

	/** @param {string} s @returns {Frac[][] | null} */
	function parse(s) {
		try {
			const rows = s
				.split(/[;\n]/)
				.map((r) => r.trim())
				.filter(Boolean)
				.map((r) => r.split(/[\s,]+/).map(parseEntry));
			if (rows.length === 0 || rows.length > 5) return null;
			const n = rows[0].length;
			if (n < 2 || n > 6 || rows.some((r) => r.length !== n)) return null;
			if (rows.flat().some((x) => !Number.isFinite(x[0]) || !Number.isFinite(x[1]) || x[1] === 0)) return null;
			return rows;
		} catch {
			return null;
		}
	}

	/** @param {Frac[][]} M */
	function solve(M) {
		/** @type {{ op: string, note: string, M: Frac[][] }[]} */
		const steps = [{ op: '\\text{start}', note: 'The augmented matrix of the system.', M }];
		let A = M.map((r) => [...r]);
		const rows = A.length;
		const cols = A[0].length - 1; // last column is the right-hand side
		const pivots = /** @type {[number, number][]} */ ([]);
		const push = (/** @type {string} */ op, /** @type {string} */ note) => steps.push({ op, note, M: A.map((r) => [...r]) });

		// Phase 1: forward elimination
		let r = 0;
		for (let c = 0; c < cols && r < rows; c++) {
			let p = r;
			while (p < rows && isZero(A[p][c])) p++;
			if (p === rows) continue;
			if (p !== r) {
				[A[p], A[r]] = [A[r], A[p]];
				push(`R_${r + 1} \\leftrightarrow R_${p + 1}`, `Swap rows to get a nonzero pivot in column ${c + 1}.`);
			}
			for (let i = r + 1; i < rows; i++) {
				if (isZero(A[i][c])) continue;
				const k = div(A[i][c], A[r][c]);
				A[i] = A[i].map((x, j) => sub(x, mul(k, A[r][j])));
				const sign = k[0] < 0 ? '+' : '-';
				push(`R_${i + 1} \\to R_${i + 1} ${sign} ${coef(fr(Math.abs(k[0]), k[1]))}R_${r + 1}`, `Clear the entry below the pivot in column ${c + 1}.`);
			}
			pivots.push([r, c]);
			r++;
		}
		steps[steps.length - 1].note += ' Echelon form reached: every pivot is to the right of the one above it.';
		// Phase 2: scale pivots to 1 and clear above them, from the bottom up
		for (const [pr, pc] of [...pivots].reverse()) {
			const piv = A[pr][pc];
			if (!(piv[0] === 1 && piv[1] === 1)) {
				const inv = div(fr(1), piv);
				A[pr] = A[pr].map((x) => mul(x, inv));
				push(`R_${pr + 1} \\to ${inv[0] === -1 && inv[1] === 1 ? "-" : tex(inv) + "\\,"}R_${pr + 1}`, `Scale the pivot in row ${pr + 1} to 1.`);
			}
			for (let i = 0; i < pr; i++) {
				if (isZero(A[i][pc])) continue;
				const k = A[i][pc];
				A[i] = A[i].map((x, j) => sub(x, mul(k, A[pr][j])));
				const sign = k[0] < 0 ? '+' : '-';
				push(`R_${i + 1} \\to R_${i + 1} ${sign} ${coef(fr(Math.abs(k[0]), k[1]))}R_${pr + 1}`, `Clear the entry above the pivot in column ${pc + 1}.`);
			}
		}
		steps[steps.length - 1].note += ' Reduced row echelon form.';

		// read off the solution set
		const inconsistent = A.some((row) => row.slice(0, cols).every(isZero) && !isZero(row[cols]));
		const pivotCols = pivots.map((p) => p[1]);
		const names = cols <= 4 ? ['x', 'y', 'z', 'w'].slice(0, cols) : Array.from({ length: cols }, (_, i) => `x_${i + 1}`);
		const free = names.filter((_, j) => !pivotCols.includes(j));
		let verdict;
		if (inconsistent) verdict = 'No solution: a row reads 0 = (nonzero).';
		else if (free.length === 0)
			verdict = `Exactly one solution: ${names.map((n, j) => `${n} = ${texPlain(A[pivots.findIndex((p) => p[1] === j)][cols])}`).join(', ')}.`;
		else verdict = `Infinitely many solutions: free variable${free.length > 1 ? 's' : ''} ${free.join(', ')}.`;
		return { steps, verdict };
	}

	/** @param {Frac} x */
	const texPlain = (x) => (x[1] === 1 ? String(x[0]) : `${x[0]}/${x[1]}`);

	const parsed = $derived(parse(text));
	const result = $derived(parsed ? solve(parsed) : null);
	const current = $derived(result ? result.steps[Math.min(step, result.steps.length - 1)] : null);

	/** @param {Frac[][]} M */
	function matrixTex(M) {
		const n = M[0].length;
		const spec = 'r'.repeat(n - 1) + '|r';
		return `\\left[\\begin{array}{${spec}} ${M.map((r) => r.map(tex).join(' & ')).join(' \\\\ ')} \\end{array}\\right]`;
	}

	/** @param {string} t */
	function choose(t) {
		text = t;
		step = 0;
	}
</script>

<figure class="stepper">
	<div class="pick">
		{#each examples as ex (ex.label)}
			<button class:active={text === ex.text} onclick={() => choose(ex.text)}>{ex.label}</button>
		{/each}
	</div>
	<label class="own">
		Your own (rows separated by ";", last column = right-hand side):
		<input
			type="text"
			value={text}
			oninput={(e) => {
				text = /** @type {HTMLInputElement} */ (e.target).value;
				step = 0;
			}}
		/>
	</label>

	{#if result && current}
		<div class="matrix">
			<Tex math={matrixTex(current.M)} display />
		</div>
		<p class="op">
			<span class="count">Step {Math.min(step, result.steps.length - 1)} / {result.steps.length - 1}</span>
			<Tex math={current.op} />
		</p>
		<p class="note">{current.note}</p>
		<div class="nav">
			<button onclick={() => (step = 0)} disabled={step === 0}>Restart</button>
			<button onclick={() => (step = Math.max(0, step - 1))} disabled={step === 0}>Back</button>
			<button class="primary" onclick={() => (step = Math.min(result.steps.length - 1, step + 1))} disabled={step >= result.steps.length - 1}>Next</button>
		</div>
		{#if step >= result.steps.length - 1}
			<p class="verdict">{result.verdict}</p>
		{/if}
	{:else}
		<p class="note">Type rows of numbers (integers, decimals or fractions like 3/4), separated by semicolons. Up to 5 rows and 6 columns.</p>
	{/if}
	<figcaption>Gauss–Jordan elimination, one row operation at a time.</figcaption>
</figure>

<style>
	.stepper {
		margin: 1.5rem 0;
		padding: 0.8rem 1rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-ui);
	}
	.pick,
	.nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
	}
	button {
		font: inherit;
		font-size: 0.9rem;
		padding: 0.3rem 0.8rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
	button.active,
	button.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.own {
		display: block;
		margin: 0.7rem 0 0;
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	.own input {
		display: block;
		width: 100%;
		margin-top: 0.25rem;
		padding: 0.3rem 0.5rem;
		font-family: var(--font-mono);
		border: 1px solid var(--border);
		border-radius: 6px;
	}
	.matrix {
		margin: 0.6rem 0 0.2rem;
		font-size: 1.1rem;
	}
	.op {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 1rem;
		margin: 0.2rem 0;
	}
	.count {
		font-size: 0.8rem;
		color: var(--text-muted);
	}
	.note {
		margin: 0.2rem 0 0.6rem;
		text-align: center;
		font-size: 0.9rem;
	}
	.verdict {
		margin: 0.6rem 0 0;
		text-align: center;
		font-weight: 600;
		color: #2a9d8f;
	}
	figcaption {
		margin-top: 0.5rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		text-align: center;
	}
</style>
