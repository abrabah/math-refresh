<!--
	@component
	An exercise box: question, optional figure, hints, answer input, solution.

	Usage in a lesson (.svx):

	<Exercise id="power-rule-1" answer="3x^2" difficulty="easy">

	Differentiate $`f(x) = x^3`$.

	<Hint>Use the power rule.</Hint>

	<Solution>

	By the power rule, $`f'(x) = 3x^2`$.

	</Solution>

	</Exercise>

	Props:
	- id          unique within the lesson; used to save progress (never change it once published)
	- type        number | expr | antiderivative | vector | matrix | set | text | bool | choice | self
	              (default: inferred from `answer`; `choice` if <Choice> children are used)
	- answer      the expected answer (number, string expression, or array)
	- tol         relative tolerance for numeric comparison (default 0.002)
	- vars        variable names, e.g. ['x','y'] (expr/bool)
	- domain      [min, max] interval where expressions are sampled (default [0.3, 2.7])
	- difficulty  easy | medium | hard
	- title       optional short title
	- placeholder optional input placeholder text
	- unit        optional unit shown after the input box, e.g. "m/s"
	- builds      lesson paths this exercise draws on, e.g. ['calculus/chain-rule', 'foundations/logarithms'];
	              shown as "Builds on" links (used by the multi-concept problems)
	- params      numbers that change between versions: { s: [16, 30, 2], x: [2, 5], k: { list: [2, 3, 5] } }
	              (see utils/params.js). Show them with <P e="..." /> in text and <M t={'...'} /> in maths;
	              `answer` may use them ("x*(s - 2*x)^2"). The lesson shows the default version first.
	- where       math.js condition the params must meet, e.g. "x < s/2" (values are redrawn until it holds)
	- mistakes    typical wrong answers with an explanation: [{ answer: '6x', why: 'You forgot the inner derivative.' }]
	              matched with the same checker; `why` may contain $LaTeX$

	Parameterised exercises: "Try another version" (after solving) draws new numbers, as practice;
	on the Review page every review draws a new version.

	Spaced repetition: the first time an exercise is solved, revealed or self-graded it joins the
	learner's review deck (see state/review.js), rated by how the attempt went.
-->
<script>
	import { untrack } from 'svelte';
	import { CircleCheck, Eye, EyeOff, CircleHelp, Repeat, ExternalLink, Shuffle } from '@lucide/svelte';
	import { dev } from '$app/env';
	import { checkAnswer, previewTex } from '#lib/utils/answers.js';
	import { progress } from '#lib/state/progress.svelte.js';
	import { href, lessonHref } from '#lib/utils/paths.js';
	import { getLesson } from '#lib/course/lessons.js';
	import { ratingFor, dueText, isDue, Rating } from '#lib/state/review.js';
	import { defaultValues, sample, newSeed, resolveAnswer, matchMistake, selfCheck } from '#lib/utils/params.js';
	import { questionText } from '#lib/ai/explain.js';
	import Tex from './Tex.svelte';
	import AnswerInput from './AnswerInput.svelte';
	import MathText from './MathText.svelte';
	import ExplainMistake from './ExplainMistake.svelte';
	import { getLessonContext, setExerciseContext } from './context.js';

	let {
		id,
		type = undefined,
		answer = undefined,
		tol = undefined,
		vars = undefined,
		domain = undefined,
		difficulty = undefined,
		title = undefined,
		placeholder = 'Your answer',
		unit = undefined,
		builds = undefined,
		params = undefined,
		where = undefined,
		mistakes = undefined,
		children
	} = $props();

	const lesson = getLessonContext();
	// ids are fixed for the life of the exercise
	const key = `${lesson?.path ?? 'preview'}#${untrack(() => id)}`;
	// On the review page only one exercise of the lesson is shown, as a fresh attempt.
	const reviewing = lesson?.review;
	const shown = !reviewing || reviewing.id === untrack(() => id);
	const number = lesson?.nextExerciseNumber() ?? 1;
	if (!reviewing) lesson?.exerciseKeys.push(key);

	/** @type {{ path: string, title: string }[]} */
	const buildsOn = (untrack(() => builds) ?? []).map((/** @type {string} */ path) => ({ path, title: getLesson(path)?.title ?? path }));

	// ----- state shared with <Hint>, <Choice>, <Solution> -----
	let hintCount = 0;
	let choiceCount = $state(0);
	let correctChoices = /** @type {number[]} */ ([]);
	/** @type {(string | undefined)[]} `why` of each choice */
	const choiceWhys = [];
	let stepCount = 0;
	let hasSolution = $state(false);
	const ui = $state({
		hintsShown: 0,
		selectedChoice: /** @type {number|null} */ (null),
		solutionShown: false,
		stepsOpen: false,
		stepsDone: 0,
		steps: /** @type {{ input: string, feedback: any, revealed: boolean }[]} */ ([]),
		helpUsed: 0
	});

	// ----- parameterised exercises: the numbers of the version shown -----
	const paramSpec = untrack(() => ({ params, where }));
	/** A new random version, or the default one if `where` can't be met. */
	function drawVariant() {
		const seed = newSeed();
		try {
			return { values: sample(/** @type {any} */ (paramSpec.params), paramSpec.where, seed), seed };
		} catch {
			return { values: defaultValues(/** @type {any} */ (paramSpec.params), paramSpec.where), seed: null };
		}
	}
	// The lesson shows the default version (stable server-rendered HTML); a review draws a new one.
	const variant = $state(!paramSpec.params ? { values: null, seed: null } : reviewing && shown ? drawVariant() : { values: defaultValues(paramSpec.params, paramSpec.where), seed: null });

	// Authoring safety net: in development, the expected answer must pass its own check, for
	// several versions of a parameterised exercise. (scripts/check-lessons.js reports these messages.)
	if (dev) {
		for (const b of buildsOn) if (!getLesson(b.path)) console.error(`Exercise "${untrack(() => id)}": builds={...} names an unknown lesson "${b.path}".`);
	}
	if (dev && untrack(() => answer !== undefined && type !== 'choice')) {
		const spec = untrack(() => ({ type, answer, tol, vars, domain, unit, mistakes, ...paramSpec }));
		for (const msg of selfCheck(spec)) console.error(`Exercise "${untrack(() => id)}": ${msg}`);
	} else if (dev && paramSpec.params) {
		for (const msg of selfCheck({ answer: 0, type: 'number', ...paramSpec }).filter((m) => m.startsWith('params'))) console.error(`Exercise "${untrack(() => id)}": ${msg}`);
	}

	setExerciseContext({
		registerHint: () => ++hintCount,
		registerChoice: (why) => {
			choiceWhys.push(why);
			return choiceCount++;
		},
		markCorrectChoice: (index) => correctChoices.push(index),
		registerSolution: () => (hasSolution = true),
		registerStep: () => stepCount++,
		ui,
		variant,
		paramSpec
	});

	/** The expected answer for the version shown. */
	const expected = $derived(resolveAnswer(answer, variant.values, type));

	const kind = $derived(type ?? (choiceCount > 0 ? 'choice' : answer === undefined ? 'self' : undefined));
	const isMathInput = $derived(!['text', 'bool', 'choice', 'self'].includes(kind ?? ''));

	let input = $state('');
	/** @type {{ correct: boolean, message?: string, invalid?: boolean, why?: string } | null} */
	let feedback = $state(null);
	/** The answer that got the current feedback, for "Explain my mistake". */
	let checkedAnswer = $state('');
	const solved = $derived(!reviewing && (progress.exercise(key)?.solved ?? false));
	/** @type {HTMLDivElement | undefined} */
	let bodyEl = $state();

	const praise = ['Correct.', 'Spot on.', 'Yes, that’s it.', 'Right.', 'Exactly.'];

	// ----- spaced repetition: one review is recorded per visit, at the first outcome -----
	let wrongAttempts = 0;
	let reviewed = $state(false);
	/** @type {string} */
	let nextReview = $state('');
	let addedToDeck = $state(false);

	/** @param {import('ts-fsrs').Grade} rating */
	function recordReview(rating) {
		if (reviewed || !lesson) return;
		reviewed = true;
		const card = progress.card(key);
		// An exercise that is already scheduled (re-solved in its lesson, or already reviewed in
		// another tab) doesn't count as a review: that would push it further out twice in one day.
		if (card && !isDue(card)) {
			if (reviewing) {
				nextReview = dueText(card);
				reviewing.onReviewed(rating);
			}
			return;
		}
		addedToDeck = !card;
		nextReview = dueText(progress.recordReview(key, rating));
		reviewing?.onReviewed(rating);
	}

	function toggleSolution() {
		ui.solutionShown = !ui.solutionShown;
		// Looking at the answer before getting it is a lapse (self-checked exercises are graded below).
		if (ui.solutionShown && kind !== 'self' && !feedback?.correct) recordReview(Rating.Again);
	}

	function check() {
		if (kind === 'choice') {
			if (ui.selectedChoice === null) {
				feedback = { correct: false, message: 'Pick an option first.' };
				return;
			}
			feedback = { correct: correctChoices.includes(ui.selectedChoice), why: choiceWhys[ui.selectedChoice] };
			checkedAnswer = choiceLabel(ui.selectedChoice);
		} else {
			const spec = { type: kind, answer: expected, tol, vars, domain, unit };
			feedback = checkAnswer(input, spec);
			// A listed mistake explains itself, before the generic messages.
			if (!feedback.correct && !feedback.invalid) {
				const why = matchMistake(input, mistakes, spec, variant.values);
				if (why) feedback.why = why;
			}
			checkedAnswer = input;
		}
		// Input that couldn't be read (a typo, a missing bracket) is not a wrong answer.
		if (feedback.invalid) return;
		// Exercises outside a lesson (the examples on the Help page) aren't saved.
		if (lesson) progress.recordAttempt(key, feedback.correct);
		if (feedback.correct) recordReview(ratingFor({ correct: true, wrongAttempts, hintsShown: ui.hintsShown + ui.helpUsed, solutionShown: ui.solutionShown, choice: kind === 'choice' }));
		else wrongAttempts++;
		if (feedback.correct) feedback.message = praise[Math.floor(Math.random() * praise.length)];
		else feedback.message ??= kind === 'choice' ? 'Not that one. Try again, or open a hint.' : 'Not quite. Try again, or open a hint.';
	}

	// Picking another option clears the old verdict.
	$effect(() => {
		ui.selectedChoice;
		untrack(() => {
			if (kind === 'choice' && feedback && !feedback.correct) feedback = null;
		});
	});

	/** For self-checked exercises: the learner grades themselves after reading the solution. */
	function selfGrade(/** @type {boolean} */ ok) {
		if (lesson) progress.recordAttempt(key, ok);
		recordReview(ok ? ratingFor({ correct: true, wrongAttempts: 0, hintsShown: ui.hintsShown + ui.helpUsed, solutionShown: false }) : Rating.Again);
		feedback = ok
			? { correct: true, message: 'Marked as solved.' }
			: { correct: false, message: 'Fair enough. Read the solution through, and it will come back for review soon.' };
	}

	/** Expected answer shown when there is no worked solution. */
	const answerText = $derived.by(() => {
		if (expected === undefined) return '';
		if (Array.isArray(expected)) return JSON.stringify(expected).replace(/,/g, ', ');
		return String(expected);
	});

	/** "B) 11": the option as text, for "Explain my mistake". @param {number} index */
	function choiceLabel(index) {
		const el = bodyEl?.querySelectorAll('.choice .content')[index];
		return `${String.fromCharCode(65 + index)}) ${el?.textContent?.trim() ?? ''}`;
	}

	/** Practice with new numbers. The review schedule is not touched (one review per visit). */
	function tryAnotherVersion() {
		const previous = JSON.stringify(variant.values);
		// draw again if the same numbers come up (small ranges)
		for (let i = 0; i < 5; i++) {
			Object.assign(variant, drawVariant());
			if (JSON.stringify(variant.values) !== previous) break;
		}
		input = '';
		feedback = null;
		checkedAnswer = '';
		ui.hintsShown = 0;
		ui.selectedChoice = null;
		ui.solutionShown = false;
		ui.stepsOpen = false;
		ui.stepsDone = 0;
		for (const step of ui.steps) Object.assign(step, { input: '', feedback: null, revealed: false });
	}

	/** What "Explain my mistake" sends (read at the click). */
	function explainInput() {
		const correct = kind === 'choice' ? correctChoices.map(choiceLabel).join(' or ') : answerText;
		return { question: bodyEl ? questionText(bodyEl) : '', values: variant.values, expected: correct, answer: checkedAnswer, unit };
	}
</script>

{#if shown}
<section class="exercise" class:solved id="exercise-{id}">
	<header>
		<span class="label">{reviewing ? 'Review' : `Exercise ${number}`}</span>
		{#if title}<span class="title">{title}</span>{/if}
		{#if difficulty}<span class="difficulty {difficulty}">{difficulty}</span>{/if}
		{#if solved}<span class="solved-badge"><CircleCheck size={16} /> Solved</span>{/if}
		{#if reviewing}
			<a class="in-lesson" href="{lessonHref(lesson?.path ?? '')}#exercise-{id}" target="_blank" title="Open this exercise in its lesson, with the text around it">
				In lesson <ExternalLink size={13} />
			</a>
		{/if}
	</header>

	<div class="body" bind:this={bodyEl}>
		{@render children?.()}

		<div class="answer-area">
			{#if kind === 'self'}
				<p class="muted">Work this out on paper, then compare with the solution.</p>
			{:else if kind !== 'choice'}
				<AnswerInput
					bind:value={input}
					oncheck={check}
					oninput={() => (feedback = null)}
					{unit}
					{placeholder}
					vars={vars ?? []}
					label="Answer to exercise {number}"
					preview={isMathInput}
				/>
			{/if}

			<div class="actions">
				{#if kind === 'choice'}
					<button class="btn primary" onclick={check}>Check</button>
				{/if}
				{#if hasSolution || answerText}
					<button class="btn ghost" onclick={toggleSolution} aria-expanded={ui.solutionShown}>
						{#if ui.solutionShown}<EyeOff size={15} /> Hide solution{:else}<Eye size={15} /> Show solution{/if}
					</button>
				{/if}
				{#if isMathInput && kind !== 'self'}
					<a class="help-link" href={href('/help#typing-answers')} target="_blank" title="How to type answers">
						<CircleHelp size={15} /> Typing math
					</a>
				{/if}
			</div>

			{#if feedback?.message || feedback?.why}
				<div class="feedback" class:correct={feedback.correct} role="status">
					{#if feedback.why && !feedback.correct && kind !== 'choice'}
						<MathText text={feedback.why} values={variant.values} />
					{:else}
						<p>{feedback.message}</p>
						{#if feedback.why}<div class="why"><MathText text={feedback.why} values={variant.values} /></div>{/if}
					{/if}
				</div>
			{/if}
			{#if feedback && !feedback.correct && !feedback.invalid && checkedAnswer}
				{#key checkedAnswer}
					<ExplainMistake input={explainInput} onask={() => ui.helpUsed++} />
				{/key}
			{/if}
			{#if paramSpec.params && (feedback?.correct || ui.solutionShown || solved || reviewed)}
				<button class="btn small ghost another" onclick={tryAnotherVersion} title="New numbers, same problem. Practice only: it doesn't change your review schedule.">
					<Shuffle size={14} /> Try another version
				</button>
			{/if}
			{#if nextReview}
				<p class="next-review"><Repeat size={14} /> {reviewing ? 'Next review' : addedToDeck ? 'Added to your review deck. You’ll see it again' : 'Reviewed. You’ll see it again'} {nextReview}.</p>
			{/if}

			{#if ui.solutionShown && !hasSolution && answerText}
				<div class="solution-box">
					<strong>Answer:</strong>
					{#if isMathInput && previewTex(answerText, vars ?? [])}<Tex math={previewTex(answerText, vars ?? [])} />{:else}<code>{answerText}</code>{/if}
				</div>
			{/if}

			{#if ui.solutionShown && kind === 'self' && !solved && !reviewed}
				<div class="self-grade" role="group" aria-label="Did you get it right?">
					<span>Did you get it right?</span>
					<button class="btn small" onclick={() => selfGrade(true)}>Yes</button>
					<button class="btn small ghost" onclick={() => selfGrade(false)}>Not yet</button>
				</div>
			{/if}
		</div>

		<!-- Revealed only afterwards: choosing the right idea is part of the problem. -->
		{#if buildsOn.length && (solved || feedback?.correct || ui.solutionShown)}
			<p class="builds">
				Builds on:
				{#each buildsOn as b, i (b.path)}<a href={lessonHref(b.path)}>{b.title}</a>{i < buildsOn.length - 1 ? ', ' : ''}{/each}
			</p>
		{/if}
	</div>
</section>
{/if}

<style>
	.exercise {
		margin: 2rem 0;
		border: 1px solid var(--border);
		border-left: 4px solid var(--accent);
		border-radius: var(--radius);
		background: var(--surface);
		box-shadow: var(--shadow-sm);
		overflow: hidden;
	}
	.exercise.solved {
		border-left-color: var(--success);
	}
	header {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.6rem 1.1rem;
		background: var(--accent-soft);
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.solved header {
		background: var(--success-soft);
	}
	.label {
		font-weight: 700;
		color: var(--accent-strong);
	}
	.solved .label {
		color: var(--success);
	}
	.title {
		font-weight: 600;
	}
	.difficulty {
		font-size: 0.75rem;
		padding: 0.1rem 0.5rem;
		border-radius: 999px;
		text-transform: capitalize;
		background: var(--surface);
		border: 1px solid var(--border);
	}
	.difficulty.easy { color: #2f855a; }
	.difficulty.medium { color: #b7791f; }
	.difficulty.hard { color: #c53030; }
	.solved-badge {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		color: var(--success);
		font-weight: 600;
	}
	.body {
		padding: 0.4rem 1.1rem 1rem;
		/* Flex ordering lets authors write <Solution> anywhere while it always shows last. */
		display: flex;
		flex-direction: column;
	}
	.body > :global(*) {
		order: 0;
	}
	.answer-area {
		order: 5 !important;
		margin-top: 0.75rem;
		font-family: var(--font-ui);
	}
	.body > :global(.solution) {
		order: 10 !important;
	}
	.actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.6rem;
		flex-wrap: wrap;
	}
	.help-link {
		margin-left: auto;
		font-size: 0.8rem;
		color: var(--text-muted);
		display: inline-flex;
		gap: 0.25rem;
		align-items: center;
	}
	.feedback {
		margin: 0.7rem 0 0;
		padding: 0.5rem 0.8rem;
		border-radius: 8px;
		background: var(--danger-soft);
		color: var(--danger);
		font-weight: 500;
	}
	.feedback.correct {
		background: var(--success-soft);
		color: var(--success);
	}
	.feedback p {
		margin: 0;
	}
	.why {
		margin-top: 0.3rem;
		font-weight: 400;
		color: var(--text);
	}
	.another {
		margin-top: 0.6rem;
	}
	.solution-box {
		margin-top: 0.7rem;
		padding: 0.6rem 0.9rem;
		border-radius: 8px;
		background: var(--bg-muted);
	}
	.next-review {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		margin: 0.5rem 0 0;
		font-size: 0.85rem;
		color: var(--text-muted);
	}
	.in-lesson {
		margin-left: auto;
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-size: 0.8rem;
	}
	.builds {
		order: 20 !important;
		margin: 0.9rem 0 0;
		padding-top: 0.6rem;
		border-top: 1px dashed var(--border);
		font: 0.82rem var(--font-ui);
		color: var(--text-muted);
	}
	.self-grade {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin-top: 0.7rem;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
