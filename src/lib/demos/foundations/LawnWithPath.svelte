<!--
	@component
	Static diagram: a rectangular lawn with a path of width x all the way round it.

	<LawnWithPath length="10" width="6" />
-->
<script>
	import { Figure } from '#components';

	let { length = '10', width = '6', unit = 'm' } = $props();

	const p = 44; // drawn path width
	const L = 300; // drawn lawn length (10 : 6)
	const W = 180;
	const ox = 30; // outer top-left
	const oy = 20;
	const lx = ox + p; // lawn top-left
	const ly = oy + p;
	const u = $derived(unit ? ` ${unit}` : '');
</script>

<Figure
	alt="A {length} by {width}{u} rectangular lawn with a path of width x running all the way round it. The path's width x is marked on all four sides."
	caption="The path adds x on both ends of each side of the lawn."
	width={460}
>
	<svg viewBox="0 0 {2 * ox + L + 2 * p} {2 * oy + W + 2 * p}">
		<defs>
			<marker id="lawn-path-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>
		<rect x={ox} y={oy} width={L + 2 * p} height={W + 2 * p} class="fill-gold gold" />
		<rect x={lx} y={ly} width={L} height={W} class="fill-green green" />

		<!-- path width x on all four sides -->
		{#each [[lx + L * 0.72, oy, lx + L * 0.72, ly, 'v'], [lx + L * 0.72, ly + W, lx + L * 0.72, ly + W + p, 'v'], [ox, ly + W * 0.62, lx, ly + W * 0.62, 'h'], [lx + L, ly + W * 0.62, lx + L + p, ly + W * 0.62, 'h']] as [x1, y1, x2, y2, dir]}
			<line {x1} {y1} {x2} {y2} class="ink" stroke-width="1.3" marker-start="url(#lawn-path-arrow)" marker-end="url(#lawn-path-arrow)" />
			{#if dir === 'v'}
				<text x={+x1 + 8} y={(+y1 + +y2) / 2 + 6} class="var">x</text>
			{:else}
				<text x={(+x1 + +x2) / 2} y={+y1 - 7} text-anchor="middle" class="var">x</text>
			{/if}
		{/each}

		<!-- the lawn's sides -->
		<text x={lx + L / 2} y={ly + 24} text-anchor="middle">{length}{u}</text>
		<text x={lx + 12} y={ly + W / 2 + 5}>{width}{u}</text>
		<text x={lx + L / 2} y={ly + W / 2 + 5} text-anchor="middle" class="green">lawn</text>
		<text x={ox + 70} y={ly + W + p / 2 + 5} text-anchor="middle" class="gold">path</text>
	</svg>
</Figure>
