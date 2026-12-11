<!--
	@component
	Static diagram: the tree of three coin tosses, with its 8 outcomes at the leaves and the
	outcomes with exactly two heads highlighted. Used by the probability-basics lesson.
-->
<script>
	import { Figure } from '#components';

	const xs = [36, 150, 260, 370]; // root, toss 1, 2, 3
	const leafY = (/** @type {number} */ i) => 44 + i * 33;
	/** nodes at depth d (1..3): 2^d of them, each covering 8 / 2^d leaves */
	const level = (/** @type {number} */ d) =>
		Array.from({ length: 2 ** d }, (_, j) => {
			const span = 8 / 2 ** d;
			const y = (leafY(j * span) + leafY(j * span + span - 1)) / 2;
			return { x: xs[d], y, side: j % 2 === 0 ? 'H' : 'T', path: j };
		});
	const levels = [[{ x: xs[0], y: (leafY(0) + leafY(7)) / 2, side: '', path: 0 }], level(1), level(2), level(3)];
	const outcomes = Array.from({ length: 8 }, (_, i) =>
		[4, 2, 1].map((b) => (i & b ? 'T' : 'H')).join('')
	);
	const two = (/** @type {string} */ o) => [...o].filter((c) => c === 'H').length === 2;
</script>

<Figure
	alt="A tree diagram for three coin tosses. From a starting point, two branches lead to H and T for the first toss; each of those splits into H and T for the second toss, and again for the third, giving 8 leaves: HHH, HHT, HTH, HTT, THH, THT, TTH, TTT. The three outcomes with exactly two heads, HHT, HTH and THH, are highlighted in red."
	caption="Each path through the tree is one outcome. Three of the eight have exactly two heads."
	width={460}
>
	<svg viewBox="10 0 470 310">
		{#each ['1st toss', '2nd toss', '3rd toss'] as t, i}
			<text x={xs[i + 1]} y="16" text-anchor="middle" class="small muted">{t}</text>
		{/each}

		<!-- branches -->
		{#each [1, 2, 3] as d}
			{#each levels[d] as n}
				{@const parent = levels[d - 1][Math.floor(n.path / 2)]}
				<line x1={parent.x + (d === 1 ? 3 : 12)} y1={parent.y} x2={n.x - 12} y2={n.y} class="muted" stroke-width="1.5" />
			{/each}
		{/each}
		<circle cx={xs[0]} cy={levels[0][0].y} r="4" class="ink" />

		<!-- nodes -->
		{#each [1, 2, 3] as d}
			{#each levels[d] as n}
				<circle cx={n.x} cy={n.y} r="12" fill="#fff" class={n.side === 'H' ? 'blue' : 'orange'} stroke-width="1.8" />
				<text x={n.x} y={n.y + 5} text-anchor="middle">{n.side}</text>
			{/each}
		{/each}

		<!-- outcomes -->
		{#each outcomes as o, i}
			{#if two(o)}
				<rect x="396" y={leafY(i) - 12} width="58" height="24" rx="4" class="fill-red red" stroke-width="1.5" />
			{/if}
			<line x1="384" y1={leafY(i)} x2="394" y2={leafY(i)} class="muted" stroke-width="1" />
			<text x="425" y={leafY(i) + 5} text-anchor="middle" class={two(o) ? 'red' : ''}>{o}</text>
		{/each}
	</svg>
</Figure>
