<!--
	@component
	Renders LaTeX at runtime with KaTeX. Use it in demos for math that changes
	(lesson text should use $`...`$ which is rendered at build time instead).

	<Tex math={`f(${x}) = ${y.toFixed(2)}`} />
	<Tex math="\int_0^1 x\,dx" display />
-->
<script>
	import katex from 'katex';

	let { math = '', display = false } = $props();
	const html = $derived(katex.renderToString(String(math), { displayMode: display, throwOnError: false, strict: false }));
</script>

{#if display}
	<div class="tex-display">{@html html}</div>
{:else}
	<span class="tex">{@html html}</span>
{/if}

<style>
	.tex-display {
		overflow-x: auto;
	}
</style>
