<!--
	@component
	Static diagram: Chebyshev nodes as equally spaced points on a semicircle, dropped onto [−1, 1].
	<ChebyshevNodes n={8} />   draws the n + 1 nodes
-->
<script>
	import { Figure } from '#components';

	let { n = 8 } = $props();

	const R = 210;
	const cx = 260;
	const cy = 250;
	const nodes = $derived(
		Array.from({ length: n + 1 }, (_, i) => {
			const th = ((2 * i + 1) * Math.PI) / (2 * (n + 1));
			return { th, x: cx + R * Math.cos(th), y: cy - R * Math.sin(th) };
		})
	);
	const arc = `M${cx + R},${cy} A${R},${R} 0 0 0 ${cx - R},${cy}`;
	// equal-angle mark between the first two radii
	const a0 = $derived(nodes[0].th);
	const a1 = $derived(nodes[1].th);
	const r0 = 48;
</script>

<Figure
	alt="A semicircle of radius 1 over the interval from minus 1 to 1. {n + 1} points are spaced at equal angles around the semicircle, and dashed vertical lines drop each one onto the diameter. The dropped points, the Chebyshev nodes, are bunched near minus 1 and 1 and spread out in the middle."
	caption="Equal steps around the semicircle become unequal steps on the axis: the nodes crowd towards ±1."
	width={500}
>
	<svg viewBox="30 20 460 275">
		<path d={arc} fill="none" class="muted" stroke-width="1.5" />
		<line x1={cx - R - 12} y1={cy} x2={cx + R + 12} y2={cy} class="ink" stroke-width="1.5" />

		<!-- equal-angle marks: two radii and the arc between them -->
		<line x1={cx} y1={cy} x2={nodes[0].x} y2={nodes[0].y} class="muted" stroke-width="1" />
		<line x1={cx} y1={cy} x2={nodes[1].x} y2={nodes[1].y} class="muted" stroke-width="1" />
		<path d="M{cx + r0 * Math.cos(a0)},{cy - r0 * Math.sin(a0)} A{r0},{r0} 0 0 0 {cx + r0 * Math.cos(a1)},{cy - r0 * Math.sin(a1)}" fill="none" class="orange" stroke-width="2" />
		<text x={cx + 58} y={cy - 22} class="small orange">π/{n + 1}</text>

		{#each nodes as p}
			<line x1={p.x} y1={p.y} x2={p.x} y2={cy} class="blue dash" stroke-width="1.2" />
			<circle cx={p.x} cy={p.y} r="4" fill="#8a94a6" stroke="none" />
			<circle cx={p.x} cy={cy} r="5" fill="#3d7dd8" stroke="none" />
		{/each}

		<text x={cx - R} y={cy + 24} text-anchor="middle">−1</text>
		<text x={cx} y={cy + 24} text-anchor="middle">0</text>
		<text x={cx + R} y={cy + 24} text-anchor="middle">1</text>
	</svg>
</Figure>
