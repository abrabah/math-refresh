<!--
	@component
	Static diagram: the number families ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ as nested boxes, with a few
	members written in the part of each box that the smaller family doesn't reach.
-->
<script>
	import { Figure } from '#components';

	const boxes = [
		{ x: 10, y: 10, w: 520, h: 280, cls: 'fill-purple purple', sym: 'ℝ', name: 'real', tc: 'purple' },
		{ x: 26, y: 46, w: 384, h: 230, cls: 'fill-green green', sym: 'ℚ', name: 'rational', tc: 'green' },
		{ x: 42, y: 82, w: 254, h: 180, cls: 'fill-blue blue', sym: 'ℤ', name: 'integers', tc: 'blue' },
		{ x: 58, y: 118, w: 126, h: 130, cls: 'fill-gold gold', sym: 'ℕ', name: 'natural', tc: 'gold' }
	];
	const cols = [
		{ x: 121, items: ['1', '2', '7'] },
		{ x: 240, items: ['0', '−1', '−4'] },
		{ x: 353, items: ['¾', '−7/3', '0.25'] },
		{ x: 470, items: ['√2', 'π', 'e'] }
	];
</script>

<Figure
	alt="Four nested boxes. The outer box ℝ, the real numbers, contains ℚ, the rationals, which contains ℤ, the integers, which contains ℕ, the natural numbers. ℕ holds 1, 2 and 7. The part of ℤ outside ℕ holds 0, −1 and −4. The part of ℚ outside ℤ holds 3/4, −7/3 and 0.25. The part of ℝ outside ℚ, the irrationals, holds √2, π and e."
	caption="Each family sits inside the next. The strip of ℝ outside ℚ is where the irrationals live."
	width={520}
>
	<svg viewBox="0 0 540 300">
		{#each boxes as b}
			<rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" class={b.cls} />
			<text x={b.x + 12} y={b.y + 24} class={b.tc}><tspan font-size="19" font-weight="600">{b.sym}</tspan> {b.name}</text>
		{/each}
		<text x="470" y="142" text-anchor="middle" class="small muted">irrational</text>
		{#each cols as c}
			{#each c.items as t, i}
				<text x={c.x} y={176 + i * 28} text-anchor="middle" font-size="17">{t}</text>
			{/each}
		{/each}
	</svg>
</Figure>
