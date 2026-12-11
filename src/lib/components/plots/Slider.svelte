<!--
	@component
	A labelled range slider for demos.

	<Slider label="a" bind:value={a} min={-3} max={3} step={0.1} />
	The label may contain LaTeX if `tex` is set: <Slider tex label="\theta" ... />
-->
<script>
	import Tex from '../lesson/Tex.svelte';

	let { value = $bindable(0), min = 0, max = 1, step = 0.01, label = '', tex = false, digits = undefined, unit = '' } = $props();
	const shown = $derived(digits !== undefined ? value.toFixed(digits) : String(Math.round(value * 1000) / 1000));
</script>

<label class="slider">
	<span class="name">{#if tex}<Tex math={label} />{:else}{label}{/if}</span>
	<input type="range" bind:value {min} {max} {step} />
	<span class="value">{shown}{unit}</span>
</label>

<style>
	.slider {
		display: grid;
		grid-template-columns: minmax(2.5rem, auto) 1fr 4.5rem;
		align-items: center;
		gap: 0.75rem;
		margin: 0.2rem 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.name {
		font-weight: 600;
	}
	.value {
		font-family: var(--font-mono);
		text-align: right;
		color: var(--accent-strong);
	}
	input {
		accent-color: var(--accent);
		width: 100%;
	}
</style>
