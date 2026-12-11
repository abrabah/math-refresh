<!--
	@component
	One step of a <FadedExample>. Without `answer` it is shown as is. With `answer`, the learner
	sees `prompt` and an input box; the step's content appears once the answer is right or the
	learner presses "Show". Answers are checked like <Exercise> answers (same `type`, `vars`,
	`tol`, `domain`, `unit` props; see AUTHORING.md).

	<Line answer="e^x" prompt="v =">and $`v = e^x`$.</Line>
-->
<script>
	import { untrack } from 'svelte';
	import { dev } from '$app/env';
	import { Check, CornerDownLeft, Eye } from '@lucide/svelte';
	import { checkAnswer, previewTex } from '#lib/utils/answers.js';
	import Tex from './Tex.svelte';

	let {
		answer = undefined,
		prompt = 'Next step:',
		type = undefined,
		vars = undefined,
		tol = undefined,
		domain = undefined,
		unit = undefined,
		children
	} = $props();

	// Authoring safety net, as in <Exercise>: the expected answer must pass its own check.
	if (dev && untrack(() => answer) !== undefined) {
		const spec = untrack(() => ({ type, answer, tol, vars, domain, unit, prompt }));
		const a = spec.answer;
		const asInput = Array.isArray(a)
			? spec.type === 'text'
				? a[0]
				: JSON.stringify(a).replace(/"/g, '')
			: String(a);
		const result = checkAnswer(asInput, spec);
		if (!result.correct)
			console.error(
				`FadedExample <Line prompt="${spec.prompt}">: its own answer ${asInput} fails the check (${result.message ?? 'not equal'}).`
			);
	}

	let input = $state('');
	/** @type {'blank' | 'solved' | 'shown'} */
	let status = $state(untrack(() => (answer === undefined ? 'shown' : 'blank')));
	/** @type {string} */
	let message = $state('');
	const preview = $derived(
		['text', 'bool'].includes(type ?? '') ? '' : previewTex(input, vars ?? [])
	);

	function check() {
		const result = checkAnswer(input, { type, answer, tol, vars, domain, unit });
		if (result.correct) status = 'solved';
		else message = result.message ?? 'Not quite. Try again, or press Show.';
	}
</script>

<li class="line" class:blank={status === 'blank'} class:solved={status === 'solved'}>
	{#if status === 'blank'}
		<form
			class="ask"
			onsubmit={(e) => {
				e.preventDefault();
				check();
			}}
		>
			<label>
				<span class="prompt">{prompt}</span>
				<input
					type="text"
					bind:value={input}
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
					oninput={() => (message = '')}
				/>
			</label>
			{#if unit}<span class="unit">{unit}</span>{/if}
			<button type="submit" class="btn small primary">Check <CornerDownLeft size={13} /></button>
			<button type="button" class="btn small ghost" onclick={() => (status = 'shown')}>
				<Eye size={13} /> Show
			</button>
		</form>
		{#if preview}<div class="preview"><Tex math={preview} /></div>{/if}
		{#if message}<p class="message" role="status">{message}</p>{/if}
	{:else}
		{#if status === 'solved'}<Check size={15} class="tick" aria-label="Answered" />{/if}
		{@render children?.()}
	{/if}
</li>

<style>
	.line {
		margin: 0.45rem 0;
		padding-left: 0.2rem;
	}
	.line.blank {
		padding: 0.4rem 0.6rem;
		border: 1px dashed var(--border-strong);
		border-radius: 8px;
		background: var(--surface);
	}
	.line :global(.tick) {
		color: var(--success);
		vertical-align: -2px;
		margin-right: 0.25rem;
	}
	.ask {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		font-family: var(--font-ui);
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		flex: 1;
		min-width: 12rem;
	}
	.prompt {
		font-weight: 600;
		white-space: nowrap;
	}
	input {
		flex: 1;
		min-width: 0;
		font: 0.95rem var(--font-mono);
		padding: 0.3rem 0.6rem;
		border: 1.5px solid var(--border-strong);
		border-radius: 6px;
		background: var(--bg);
	}
	input:focus {
		outline: none;
		border-color: var(--accent);
	}
	.unit {
		color: var(--text-muted);
	}
	.preview {
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
	.message {
		margin: 0.3rem 0 0;
		font: 500 0.85rem var(--font-ui);
		color: var(--danger);
	}
</style>
