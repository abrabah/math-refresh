/** Helpers for labels in the static diagrams. */

/**
 * Splits "~AB + C" into text pieces, marking barred ones. `gap` marks a barred piece that follows
 * another, which needs a little space so the two bars don't merge into one.
 * @param {string} s
 * @returns {{ t: string, bar: boolean, gap?: boolean }[]}
 */
export function barParts(s) {
	/** @type {{ t: string, bar: boolean, gap?: boolean }[]} */
	const out = [];
	let i = 0;
	while (i < s.length) {
		if (s[i] === '~') {
			let j = i + 1;
			if (s[j] === '(') {
				let depth = 0;
				for (; j < s.length; j++) {
					if (s[j] === '(') depth++;
					if (s[j] === ')' && --depth === 0) break;
				}
				out.push({ t: s.slice(i + 2, j), bar: true });
				i = j + 1;
			} else {
				// bar the letter only: a subscript after it stays outside the bar (T̄₁)
				j++;
				out.push({ t: s.slice(i + 1, j), bar: true });
				i = j;
			}
		} else {
			let j = i;
			while (j < s.length && s[j] !== '~') j++;
			out.push({ t: s.slice(i, j), bar: false });
			i = j;
		}
	}
	for (let k = 1; k < out.length; k++) if (out[k].bar && out[k - 1].bar) out[k].gap = true;
	return out;
}
