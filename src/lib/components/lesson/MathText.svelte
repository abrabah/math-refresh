<!--
	@component
	Plain text with $...$ math, as paragraphs: for `why` explanations and the "Explain my
	mistake" answer. Blank lines separate paragraphs. With `values`, {expr} groups inside the
	math are replaced by param values (see <M>). No HTML or other Markdown is interpreted.
-->
<script>
	import { splitMath } from '#lib/utils/params.js';
	import Tex from './Tex.svelte';

	/** @type {{ text: string, values?: Record<string, number> | null }} */
	let { text, values = null } = $props();

	const paragraphs = $derived(
		String(text)
			.replace(/\*\*([^*]+)\*\*/g, '$1') // **bold** from a model: show the words without stars
			.split(/\n\s*\n/)
			.filter((p) => p.trim())
			.map((p) => splitMath(p, values))
	);
</script>

{#each paragraphs as parts, i (i)}
	<p class="math-text">
		{#each parts as part, j (j)}{#if part.math !== undefined}<Tex math={part.math} />{:else}{part.text}{/if}{/each}
	</p>
{/each}

<style>
	.math-text {
		margin: 0.3rem 0;
	}
	.math-text:first-child {
		margin-top: 0;
	}
	.math-text:last-child {
		margin-bottom: 0;
	}
</style>
