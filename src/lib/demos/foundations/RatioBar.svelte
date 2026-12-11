<!--
	@component
	Static diagram: a total split in a ratio, drawn as a bar of equal parts (a bar model).
	The first quantity's parts are gold, the second's blue; braces give each share.

	<RatioBar parts={[1, 4]} names={['cement', 'sand']} total={30} unit="kg" />
-->
<script>
	import { Figure } from '#components';

	let { parts, names, total, unit = '' } = $props();

	const n = $derived(parts[0] + parts[1]);
	const x0 = 20;
	const L = 520;
	const y = 46;
	const bh = 40;
	const w = $derived(L / n);
	const one = $derived(total / n);
	const u = $derived(unit ? ` ${unit}` : '');
	const fmt = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();
	const split = $derived(x0 + parts[0] * w);
</script>

<Figure
	alt="A bar for the whole {total}{u}, cut into {n} equal parts of {fmt(one)}{u}. The first {parts[0]} {parts[0] === 1 ? 'part is' : 'parts are'} {names[0]}, {fmt(parts[0] * one)}{u}; the other {parts[1]} are {names[1]}, {fmt(parts[1] * one)}{u}."
	caption="{parts[0]} : {parts[1]} means {n} equal parts. Find one part, then count."
	width={560}
>
	<svg viewBox="0 0 560 160">
		<!-- the whole -->
		<path d="M{x0},{y - 10} v-8 H{x0 + L} v8" fill="none" class="ink" stroke-width="1.5" />
		<text x={x0 + L / 2} y={y - 24} text-anchor="middle">{total}{u}</text>

		{#each Array.from({ length: n }, (_, i) => i) as i}
			<rect x={x0 + i * w} y={y} width={w} height={bh} class={i < parts[0] ? 'fill-gold gold' : 'fill-blue blue'} />
			<text x={x0 + (i + 0.5) * w} y={y + 25} text-anchor="middle">{fmt(one)}</text>
		{/each}

		<!-- the two shares -->
		<path d="M{x0 + 2},{y + bh + 10} v8 H{split - 2} v-8" fill="none" class="gold" stroke-width="1.5" />
		<text x={(x0 + split) / 2} y={y + bh + 40} text-anchor="middle" class="gold">{names[0]}</text>
		<text x={(x0 + split) / 2} y={y + bh + 60} text-anchor="middle" class="gold">{fmt(parts[0] * one)}{u}</text>
		<path d="M{split + 2},{y + bh + 10} v8 H{x0 + L - 2} v-8" fill="none" class="blue" stroke-width="1.5" />
		<text x={(split + x0 + L) / 2} y={y + bh + 40} text-anchor="middle" class="blue">{names[1]}</text>
		<text x={(split + x0 + L) / 2} y={y + bh + 60} text-anchor="middle" class="blue">{fmt(parts[1] * one)}{u}</text>
	</svg>
</Figure>
