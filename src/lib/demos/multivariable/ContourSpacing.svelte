<!--
	@component
	Static diagram: level curves at heights c = 1, 2, 3, 4 of the paraboloid x² + y² (radii √c,
	crowding together) and of the cone √(x² + y²) (radii c, evenly spaced), drawn to the same scale.
	Used by the functions of several variables lesson.
-->
<script>
	import { Figure } from '#components';
	import MathText from './MathText.svelte';

	const s = 38; // px per unit, the same in both panels
	const cs = [1, 2, 3, 4];
	const left = { cx: 100, cy: 180 };
	const right = { cx: 375, cy: 180 };
</script>

<Figure
	alt="Two contour maps drawn to the same scale, for heights c = 1, 2, 3 and 4. Left, the paraboloid z = x² + y²: circles of radius 1, 1.41, 1.73 and 2, getting closer together further out. Right, the cone z = √(x² + y²): circles of radius 1, 2, 3 and 4, evenly spaced."
	caption="Same heights, c = 1 to 4. The bowl's rings crowd together as it steepens; the cone's stay evenly spaced."
	width={560}
>
	<svg viewBox="0 10 560 370">
		{#each [left, right] as p, i (i)}
			<line x1={p.cx - (i ? 170 : 90)} y1={p.cy} x2={p.cx + (i ? 170 : 90)} y2={p.cy} class="muted" stroke-width="1" />
			<line x1={p.cx} y1={p.cy - (i ? 165 : 90)} x2={p.cx} y2={p.cy + (i ? 165 : 90)} class="muted" stroke-width="1" />
			{#each cs as c (c)}
				{@const r = s * (i ? c : Math.sqrt(c))}
				<circle cx={p.cx} cy={p.cy} {r} fill="none" class={i ? 'green' : 'blue'} stroke-width="1.8" />
				<text x={p.cx + r + 2} y={p.cy + (c % 2 ? 14 : -5)} class="small {i ? 'green' : 'blue'}">{c}</text>
			{/each}
		{/each}
		<text x={left.cx} y={left.cy + 125} text-anchor="middle" class="blue"><MathText text="z = x² + y²" /></text>
		<text x={right.cx} y={right.cy + 185} text-anchor="middle" class="green"><MathText text="z = √(x² + y²)" /></text>
	</svg>
</Figure>
