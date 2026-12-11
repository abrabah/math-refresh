<!--
	@component
	Static diagram: a rod of length 1, heated along its length, ends held at u = 0, with the grid
	x = 0, ¼, ½, ¾, 1 and the three interior unknowns u₁, u₂, u₃.
-->
<script>
	import { Figure } from '#components';

	const X = (/** @type {number} */ x) => 70 + x * 400;
	const y = 110;
	const xs = [0, 0.25, 0.5, 0.75, 1];
	const lab = ['0', '¼', '½', '¾', '1'];
	const heat = Array.from({ length: 9 }, (_, i) => 0.06 + i * 0.11);
</script>

<Figure
	alt="A horizontal rod from x = 0 to x = 1, heated evenly from below (a row of small orange arrows). Grid points at x = 0, 1/4, 1/2, 3/4 and 1. The two end points are held at u = 0. The three interior points carry the unknowns u1, u2 and u3."
	caption="Three interior unknowns; the ends are fixed at 0."
	width={540}
>
	<svg viewBox="0 30 540 170">
		<defs>
			<marker id="rod-heat" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#f4a261" stroke="none" />
			</marker>
		</defs>
		<rect x={X(0)} y={y - 9} width={X(1) - X(0)} height="18" rx="3" class="fill-orange" stroke="#8a94a6" stroke-width="1.5" />
		{#each heat as h}
			<line x1={X(h)} y1={y + 44} x2={X(h)} y2={y + 14} class="orange" stroke-width="1.8" marker-end="url(#rod-heat)" />
		{/each}
		<!-- clamped ends -->
		{#each [0, 1] as e}
			<line x1={X(e)} y1={y - 30} x2={X(e)} y2={y + 30} class="ink" stroke-width="3" />
			<text x={X(e) + (e ? 10 : -10)} y={y - 30} text-anchor={e ? 'start' : 'end'} class="blue"><tspan class="var">u</tspan> = 0</text>
		{/each}
		{#each xs as x, i}
			<circle cx={X(x)} cy={y} r="5.5" fill={i === 0 || i === 4 ? '#3d7dd8' : '#2b3445'} stroke="white" stroke-width="1.5" />
			<text x={X(x)} y={y + 66} text-anchor="middle">{lab[i]}</text>
			{#if i > 0 && i < 4}
				<text x={X(x)} y={y - 20} text-anchor="middle"><tspan class="var">u</tspan><tspan dy="4" font-size="12">{i}</tspan></text>
			{/if}
		{/each}
		<text x={X(1) + 24} y={y + 66} class="var">x</text>
	</svg>
</Figure>
