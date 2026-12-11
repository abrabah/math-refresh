<!--
	@component
	An answer box with its Check button and a preview of how the input was read. Used by
	<Exercise> for the main answer and by each <Step>.
-->
<script>
	import { CornerDownLeft } from '@lucide/svelte';
	import { previewTex } from '#lib/utils/answers.js';
	import Tex from './Tex.svelte';

	/**
	 * @type {{ value: string, oncheck: () => void, oninput?: () => void, unit?: string, placeholder?: string,
	 *          label: string, preview?: boolean, vars?: string[], small?: boolean }}
	 */
	let { value = $bindable(''), oncheck, oninput, unit, placeholder = 'Your answer', label, preview = true, vars = [], small = false } = $props();

	const tex = $derived(preview ? previewTex(value, vars) : '');
</script>

<form
	class="answer-row"
	class:small
	onsubmit={(e) => {
		e.preventDefault();
		oncheck();
	}}
>
	<input
		type="text"
		bind:value
		{placeholder}
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
		aria-label={label}
		oninput={() => oninput?.()}
	/>
	{#if unit}<span class="unit">{unit}</span>{/if}
	<button type="submit" class="btn primary" class:small>Check <CornerDownLeft size={14} /></button>
</form>
{#if tex}
	<div class="preview"><span class="muted">You typed:</span> <Tex math={tex} /></div>
{/if}

<style>
	.answer-row {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	input {
		flex: 1;
		min-width: 0;
		font: inherit;
		font-family: var(--font-mono);
		font-size: 1rem;
		padding: 0.55rem 0.8rem;
		border: 1.5px solid var(--border-strong);
		border-radius: 8px;
		background: var(--bg);
	}
	.small input {
		font-size: 0.95rem;
		padding: 0.4rem 0.7rem;
	}
	input:focus {
		outline: none;
		border-color: var(--accent);
		box-shadow: 0 0 0 3px var(--accent-soft);
	}
	.unit {
		color: var(--text-muted);
	}
	.preview {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
