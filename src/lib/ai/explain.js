/**
 * "Explain my mistake": an optional explanation of a wrong answer by Claude, called from the
 * browser with the learner's own Anthropic API key (the site has no server).
 *
 * The official SDK (@anthropic-ai/sdk) is imported on demand, so it is only downloaded by
 * learners who use the feature. The key is stored by state/apikey.svelte.js.
 */

export const MODEL = 'claude-opus-5-5';

/** The tutor's instructions, in the course's voice (see STYLE.md). */
export const SYSTEM_PROMPT = `You are a patient maths tutor for Math Refresh, a self-paced course for adults refreshing their mathematics.

A learner has just given a wrong answer to an exercise. Explain what is wrong with their answer and nudge them toward the fix.

- Do NOT give the final answer, or a calculation that ends in it. Point to the step that went wrong, and the idea that fixes it.
- If their answer shows a recognisable slip (a sign, a forgotten factor, a unit, degrees for radians, a misread question), name it.
- If their answer differs only in form (rounding, an equivalent notation), say so.
- 3 to 6 sentences of plain prose: no headings, no lists, no bold. Talk to one person, using "you".
- Be brief and specific. No praise and no filler.
- Write maths in LaTeX between single dollar signs, like $x^2 + 1$.`;

/**
 * @typedef {object} ExplainInput
 * @property {string} question      the exercise text, with maths as $LaTeX$
 * @property {Record<string, number> | null} [values]  the variant's param values
 * @property {string} expected      the expected answer
 * @property {string} answer        what the learner answered
 * @property {string} [unit]        unit shown after the answer box
 */

/**
 * The request for one explanation (everything except the client).
 * @param {ExplainInput} input
 */
export function buildExplainRequest({ question, values, expected, answer, unit }) {
	const withUnit = (/** @type {string} */ s) => (unit && !s.includes(unit) ? `${s} ${unit}` : s);
	const parts = [`<exercise>\n${question.trim()}\n</exercise>`];
	if (values && Object.keys(values).length) {
		const list = Object.entries(values).map(([k, v]) => `${k} = ${v}`).join(', ');
		parts.push(`<variant>The numbers in this version of the exercise: ${list}</variant>`);
	}
	parts.push(`<expected_answer>${withUnit(expected)}</expected_answer>`);
	parts.push(`<learner_answer>${withUnit(answer)}</learner_answer>`);
	parts.push('Explain what is wrong with my answer, without giving me the expected answer.');
	return {
		model: MODEL,
		max_tokens: 2000,
		// Thinking is always on for this model (no `thinking` param); low effort keeps it quick.
		output_config: { effort: /** @type {const} */ ('low') },
		system: SYSTEM_PROMPT,
		messages: [{ role: /** @type {const} */ ('user'), content: parts.join('\n\n') }],
		// If a safety classifier declines the request, the API retries it on a fallback model.
		betas: ['server-side-fallback-2026-07-01'],
		fallbacks: /** @type {const} */ ('default')
	};
}

/**
 * Streams an explanation. Resolves to the full text; `onText` receives the text so far each
 * time it grows. Throws an Error whose message is meant for the learner.
 * @param {string} apiKey
 * @param {ExplainInput} input
 * @param {{ onText: (text: string) => void, signal?: AbortSignal }} opts
 */
export async function streamExplanation(apiKey, input, { onText, signal }) {
	const { default: Anthropic } = await import('@anthropic-ai/sdk');
	// The key is the learner's own; it is sent only to api.anthropic.com.
	const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
	let text = '';
	let message;
	try {
		const stream = client.beta.messages.stream(buildExplainRequest(input), { signal });
		stream.on('text', (delta) => {
			text += delta;
			onText(text);
		});
		message = await stream.finalMessage();
	} catch (err) {
		throw new Error(friendlyError(err, Anthropic), { cause: err });
	}
	if (message.stop_reason === 'refusal') {
		throw new Error('Claude declined to answer this one. Try the hints or the solution instead.');
	}
	return text;
}

/**
 * A message the learner can act on. Never includes the key.
 * @param {unknown} err @param {any} Anthropic the SDK's default export (for its error classes)
 */
export function friendlyError(err, Anthropic) {
	if (err instanceof Anthropic.AuthenticationError) return 'The API key was rejected. Check it on the Settings page.';
	if (err instanceof Anthropic.PermissionDeniedError) return 'This API key is not allowed to use this model.';
	if (err instanceof Anthropic.RateLimitError) return 'Too many requests (rate limit). Wait a minute and try again.';
	if (err instanceof Anthropic.APIUserAbortError) return 'Stopped.';
	if (err instanceof Anthropic.APIConnectionError) return 'Could not reach api.anthropic.com. Check your connection.';
	if (err instanceof Anthropic.APIError) return `The API returned an error${err.status ? ` (${err.status})` : ''}. Try again later.`;
	return 'Something went wrong. Try again later.';
}

/**
 * The text of an exercise for the prompt: the question, choices included, with KaTeX maths
 * turned back into $LaTeX$ (from KaTeX's MathML annotation), and without buttons, hints,
 * solution or answer box.
 * @param {HTMLElement} body the exercise body element
 */
export function questionText(body) {
	const clone = /** @type {HTMLElement} */ (body.cloneNode(true));
	const skip = '.answer-area, .hint, .hint-button, .solution, .steps, .builds, .report, svg, canvas, script, style';
	for (const el of clone.querySelectorAll(skip)) el.replaceWith('');
	for (const el of clone.querySelectorAll('.katex')) {
		const tex = el.querySelector('annotation[encoding="application/x-tex"]')?.textContent ?? el.textContent ?? '';
		const display = el.parentElement?.classList.contains('katex-display');
		el.replaceWith(display ? `\n$$${tex}$$\n` : `$${tex}$`);
	}
	for (const el of clone.querySelectorAll('.choice')) {
		const letter = el.querySelector('.letter')?.textContent ?? '';
		el.replaceWith(`\n${letter}) ${el.querySelector('.content')?.textContent?.trim() ?? ''}\n`);
	}
	for (const el of clone.querySelectorAll('p, li, figcaption, div')) el.append('\n');
	return (clone.textContent ?? '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n\n').trim();
}
