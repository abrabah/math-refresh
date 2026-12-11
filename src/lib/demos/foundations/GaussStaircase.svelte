<!--
	@component
	Static diagram: Gauss's trick as a picture. A staircase of 1 + 2 + … + n squares and a copy
	turned upside down fill an n by (n + 1) rectangle, so the sum is n(n + 1)/2.

	<GaussStaircase n={5} />
-->
<script>
	import { Figure } from '#components';

	let { n = 5 } = $props();

	const c = 36; // cell size
	const ox = 60;
	const oy = 34;
	const cols = $derived(Array.from({ length: n }, (_, i) => i));
	const terms = $derived(cols.map((i) => i + 1).join(' + '));
</script>

<Figure
	alt="A grid {n} columns wide and {n + 1} rows tall. Blue squares form a staircase rising from the bottom: 1, 2, …, {n} squares in the columns. Red squares hang from the top: {n}, …, 2, 1. Every column holds {n + 1} squares, so the two staircases together fill the {n} by {n + 1} rectangle."
	caption="Two copies of {terms} fill a {n} × {n + 1} rectangle, so one copy is {n} × {n + 1} / 2 = {(n * (n + 1)) / 2}."
	width={340}
>
	<svg viewBox="0 0 {ox + n * c + 50} {oy + (n + 1) * c + 34}">
		{#each cols as i}
			{#each Array.from({ length: n + 1 }, (_, j) => j) as j}
				{@const blue = j >= n - i}
				<rect x={ox + i * c} y={oy + j * c} width={c} height={c} class={blue ? 'fill-blue blue' : 'fill-red red'} stroke-width="1.5" />
			{/each}
			<!-- how many in each column: forwards at the bottom, backwards at the top -->
			<text x={ox + (i + 0.5) * c} y={oy + (n + 1) * c + 22} text-anchor="middle" class="blue">{i + 1}</text>
			<text x={ox + (i + 0.5) * c} y={oy - 10} text-anchor="middle" class="red">{n - i}</text>
		{/each}
		<!-- outline and side -->
		<rect x={ox} y={oy} width={n * c} height={(n + 1) * c} fill="none" class="ink" />
		<text x={ox + n * c + 12} y={oy + ((n + 1) * c) / 2 + 5}>{n + 1}</text>
	</svg>
</Figure>
