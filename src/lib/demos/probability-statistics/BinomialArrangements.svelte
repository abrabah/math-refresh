<!--
	@component
	Static diagram: every sequence of n trials with exactly k successes, each with the same
	probability p^k (1 − p)^(n − k). Used by the discrete-distributions lesson.

	<BinomialArrangements n={4} k={2} />
-->
<script>
	import { Figure } from '#components';

	let { n = 4, k = 2 } = $props();

	/** all sequences of n trials with k successes, as arrays of booleans */
	const seqs = $derived(
		Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => Boolean(m & (1 << (n - 1 - i)))))
			.filter((s) => s.filter(Boolean).length === k)
			.reverse()
	);
	const sup = (/** @type {number} */ e) => (e === 1 ? '' : String(e).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]));
	const cols = 2;
	const sq = 28;
	const rowH = 42;
	const colW = $derived(n * (sq + 5) + 150);
	const rows = $derived(Math.ceil(seqs.length / cols));
</script>

<Figure
	alt="All {seqs.length} sequences of {n} trials with exactly {k} successes, drawn as rows of squares with S for success in green and F for failure. Each row is labelled with the same probability, p to the {k} times (1 − p) to the {n - k}."
	caption="Each arrangement has the same probability; there are C({n}, {k}) = {seqs.length} of them."
	width={Math.min(560, cols * colW)}
>
	<svg viewBox="0 0 {cols * colW} {rows * rowH + 10}">
		{#each seqs as s, i}
			{@const x0 = 10 + Math.floor(i / rows) * colW}
			{@const y0 = 10 + (i % rows) * rowH}
			{#each s as win, j}
				<rect x={x0 + j * (sq + 5)} y={y0} width={sq} height={sq} rx="3" class={win ? 'fill-green green' : 'fill-red red'} stroke-width="1.5" />
				<text x={x0 + j * (sq + 5) + sq / 2} y={y0 + sq / 2 + 5} text-anchor="middle" class={win ? 'green' : 'red'}>{win ? 'S' : 'F'}</text>
			{/each}
			<text x={x0 + n * (sq + 5) + 8} y={y0 + sq / 2 + 5} class="muted"><tspan class="var">p</tspan>{sup(k)}(1 − <tspan class="var">p</tspan>){sup(n - k)}</text>
		{/each}
	</svg>
</Figure>
