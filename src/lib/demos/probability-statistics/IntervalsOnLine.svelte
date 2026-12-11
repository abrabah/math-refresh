<!--
	@component
	Static diagram: one or more intervals drawn above a number line, with an optional reference
	value as a dashed vertical line. Used by the confidence intervals and hypothesis testing lessons.

	<IntervalsOnLine min={496} max={508} ticks={[496, 500, 504, 508]} unit="g"
		intervals={[{ lo: 498.08, hi: 505.92, mid: 502, label: '95% interval', ends: true }]}
		reference={{ value: 500, label: 'label: 500 g' }} alt="…" caption="…" />

	Interval fields: lo, hi, mid (optional dot), label (above the interval), color (palette name,
	default 'blue'), ends (true to print lo and hi under the ends).
-->
<script>
	import { Figure } from '#components';

	/**
	 * @typedef {{ lo: number, hi: number, mid?: number, label?: string, color?: string, ends?: boolean }} Interval
	 */
	let {
		min,
		max,
		ticks = [],
		unit = '',
		axisLabel = '',
		/** @type {Interval[]} */ intervals,
		/** @type {{ value: number, label: string } | undefined} */ reference = undefined,
		alt,
		caption = undefined,
		width = 520
	} = $props();

	const hex = /** @type {Record<string, string>} */ ({
		blue: '#3d7dd8', red: '#e05d5d', green: '#2a9d8f', gold: '#d4a017', purple: '#7b61c9', ink: '#2b3445'
	});
	const L = 40, R = 480;
	const X = (/** @type {number} */ v) => L + ((v - min) / (max - min)) * (R - L);
	const rowH = 62;
	const top = $derived(reference ? 62 : 36);
	const rowY = (/** @type {number} */ i) => top + 14 + i * rowH;
	const axisY = $derived(rowY(intervals.length - 1) + 40);
	const H = $derived(axisY + (unit || axisLabel ? 46 : 32));
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="0 {reference ? 0 : 12} 520 {H - (reference ? 0 : 12)}">
		{#if reference}
			<line x1={X(reference.value)} y1={top - 18} x2={X(reference.value)} y2={axisY} class="ink dash" />
			<text x={X(reference.value)} y={top - 26} text-anchor="middle" style="paint-order: stroke; stroke: var(--surface, #fff); stroke-width: 6px">{reference.label}</text>
		{/if}

		{#each intervals as iv, i}
			{@const c = hex[iv.color ?? 'blue']}
			{@const y = rowY(i)}
			<line x1={X(iv.lo)} y1={y} x2={X(iv.hi)} y2={y} stroke={c} stroke-width="4" />
			<line x1={X(iv.lo)} y1={y - 9} x2={X(iv.lo)} y2={y + 9} stroke={c} stroke-width="2.5" />
			<line x1={X(iv.hi)} y1={y - 9} x2={X(iv.hi)} y2={y + 9} stroke={c} stroke-width="2.5" />
			{#if iv.mid !== undefined}
				<circle cx={X(iv.mid)} cy={y} r="5.5" fill={c} stroke="white" stroke-width="1.5" />
			{/if}
			{#if iv.label}
				<text x={(X(iv.lo) + X(iv.hi)) / 2} y={y - 16} text-anchor="middle" fill={c} style="paint-order: stroke; stroke: var(--surface, #fff); stroke-width: 6px">{iv.label}</text>
			{/if}
			{#if iv.ends}
				<text x={X(iv.lo)} y={y + 26} text-anchor="middle" class="small muted" style="paint-order: stroke; stroke: var(--surface, #fff); stroke-width: 6px">{iv.lo}</text>
				<text x={X(iv.hi)} y={y + 26} text-anchor="middle" class="small muted" style="paint-order: stroke; stroke: var(--surface, #fff); stroke-width: 6px">{iv.hi}</text>
			{/if}
		{/each}

		<line x1={L - 10} y1={axisY} x2={R + 10} y2={axisY} class="muted" stroke-width="1.5" />
		{#each ticks as t}
			<line x1={X(t)} y1={axisY} x2={X(t)} y2={axisY + 5} class="muted" stroke-width="1.2" />
			<text x={X(t)} y={axisY + 21} text-anchor="middle" class="small muted">{t}</text>
		{/each}
		{#if unit}
			<text x={R + 10} y={axisY + 40} text-anchor="end" class="small muted">{unit}</text>
		{/if}
		{#if axisLabel}
			<text x={R + 10} y={axisY + 40} text-anchor="end">{axisLabel}</text>
		{/if}
	</svg>
</Figure>
