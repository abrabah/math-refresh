<!--
	Settings: the optional Anthropic API key for "Explain my mistake".
	The key is kept in this browser only (state/apikey.svelte.js).
-->
<script>
	import { onMount } from 'svelte';
	import { Settings, Sparkles, Trash2 } from '@lucide/svelte';
	import { apiKey } from '#lib/state/apikey.svelte.js';
	import { href } from '#lib/utils/paths.js';

	let draft = $state('');
	let message = $state('');
	// The saved key is only known in the browser; wait until mounted so the page hydrates cleanly.
	let mounted = $state(false);
	onMount(() => (mounted = true));

	/** "sk-ant-…a1b2": enough to recognise the key without showing it. */
	const masked = $derived(apiKey.saved ? `${apiKey.value.slice(0, 7)}…${apiKey.value.slice(-4)}` : '');

	function save() {
		if (!draft.trim()) return;
		apiKey.save(draft);
		draft = '';
		message = 'Saved. “Explain my mistake” now appears after a wrong answer.';
	}

	function remove() {
		apiKey.clear();
		message = 'Removed from this browser.';
	}
</script>

<svelte:head><title>Settings · Math Refresh</title></svelte:head>

<div class="page prose">
	<h1><Settings size={26} /> Settings</h1>

	<h2 id="ai-explanations"><Sparkles size={20} /> AI explanations (optional)</h2>
	<p>
		After a wrong answer, an <strong>Explain my mistake</strong> button can ask Claude, Anthropic's AI model,
		what went wrong. It points at the slip without giving the answer away. Asking counts like a hint for
		your review schedule.
	</p>
	<p>It uses your own Anthropic API key, so you pay for what you use (a few cents per explanation at most).
		Create a key at <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a>.</p>
	<ul>
		<li>The key is stored only in <strong>this browser's localStorage</strong>, on this device. It isn't part of the progress export.</li>
		<li>It is sent only to <strong>api.anthropic.com</strong>, with the exercise, the expected answer and your answer. This site has no server of its own.</li>
		<li>Anyone using this browser profile could use it. Don't save it on a shared computer.</li>
		<li>To remove it, press <strong>Remove key</strong> below (clearing this site's data also deletes it). You can also revoke the key on platform.claude.com.</li>
	</ul>

	{#if mounted}
		{#if apiKey.saved}
			<p class="status">A key is saved: <code>{masked}</code></p>
			<button class="btn ghost" onclick={remove}><Trash2 size={15} /> Remove key</button>
		{:else}
			<form
				class="key-form"
				onsubmit={(e) => {
					e.preventDefault();
					save();
				}}
			>
				<input type="password" bind:value={draft} placeholder="sk-ant-…" autocomplete="off" spellcheck="false" aria-label="Anthropic API key" />
				<button class="btn primary" type="submit">Save key</button>
			</form>
		{/if}
		{#if message}<p class="muted" role="status">{message}</p>{/if}
	{/if}

	<p class="muted">More about how the course works on the <a href={href('/help')}>Help</a> page.</p>
</div>

<style>
	.page {
		max-width: 800px;
		margin: 0 auto;
		padding: 2.5rem 1.5rem;
	}
	h1,
	h2 {
		display: flex;
		align-items: center;
		gap: 0.6rem;
	}
	.key-form {
		display: flex;
		gap: 0.5rem;
		max-width: 520px;
	}
	.key-form input {
		flex: 1;
		min-width: 0;
		font: 1rem var(--font-mono);
		padding: 0.5rem 0.8rem;
		border: 1.5px solid var(--border-strong);
		border-radius: 8px;
		background: var(--bg);
	}
	.status {
		font-family: var(--font-ui);
	}
	.muted {
		color: var(--text-muted);
	}
</style>
