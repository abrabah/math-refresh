<!--
	@component
	A highlighted box for definitions, theorems, examples, tips, etc.

	<Callout type="definition" title="Derivative">

	The derivative of $`f`$ at $`a`$ is ...

	</Callout>

	Types: definition, theorem, example, key (key idea), tip, warning, history, engineering (real-world use), note
-->
<script>
	import { BookOpen, Sigma, PenLine, KeyRound, Lightbulb, TriangleAlert, Landmark, Wrench, Info } from '@lucide/svelte';

	let { type = 'note', title = undefined, children } = $props();

	const styles = {
		definition: { icon: BookOpen, label: 'Definition', color: '#3d7dd8' },
		theorem: { icon: Sigma, label: 'Theorem', color: '#7b61c9' },
		example: { icon: PenLine, label: 'Example', color: '#2a9d8f' },
		key: { icon: KeyRound, label: 'Key idea', color: '#d4a017' },
		tip: { icon: Lightbulb, label: 'Tip', color: '#43aa8b' },
		warning: { icon: TriangleAlert, label: 'Watch out', color: '#e07a5f' },
		history: { icon: Landmark, label: 'A bit of history', color: '#8d6e63' },
		engineering: { icon: Wrench, label: 'In the real world', color: '#577590' },
		note: { icon: Info, label: 'Note', color: '#6b7280' }
	};
	const style = $derived(styles[/** @type {keyof typeof styles} */ (type)] ?? styles.note);
</script>

<aside class="callout {type}" style="--c: {style.color}">
	<div class="head">
		<style.icon size={17} />
		<span class="label">{style.label}</span>
		{#if title}<span class="title">{title}</span>{/if}
	</div>
	<div class="content">{@render children?.()}</div>
</aside>

<style>
	.callout {
		margin: 1.5rem 0;
		padding: 0.75rem 1.1rem;
		border-radius: var(--radius);
		background: color-mix(in srgb, var(--c) 7%, white);
		border: 1px solid color-mix(in srgb, var(--c) 25%, white);
	}
	.head {
		display: flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--c);
		font-family: var(--font-ui);
		font-size: 0.85rem;
	}
	.label {
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.title {
		font-weight: 600;
		color: var(--text);
		font-size: 0.95rem;
	}
	.title::before {
		content: '·';
		margin-right: 0.45rem;
		color: var(--c);
	}
	.content :global(p:first-child) {
		margin-top: 0.4rem;
	}
	.content :global(p:last-child) {
		margin-bottom: 0.2rem;
	}
</style>
