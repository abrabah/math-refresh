<!--
	@component
	Renders a short maths label inside an SVG <text>, setting single-letter variables
	(and θ, φ, ρ, λ) in italics with the figure's `var` class. Words such as "cos" stay upright.

	<text x="10" y="20" class="blue"><MathText text="2x + y + z = 4" /></text>
-->
<svelte:options namespace="svg" />

<script>
	let { text } = $props();
	const parts = $derived(
		String(text)
			.split(/((?<![A-Za-z])[A-Za-z](?![A-Za-z])|[θφρλ])/u)
			.filter((s) => s !== '')
			.map((s) => ({ s, v: /^([A-Za-z]|[θφρλ])$/u.test(s) }))
	);
</script>

{#each parts as part, i (i)}<tspan class={part.v ? 'var' : undefined}>{part.s}</tspan>{/each}
