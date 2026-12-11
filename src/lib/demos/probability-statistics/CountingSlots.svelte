<!--
	@component
	Static diagram: a row of slots filled one after another, with the number of choices in each,
	for the multiplication principle. Used by the counting lesson.

	<CountingSlots slots={[{ label: 'gold', n: 8, note: '8 finalists', class: 'fill-gold gold' }, …]} result="336" alt="…" caption="…" />
-->
<script>
	import { Figure } from '#components';

	let { slots, result = undefined, alt, caption = undefined } = $props();

	const w = 76;
	const step = 112;
	const total = $derived(slots.length * step + (result ? 90 : 0));
</script>

<Figure {alt} {caption} width={Math.min(560, total + 40)}>
	<svg viewBox="-10 0 {total + 20} 120">
		{#each slots as s, i}
			{@const x = i * step}
			<text x={x + w / 2} y="18" text-anchor="middle" class="small muted">{s.label}</text>
			<rect {x} y="28" width={w} height="50" rx="6" class={s.class ?? 'fill-blue blue'} />
			<text x={x + w / 2} y="61" text-anchor="middle" style="font-size: 22px">{s.n}</text>
			{#if s.note}<text x={x + w / 2} y="100" text-anchor="middle" class="small">{s.note}</text>{/if}
			{#if i < slots.length - 1}
				<text x={x + w + (step - w) / 2} y="60" text-anchor="middle" style="font-size: 20px">×</text>
			{/if}
		{/each}
		{#if result}
			<text x={slots.length * step - (step - w) + 14} y="60" style="font-size: 20px">= {result}</text>
		{/if}
	</svg>
</Figure>
