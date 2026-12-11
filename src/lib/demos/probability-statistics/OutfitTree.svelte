<!--
	@component
	Static diagram: the multiplication principle as a tree. 4 shirts, each branching to 3 pairs of
	trousers, gives 12 leaves. Used by the counting lesson.
-->
<script>
	import { Figure } from '#components';

	const leafY = (/** @type {number} */ i) => 40 + i * 21 + Math.floor(i / 3) * 6;
	const shirts = [1, 2, 3, 4].map((n, j) => ({ n, y: (leafY(3 * j) + leafY(3 * j + 2)) / 2 }));
	const fills = ['fill-blue blue', 'fill-red red', 'fill-green green', 'fill-gold gold'];
	const rootY = (leafY(0) + leafY(11)) / 2;
	const xr = 40;
	const xs = 170;
	const xl = 300;
</script>

<Figure
	alt="A tree diagram. From a starting point, 4 branches lead to shirts 1 to 4. Each shirt branches 3 ways to trousers a, b and c, giving 12 leaves labelled 1a, 1b, 1c up to 4c. A bracket says 4 × 3 = 12."
	caption="Four shirts, each with three pairs of trousers: count the leaves, 4 × 3 = 12."
	width={440}
>
	<svg viewBox="20 0 420 300">
		<text x={xs} y="16" text-anchor="middle" class="small muted">shirt</text>
		<text x={xl} y="16" text-anchor="middle" class="small muted">trousers</text>
		<circle cx={xr} cy={rootY} r="4" class="ink" />
		{#each shirts as s, j}
			<line x1={xr + 3} y1={rootY} x2={xs - 13} y2={s.y} class="muted" stroke-width="1.5" />
			{#each [0, 1, 2] as k}
				<line x1={xs + 13} y1={s.y} x2={xl - 16} y2={leafY(3 * j + k)} class="muted" stroke-width="1.2" />
				<text x={xl} y={leafY(3 * j + k) + 5} text-anchor="middle">{s.n}{'abc'[k]}</text>
			{/each}
			<circle cx={xs} cy={s.y} r="13" class={fills[j]} stroke-width="1.8" />
			<text x={xs} y={s.y + 5} text-anchor="middle">{s.n}</text>
		{/each}
		<path d="M 326 {leafY(0) - 8} h 8 V {leafY(11) + 8} h -8" fill="none" class="ink" stroke-width="1.5" />
		<text x="344" y={rootY + 5}>4 × 3 = 12</text>
	</svg>
</Figure>
