<!--
	@component
	One part of a <Steps> breakdown: a question with its own answer box. Takes the same answer
	props as <Exercise> (answer, type, vars, domain, tol, unit, mistakes); params of the
	exercise can be used in `answer`, and <P>/<M> in the question.

	<Step answer="3x^2 - 12" vars={['x']}>First, what is $`V'(x)`$?</Step>
-->
<script>
	import { untrack } from 'svelte';
	import { Eye } from '@lucide/svelte';
	import { dev } from '$app/env';
	import { checkAnswer, previewTex } from '#lib/utils/answers.js';
	import { resolveAnswer, matchMistake, selfCheck, answerAsInput } from '#lib/utils/params.js';
	import AnswerInput from './AnswerInput.svelte';
	import MathText from './MathText.svelte';
	import Tex from './Tex.svelte';
	import { getExerciseContext } from './context.js';

	let { answer, type = undefined, vars = undefined, domain = undefined, tol = undefined, unit = undefined, mistakes = undefined, placeholder = 'Your answer', children } = $props();

	const ctx = getExerciseContext();
	const index = ctx.registerStep();
	ctx.ui.steps[index] = { input: '', feedback: null, revealed: false };
	const state = $derived(ctx.ui.steps[index]);

	if (dev) {
		const spec = untrack(() => ({ answer, type, vars, domain, tol, unit, mistakes, ...ctx.paramSpec }));
		for (const msg of selfCheck(spec)) console.error(`Step ${index + 1}: ${msg}`);
	}

	const visible = $derived(ctx.ui.stepsOpen && ctx.ui.stepsDone >= index);
	const done = $derived(state.revealed || state.feedback?.correct);
	const expected = $derived(resolveAnswer(answer, ctx.variant.values, type));
	const expectedText = $derived(answerAsInput(expected, type));
	const isMath = $derived(!['text', 'bool'].includes(type ?? ''));

	function finish() {
		ctx.ui.stepsDone = Math.max(ctx.ui.stepsDone, index + 1);
	}

	function check() {
		const spec = { type, answer: expected, tol, vars, domain, unit };
		const result = checkAnswer(state.input, spec);
		if (!result.invalid && !result.correct) {
			const why = matchMistake(state.input, mistakes, spec, ctx.variant.values);
			if (why) result.why = why;
		}
		result.message ??= result.correct ? 'Right.' : 'Not quite.';
		state.feedback = result;
		if (result.correct) finish();
	}

	function reveal() {
		state.revealed = true;
		ctx.ui.helpUsed++;
		finish();
	}
</script>

{#if visible}
	<li class="step">
		<div class="question"><span class="number">Step {index + 1}.</span> {@render children?.()}</div>
		{#if !done}
			<AnswerInput bind:value={state.input} oncheck={check} oninput={() => (state.feedback = null)} {unit} {placeholder} vars={vars ?? []} label="Answer to step {index + 1}" preview={isMath} small />
			<button class="reveal" onclick={reveal}><Eye size={13} /> Show this step</button>
		{/if}
		{#if state.feedback && !state.revealed}
			<div class="feedback" class:correct={state.feedback.correct} role="status">
				{#if state.feedback.why}<MathText text={state.feedback.why} values={ctx.variant.values} />{:else}{state.feedback.message}{/if}
			</div>
		{/if}
		{#if state.revealed}
			<div class="revealed">
				<strong>Answer:</strong>
				{#if isMath && previewTex(expectedText, vars ?? [])}<Tex math={previewTex(expectedText, vars ?? [])} />{:else}<code>{expectedText}</code>{/if}
			</div>
		{/if}
	</li>
{/if}

<style>
	.step {
		margin: 0.6rem 0;
		font-family: var(--font-ui);
	}
	.question :global(p) {
		display: inline;
		margin: 0;
	}
	.number {
		font-weight: 700;
		color: var(--accent-strong);
	}
	.question {
		margin-bottom: 0.4rem;
	}
	.reveal {
		margin-top: 0.3rem;
		padding: 0;
		font: 0.8rem var(--font-ui);
		color: var(--text-muted);
		background: none;
		border: none;
		cursor: pointer;
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}
	.feedback {
		margin-top: 0.4rem;
		padding: 0.35rem 0.7rem;
		border-radius: 8px;
		background: var(--danger-soft);
		color: var(--danger);
		font-size: 0.92rem;
	}
	.feedback.correct {
		background: var(--success-soft);
		color: var(--success);
	}
	.revealed {
		margin-top: 0.3rem;
		padding: 0.35rem 0.7rem;
		border-radius: 8px;
		background: var(--bg-muted);
		font-size: 0.92rem;
	}
</style>
