<!--
	@component
	Static diagram: a rectangular solar panel with short side x, long side x + 7 and a 13 dm diagonal,
	which makes the angle θ with the long side. Used in the mixed problems (exercise "mix-7").
-->
<script>
	import { Figure } from '#components';

	const k = 26; // px per dm (sides 12 and 5)
	const W = 12 * k;
	const H = 5 * k;
	const x0 = 50;
	const y0 = 30;
	const th = Math.atan2(5, 12);
	const r = 52;
	const cols = Array.from({ length: 5 }, (_, i) => x0 + ((i + 1) * W) / 6);
	const rows = [y0 + H / 3, y0 + (2 * H) / 3];
	const m = 11;
</script>

<Figure
	alt="A rectangular solar panel. Its short side is labelled x and its long side x plus 7. A red diagonal of 13 decimetres runs from the bottom-left corner to the top-right corner, making the angle theta with the long bottom side."
	caption="The diagonal splits the panel into two right triangles with legs x and x + 7."
	width={440}
>
	<svg viewBox="10 {y0 - 15} {W + 75} {H + 55}">
		<rect x={x0} y={y0} width={W} height={H} class="fill-blue ink" />
		{#each cols as c}
			<line x1={c} y1={y0} x2={c} y2={y0 + H} class="blue" stroke-width="0.8" stroke-opacity="0.45" />
		{/each}
		{#each rows as rw}
			<line x1={x0} y1={rw} x2={x0 + W} y2={rw} class="blue" stroke-width="0.8" stroke-opacity="0.45" />
		{/each}
		<polyline points="{x0 + W - m},{y0 + H} {x0 + W - m},{y0 + H - m} {x0 + W},{y0 + H - m}" fill="none" class="ink" stroke-width="1.2" />

		<line x1={x0} y1={y0 + H} x2={x0 + W} y2={y0} class="red" stroke-width="2.5" />
		<path d="M{x0 + r},{y0 + H} A{r},{r} 0 0 0 {x0 + r * Math.cos(th)},{y0 + H - r * Math.sin(th)}" fill="none" class="gold" stroke-width="1.5" />

		<text x={x0 + r + 6} y={y0 + H - 6} class="var gold">θ</text>
		<text x={x0 + W / 2 - 6} y={y0 + H / 2 - 10} text-anchor="end" class="red">13 dm</text>
		<text x={x0 + W + 10} y={y0 + H / 2 + 6} class="var">x</text>
		<text x={x0 + W / 2} y={y0 + H + 24} text-anchor="middle"><tspan class="var">x</tspan> + 7</text>
	</svg>
</Figure>
