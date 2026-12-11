<!--
	@component
	Static block diagram of the echo system y(t) = x(t) + x(t − T): the input goes straight to an adder
	and also through a delay of T. Used by the signals-and-systems lesson.
-->
<script>
	import { Figure } from '#components';

	const top = 50; // direct path
	const low = 130; // delayed path
	const jx = 110; // split point
	const ax = 330; // adder centre
</script>

<Figure
	alt="Block diagram: the input x of t splits in two. One path goes straight to an adder. The other goes through a box labelled delay T, giving x of t minus T, which also enters the adder. The adder's output is y of t."
	caption="The input reaches the adder twice: once straight away and once T seconds late."
	width={480}
>
	<svg viewBox="0 20 480 145">
		<defs>
			<marker id="echo-system-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<text x="14" y={top + 6}><tspan class="var">x</tspan>(<tspan class="var">t</tspan>)</text>
		<line x1="54" y1={top} x2={ax - 15} y2={top} class="ink" stroke-width="1.5" marker-end="url(#echo-system-arrow)" />
		<circle cx={jx} cy={top} r="3.5" class="ink" />

		<!-- delayed branch -->
		<polyline points="{jx},{top} {jx},{low} {jx + 50},{low}" fill="none" class="ink" stroke-width="1.5" marker-end="url(#echo-system-arrow)" />
		<rect x={jx + 52} y={low - 20} width="96" height="40" rx="4" class="fill-orange orange" />
		<text x={jx + 100} y={low + 6} text-anchor="middle">delay <tspan class="var">T</tspan></text>
		<polyline points="{jx + 148},{low} {ax},{low} {ax},{top + 16}" fill="none" class="ink" stroke-width="1.5" marker-end="url(#echo-system-arrow)" />
		<text x={jx + 160} y={low - 8} class="muted"><tspan class="var">x</tspan>(<tspan class="var">t</tspan> − <tspan class="var">T</tspan>)</text>

		<!-- adder and output -->
		<circle cx={ax} cy={top} r="14" style="fill: var(--surface)" class="ink" stroke-width="1.5" />
		<text x={ax} y={top + 6} text-anchor="middle" font-size="18">+</text>
		<line x1={ax + 14} y1={top} x2={ax + 70} y2={top} class="ink" stroke-width="1.5" marker-end="url(#echo-system-arrow)" />
		<text x={ax + 78} y={top + 6}><tspan class="var">y</tspan>(<tspan class="var">t</tspan>)</text>
	</svg>
</Figure>
