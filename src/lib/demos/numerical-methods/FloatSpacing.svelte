<!--
	@component
	Static diagram: the floating-point numbers of a toy format with 3 fraction bits, from 1 to 8,
	on a number line. Eight numbers in each binade, so the gap doubles at 2 and again at 4.
-->
<script>
	import { Figure } from '#components';

	const X = (/** @type {number} */ v) => 30 + (v - 1) * 72; // 1 → 30, 8 → 534
	const y = 70;
	/** @type {{ lo: number, gap: number, label: string, cls: string }[]} */
	const binades = [
		{ lo: 1, gap: 1 / 8, label: '⅛', cls: 'blue' },
		{ lo: 2, gap: 1 / 4, label: '¼', cls: 'green' },
		{ lo: 4, gap: 1 / 2, label: '½', cls: 'red' }
	];
	const ticks = binades.flatMap((b) => Array.from({ length: 8 }, (_, i) => ({ v: b.lo + i * b.gap, cls: b.cls })));
</script>

<Figure
	alt="A number line from 1 to 8 with tick marks at every number of a toy floating-point format with 3 fraction bits. Between 1 and 2 the ticks are 1/8 apart, between 2 and 4 they are 1/4 apart, between 4 and 8 they are 1/2 apart. Each stretch holds 8 numbers."
	caption="A toy format with 3 fraction bits: 8 numbers per doubling, so the gap doubles too."
	width={580}
>
	<svg viewBox="0 10 564 110">
		<line x1={X(1) - 10} y1={y} x2={X(8) + 14} y2={y} class="muted" stroke-width="1.5" />
		{#each ticks as t}
			<line x1={X(t.v)} y1={y - 9} x2={X(t.v)} y2={y + 9} class={t.cls} stroke-width="2" />
		{/each}
		<line x1={X(8)} y1={y - 9} x2={X(8)} y2={y + 9} class="red" stroke-width="2" />

		{#each [1, 2, 4, 8] as v}
			<text x={X(v)} y={y + 30} text-anchor="middle">{v}</text>
		{/each}

		<!-- gap labels: a bracket over one gap in each stretch -->
		{#each binades as b}
			{@const a = X(b.lo + 3 * b.gap)}
			{@const c = X(b.lo + 4 * b.gap)}
			<path d="M{a},{y - 16} v-6 H{c} v6" fill="none" class={b.cls} stroke-width="1.5" />
			<text x={(a + c) / 2} y={y - 30} text-anchor="middle" class={b.cls}>gap {b.label}</text>
		{/each}
	</svg>
</Figure>
