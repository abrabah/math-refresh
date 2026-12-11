<!--
	@component
	Inline SVG label text (use inside <text>): "~A" draws A with a bar over it, subscript digits
	(₀ ₁ …) are set in the sans font so they don't look like letters, and with `italic` single letters
	and runs of capitals ("CD") are set as italic variables.

	<text x="10" y="20" class="var"><Rich text="R₁~T₁" /></text>
	<text x="10" y="40" class="small"><Rich text="U = 1" italic /></text>
-->
<svelte:options namespace="svg" />

<script>
	import { barParts } from './labels.js';

	let { text, italic = false } = $props();

	/**
	 * Splits a piece into subscript runs, letter runs and everything else. A letter run counts as
	 * a variable (italic) if it is a single letter or all capitals, like "CD".
	 * @param {string} s
	 */
	function tokens(s) {
		/** @type {{ t: string, sub?: boolean, letter?: boolean }[]} */
		const out = [];
		for (const m of s.matchAll(/[₀-₉]+|[A-Za-z]+|[^₀-₉A-Za-z]+/g)) {
			const t = m[0];
			if (/^[₀-₉]/.test(t)) out.push({ t, sub: true });
			else if (/^[A-Za-z]/.test(t)) out.push({ t, letter: t.length === 1 || /^[A-Z]+$/.test(t) });
			else out.push({ t });
		}
		return out;
	}
</script>

{#snippet piece(/** @type {string} */ s)}{#each tokens(s) as tk}{#if tk.sub}<tspan style="font-family: var(--font-ui); font-style: normal">{tk.t}</tspan>{:else if tk.letter && italic}<tspan class="var" style="font-size: 1.12em">{tk.t}</tspan>{:else}{tk.t}{/if}{/each}{/snippet}

{#each barParts(text) as p}{#if p.bar}<tspan dx={p.gap ? 2.5 : undefined} text-decoration="overline">{@render piece(p.t)}</tspan>{:else}{@render piece(p.t)}{/if}{/each}
