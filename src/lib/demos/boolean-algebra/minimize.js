/**
 * Two-level logic minimisation (Quine–McCluskey + exact cover search), used by the
 * Venn, minterm and Karnaugh-map demos. Fine for up to ~6 variables.
 *
 * Variables are ordered most-significant first: in a minterm index m for vars
 * [A, B, C], A is bit 2, B bit 1, C bit 0 (the same order as truthTable()).
 *
 * A term (implicant) is { value, mask }: mask bit = 1 means the variable appears,
 * value gives its required value (0 = complemented, 1 = plain).
 */

/** @typedef {{ value: number, mask: number }} Term */

const popcount = (/** @type {number} */ x) => {
	let c = 0;
	while (x) {
		c += x & 1;
		x >>= 1;
	}
	return c;
};

/** Minterms covered by a term. @param {Term} t @param {number} n */
export function termCells(t, n) {
	const cells = [];
	for (let m = 0; m < 2 ** n; m++) if ((m & t.mask) === t.value) cells.push(m);
	return cells;
}

/**
 * Prime implicants of the function with the given ones and don't-cares.
 * @param {number} n @param {number[]} ones @param {number[]} [dc]
 * @returns {Term[]}
 */
export function primeImplicants(n, ones, dc = []) {
	const full = 2 ** n - 1;
	/** @type {Map<string, Term>} */
	let current = new Map();
	for (const m of new Set([...ones, ...dc])) current.set(`${m}/${full}`, { value: m, mask: full });
	/** @type {Map<string, Term>} */
	const primes = new Map();
	while (current.size) {
		/** @type {Map<string, Term>} */
		const next = new Map();
		const used = new Set();
		const list = [...current.entries()];
		for (let i = 0; i < list.length; i++) {
			for (let j = i + 1; j < list.length; j++) {
				const [ka, a] = list[i];
				const [kb, b] = list[j];
				if (a.mask !== b.mask) continue;
				const diff = a.value ^ b.value;
				if (popcount(diff) !== 1) continue;
				const mask = a.mask & ~diff;
				const t = { value: a.value & mask, mask };
				next.set(`${t.value}/${t.mask}`, t);
				used.add(ka);
				used.add(kb);
			}
		}
		for (const [k, t] of current) if (!used.has(k)) primes.set(k, t);
		current = next;
	}
	return [...primes.values()];
}

/**
 * A minimum-cost cover of `ones` (fewest terms, then fewest literals).
 * @param {number} n @param {number[]} ones @param {number[]} [dc]
 * @returns {Term[]} [] means the constant 0; [{value:0,mask:0}] means the constant 1
 */
export function minimize(n, ones, dc = []) {
	const need = [...new Set(ones)].sort((a, b) => a - b);
	if (need.length === 0) return [];
	const primes = primeImplicants(n, need, dc);
	const covers = primes.map((p) => new Set(termCells(p, n)));
	const lits = primes.map((p) => popcount(p.mask));

	/** @type {number[] | null} */
	let best = null;
	let bestCost = [Infinity, Infinity];
	/** @param {number[]} chosen @param {number[]} remaining */
	function search(chosen, remaining) {
		const cost = [chosen.length, chosen.reduce((s, i) => s + lits[i], 0)];
		if (remaining.length === 0) {
			if (cost[0] < bestCost[0] || (cost[0] === bestCost[0] && cost[1] < bestCost[1])) {
				best = [...chosen];
				bestCost = cost;
			}
			return;
		}
		if (cost[0] + 1 > bestCost[0]) return;
		// branch on the uncovered minterm with the fewest options
		let pick = remaining[0];
		let options = primes.map((_, i) => i).filter((i) => covers[i].has(pick));
		for (const m of remaining) {
			const o = primes.map((_, i) => i).filter((i) => covers[i].has(m));
			if (o.length < options.length) {
				pick = m;
				options = o;
			}
		}
		for (const i of options) {
			search(
				[...chosen, i],
				remaining.filter((m) => !covers[i].has(m))
			);
		}
	}
	search([], need);
	return (best ?? []).map((i) => primes[i]).sort((a, b) => popcount(b.mask) - popcount(a.mask) || b.value - a.value);
}

/**
 * Literals of a term, in variable order: [{ name, neg }].
 * @param {Term} t @param {string[]} vars
 */
export function termLiterals(t, vars) {
	const n = vars.length;
	const out = [];
	for (let k = 0; k < n; k++) {
		const bit = 1 << (n - 1 - k);
		if (t.mask & bit) out.push({ name: vars[k], neg: !(t.value & bit) });
	}
	return out;
}

/** Product term as LaTeX, e.g. \overline{A}B. @param {Term} t @param {string[]} vars */
export function termTex(t, vars) {
	const l = termLiterals(t, vars);
	if (!l.length) return '1';
	return l.map((x) => (x.neg ? `\\overline{${x.name}}` : x.name)).join('');
}

/** Sum term (maxterm style) as LaTeX for a term of the ZEROS: (A + \overline{B}). @param {Term} t @param {string[]} vars */
export function sumTermTex(t, vars) {
	const l = termLiterals(t, vars);
	if (!l.length) return '0';
	// the term describes where F = 0, so each literal is complemented in the sum
	const s = l.map((x) => (x.neg ? x.name : `\\overline{${x.name}}`)).join(' + ');
	return l.length > 1 ? `(${s})` : s;
}

/** Minimal SOP as LaTeX. @param {Term[]} terms @param {string[]} vars */
export function sopTex(terms, vars) {
	if (!terms.length) return '0';
	return terms.map((t) => termTex(t, vars)).join(' + ');
}

/** Minimal POS (from a cover of the zeros) as LaTeX. @param {Term[]} zeroTerms @param {string[]} vars */
export function posTex(zeroTerms, vars) {
	if (!zeroTerms.length) return '1';
	if (zeroTerms.length === 1 && zeroTerms[0].mask === 0) return '0';
	return zeroTerms.map((t) => sumTermTex(t, vars)).join('');
}

/** Product term in typed notation, e.g. A'B. @param {Term} t @param {string[]} vars */
export function termText(t, vars) {
	const l = termLiterals(t, vars);
	if (!l.length) return '1';
	return l.map((x) => x.name + (x.neg ? "'" : '')).join('');
}

/** Minimal SOP in typed notation. @param {Term[]} terms @param {string[]} vars */
export function sopText(terms, vars) {
	if (!terms.length) return '0';
	return terms.map((t) => termText(t, vars)).join(' + ');
}
