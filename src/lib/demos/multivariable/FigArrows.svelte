<!--
	@component
	Arrowhead markers for the static multivariable figures, one per palette colour.
	Put it first inside the <svg> and refer to url(#{uid}-red) etc.

	<FigArrows {uid} />   with   const uid = $props.id();
-->
<svelte:options namespace="svg" />

<script>
	let { uid } = $props();
	const colours = {
		ink: '#2b3445',
		muted: '#8a94a6',
		blue: '#3d7dd8',
		red: '#e05d5d',
		green: '#2a9d8f',
		orange: '#f4a261',
		purple: '#7b61c9',
		gold: '#d4a017'
	};
</script>

<defs>
	{#each Object.entries(colours) as [name, fill] (name)}
		<marker id="{uid}-{name}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto-start-reverse">
			<path d="M0,0.5 L10,5 L0,9.5 z" {fill} stroke="none" />
		</marker>
	{/each}
</defs>
