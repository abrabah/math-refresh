<!--
	@component
	Static diagram: one minute chopped into n slivers, each holding an event with probability λ/n,
	for n = 10, n = 40 and in the limit. Used by the discrete-distributions lesson.
-->
<script>
	import { Figure } from '#components';

	const times = [0.17, 0.48, 0.86]; // when the events happen, as fractions of the minute
	const x0 = 70;
	const W = 440;
	const rows = [
		{ n: 10, label: 'n = 10', y: 46 },
		{ n: 40, label: 'n = 40', y: 96 }
	];
	const hit = (/** @type {number} */ n, /** @type {number} */ i) => times.some((t) => Math.floor(t * n) === i);
</script>

<Figure
	alt="Three copies of a one-minute interval. The first is cut into 10 slivers and the second into 40; in each, the slivers that hold an event are shaded red with a dot. The third is an unbroken line with three event dots at exact moments, labelled n → ∞."
	caption="Finer slivers, each with a smaller chance λ/n of an event. In the limit the count is Poisson."
	width={560}
>
	<svg viewBox="0 0 540 170">
		<defs>
			<marker id="poisson-slivers-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>
		<line x1={x0} y1="16" x2={x0 + W} y2="16" class="muted" stroke-width="1.2" marker-start="url(#poisson-slivers-arrow)" marker-end="url(#poisson-slivers-arrow)" />
		<rect x={x0 + W / 2 - 34} y="8" width="68" height="16" fill="#fff" stroke="none" />
		<text x={x0 + W / 2} y="21" text-anchor="middle" class="small muted">1 minute</text>

		{#each rows as r}
			{@const w = W / r.n}
			<text x={x0 - 10} y={r.y + 18} text-anchor="end"><tspan class="var">n</tspan> = {r.n}</text>
			{#each Array(r.n) as _, i}
				<rect x={x0 + i * w} y={r.y} width={w} height="26" class={hit(r.n, i) ? 'fill-red muted' : 'fill-blue muted'} stroke-width="1" />
			{/each}
			{#each times as t}
				<circle cx={x0 + (Math.floor(t * r.n) + 0.5) * w} cy={r.y + 13} r="4" class="red" fill="#e05d5d" />
			{/each}
		{/each}

		<text x={x0 - 10} y="155" text-anchor="end"><tspan class="var">n</tspan> → ∞</text>
		<line x1={x0} y1="150" x2={x0 + W} y2="150" class="ink" stroke-width="1.5" />
		<line x1={x0} y1="143" x2={x0} y2="157" class="ink" stroke-width="1.5" />
		<line x1={x0 + W} y1="143" x2={x0 + W} y2="157" class="ink" stroke-width="1.5" />
		{#each times as t}
			<circle cx={x0 + t * W} cy="150" r="5" class="red" fill="#e05d5d" />
		{/each}
	</svg>
</Figure>
