<!--
	@component
	A worked example with some steps left for the learner ("faded" worked example).
	Each step is a <Line>; a line with an `answer` shows its prompt and an input box instead
	of its content, until the learner answers it or presses "Show".

	<FadedExample title="Integrate x·eˣ by parts">
	<Line>Take $`u = x`$ and $`dv = e^x\,dx`$.</Line>
	<Line answer="1" prompt="du/dx =">So $`du = dx`$.</Line>
	<Line answer="e^x" prompt="v =">and $`v = e^x`$.</Line>
	<Line>Then $`\int x e^x\,dx = x e^x - e^x + C`$.</Line>
	</FadedExample>

	It is lesson prose, not an exercise: nothing is saved, it doesn't join the review deck, and
	it is hidden on the Review page like the rest of the lesson text.
-->
<script>
	import Callout from './Callout.svelte';

	let { title = undefined, children } = $props();
</script>

<Callout type="example" {title}>
	<p class="intro">Fill in the missing steps.</p>
	<ol class="faded-steps">{@render children?.()}</ol>
</Callout>

<style>
	.intro {
		margin: 0.4rem 0 0.3rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
	}
	.faded-steps {
		list-style: none;
		margin: 0;
		padding: 0;
	}
</style>
