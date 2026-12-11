<!--
	@component
	"Explain my mistake": shown by <Exercise> after a wrong answer, only when the learner has
	saved their own Anthropic API key (Settings page). Streams a short explanation from Claude.
	See ai/explain.js.
-->
<script>
	import { Sparkles, Square } from '@lucide/svelte';
	import { apiKey } from '#lib/state/apikey.svelte.js';
	// small; it loads the Anthropic SDK itself, on the first request
	import { streamExplanation } from '#lib/ai/explain.js';
	import MathText from './MathText.svelte';

	/**
	 * @type {{ input: () => import('#lib/ai/explain.js').ExplainInput, onask: () => void }}
	 * input: what to send, read at the click; onask: called once per request (counts like a hint)
	 */
	let { input, onask } = $props();

	let text = $state('');
	let error = $state('');
	let busy = $state(false);
	/** @type {AbortController | null} */
	let controller = null;

	async function ask() {
		onask();
		text = '';
		error = '';
		busy = true;
		controller = new AbortController();
		try {
			await streamExplanation(apiKey.value, input(), { onText: (t) => (text = t), signal: controller.signal });
		} catch (err) {
			error = /** @type {Error} */ (err).message;
		} finally {
			busy = false;
			controller = null;
		}
	}
</script>

{#if apiKey.saved}
	<div class="explain">
		{#if busy}
			<button class="btn small ghost" onclick={() => controller?.abort()}><Square size={13} /> Stop</button>
		{:else}
			<button class="btn small ghost" onclick={ask} title="Ask Claude, using your own API key. Counts like a hint.">
				<Sparkles size={14} /> Explain my mistake
			</button>
		{/if}
		{#if text || busy}
			<div class="answer" aria-live="polite">
				{#if text}<MathText {text} />{:else}<p class="muted">Thinking…</p>{/if}
			</div>
		{/if}
		{#if error}<p class="error" role="status">{error}</p>{/if}
	</div>
{/if}

<style>
	.explain {
		margin-top: 0.6rem;
	}
	.answer {
		margin-top: 0.5rem;
		padding: 0.6rem 0.9rem;
		border-radius: 8px;
		background: var(--accent-soft);
		font-family: var(--font-body, inherit);
	}
	.error {
		margin: 0.4rem 0 0;
		color: var(--danger);
		font-size: 0.9rem;
	}
	.muted {
		margin: 0;
		color: var(--text-muted);
	}
</style>
