<!--
	@component
	Math with param values, rendered at runtime with KaTeX, for parameterised exercises
	(lesson math $`...`$ is rendered at build time, so it can't change with the params).
	Every {...} group whose content is an expression in the params is replaced by its value.

	<M t={String.raw`V(x) = x({s} - 2x)^2`} />
	<M t={String.raw`V({x}) = {x}\cdot({s} - {2*x})^2 = {x*(s - 2*x)^2}`} display />

	Props:
	- t        LaTeX, as a JavaScript string (a quoted attribute with braces would be read by Svelte)
	- display  block (display-style) math instead of inline
	- digits   at most this many decimal places for the substituted values
	Signs are tidied: "+ {b}" with b = -3 shows "- 3".
-->
<script>
	import { substituteTex } from '#lib/utils/params.js';
	import Tex from './Tex.svelte';
	import { findExerciseContext } from './context.js';

	/** @type {{ t: string, display?: boolean, digits?: number }} */
	let { t, display = false, digits = undefined } = $props();
	const ctx = findExerciseContext();

	const math = $derived(ctx?.variant.values ? substituteTex(t, ctx.variant.values, digits) : t);
</script>

<Tex {math} {display} />
