<!--
	@component
	Static diagram: a box of 20 circuit boards, 3 of them defective, with one possible sample of 4
	outlined. Used by the counting lesson.
-->
<script>
	import { Figure } from '#components';

	const cols = 5;
	const bw = 46;
	const bh = 32;
	const gap = 10;
	const defective = [3, 9, 16];
	const sampled = [1, 7, 14, 17];
	const boards = Array.from({ length: 20 }, (_, i) => ({
		x: 20 + (i % cols) * (bw + gap),
		y: 20 + Math.floor(i / cols) * (bh + gap),
		bad: defective.includes(i),
		picked: sampled.includes(i)
	}));
	const lx = 20 + cols * (bw + gap) + 24; // legend
</script>

<Figure
	alt="Twenty circuit boards in a 5 by 4 grid. Three are red with a cross: the defective ones. The other seventeen are green. Four green boards have a thick blue outline: one possible sample of 4, which contains no defective board."
	caption="One of the 4845 possible samples of 4. This one misses all three bad boards, and about half of all samples do."
	width={480}
>
	<svg viewBox="0 0 480 196">
		{#each boards as b}
			{#if b.picked}
				<rect x={b.x - 5} y={b.y - 5} width={bw + 10} height={bh + 10} rx="6" fill="none" class="blue" stroke-width="3" />
			{/if}
			<rect x={b.x} y={b.y} width={bw} height={bh} rx="3" class={b.bad ? 'fill-red red' : 'fill-green green'} stroke-width="1.5" />
			<rect x={b.x + 16} y={b.y + 9} width="14" height="14" class={b.bad ? 'red' : 'green'} fill="none" stroke-width="1.2" />
			{#if b.bad}
				<path d="M {b.x + 9} {b.y + 7} l 28 18 M {b.x + 37} {b.y + 7} l -28 18" class="red" stroke-width="2" />
			{/if}
		{/each}

		<!-- legend -->
		<rect x={lx} y="34" width="26" height="18" rx="2" class="fill-green green" stroke-width="1.5" />
		<text x={lx + 36} y="48">good (17)</text>
		<rect x={lx} y="80" width="26" height="18" rx="2" class="fill-red red" stroke-width="1.5" />
		<text x={lx + 36} y="94" class="red">defective (3)</text>
		<rect x={lx - 3} y="123" width="32" height="24" rx="4" fill="none" class="blue" stroke-width="3" />
		<text x={lx + 36} y="140" class="blue">sampled (4)</text>
	</svg>
</Figure>
