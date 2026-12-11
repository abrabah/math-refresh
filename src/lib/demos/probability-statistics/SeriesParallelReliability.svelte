<!--
	@component
	Static diagram: three components in series (each works with probability 0.95), and two power
	supplies in parallel (each fails with probability 0.1). Used by the conditional-probability lesson.
-->
<script>
	import { Figure } from '#components';

	const bw = 62;
	const bh = 34;
	const y = 70; // series wire
	const series = [70, 160, 250]; // box left edges
	const px = 430; // parallel boxes' left edge
	const py = [40, 100]; // parallel wires
</script>

<Figure
	alt="Left: a machine drawn as three boxes in a single line between input and output, each labelled 0.95, so the current must pass through all three. Right: a server fed by two power-supply boxes side by side on separate branches, each labelled fails 0.1, so either one is enough."
	caption="In series every link must work; in parallel one working branch is enough."
	width={600}
>
	<svg viewBox="0 0 600 152">
		<!-- series -->
		<text x="190" y="18" text-anchor="middle" class="small muted">series: machine</text>
		{#each [30, ...series.map((x) => x + bw)] as a, i}
			<line x1={a} y1={y} x2={series[i] ?? 350} y2={y} class="ink" />
		{/each}
		<circle cx="30" cy={y} r="4" class="ink" />
		<circle cx="350" cy={y} r="4" class="ink" />
		{#each series as x}
			<rect {x} y={y - bh / 2} width={bw} height={bh} rx="4" class="fill-green green" />
			<text x={x + bw / 2} y={y + 5} text-anchor="middle">0.95</text>
		{/each}
		<text x="190" y="142" text-anchor="middle" class="small">all three must work: 0.95³</text>

		<!-- parallel -->
		<text x={px + bw / 2} y="18" text-anchor="middle" class="small muted">parallel: power</text>
		<line x1="390" y1={(py[0] + py[1]) / 2} x2="400" y2={(py[0] + py[1]) / 2} class="ink" />
		<line x1="400" y1={py[0]} x2="400" y2={py[1]} class="ink" />
		<line x1="522" y1={py[0]} x2="522" y2={py[1]} class="ink" />
		<line x1="522" y1={(py[0] + py[1]) / 2} x2="534" y2={(py[0] + py[1]) / 2} class="ink" />
		<circle cx="390" cy={(py[0] + py[1]) / 2} r="4" class="ink" />
		<circle cx="534" cy={(py[0] + py[1]) / 2} r="4" class="ink" />
		{#each py as wy}
			<line x1="400" y1={wy} x2={px} y2={wy} class="ink" />
			<line x1={px + bw} y1={wy} x2="522" y2={wy} class="ink" />
			<rect x={px} y={wy - 15} width={bw} height="30" rx="4" class="fill-orange orange" />
			<text x={px + bw / 2} y={wy + 5} text-anchor="middle" class="small">fails 0.1</text>
		{/each}
		<text x="462" y="142" text-anchor="middle" class="small">fails only if both do: 0.1²</text>
	</svg>
</Figure>
