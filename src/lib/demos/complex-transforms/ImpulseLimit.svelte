<!--
	@component
	Static diagram: rectangular pulses of width ε and height 1/ε (area 1) getting narrower and taller,
	and their limit, the Dirac delta drawn as an arrow. Used by the signals-and-systems lesson.
-->
<script>
	import { Figure } from '#components';

	const ox = 150; // t = 0, left panel
	const oy = 200; // baseline
	const sx = 120; // px per unit of t
	const sy = 36; // px per unit of height
	const pulses = [
		{ eps: 1, cls: 'blue', fill: 'fill-blue' },
		{ eps: 0.5, cls: 'purple', fill: 'fill-purple' },
		{ eps: 0.25, cls: 'red', fill: 'fill-red' }
	];
	const dx = 420; // the delta's position
</script>

<Figure
	alt="Three rectangular pulses centred at t = 0, each of area 1: width 1 and height 1, width one half and height 2, width one quarter and height 4. An arrow labelled epsilon to 0 points to the limit, a single upward arrow at t = 0 labelled delta of t, area 1."
	caption="Each pulse has area 1. Squeeze the width ε to 0 and the limit is the spike δ(t)."
	width={520}
>
	<svg viewBox="0 20 520 225">
		<defs>
			<marker id="impulse-limit-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="impulse-limit-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- left panel: the pulses -->
		<line x1={ox - 120} y1={oy} x2={ox + 120} y2={oy} class="muted" stroke-width="1.5" />
		<text x={ox + 128} y={oy + 5} class="var">t</text>
		{#each pulses as p}
			<rect x={ox - (p.eps * sx) / 2} y={oy - sy / p.eps} width={p.eps * sx} height={sy / p.eps} class="{p.fill} {p.cls}" />
		{/each}
		<text x={ox} y={oy + 18} text-anchor="middle" class="small muted">0</text>

		<!-- width and height of the widest pulse -->
		<line x1={ox - sx / 2} y1={oy + 30} x2={ox + sx / 2} y2={oy + 30} class="muted" stroke-width="1.2" marker-start="url(#impulse-limit-arrow)" marker-end="url(#impulse-limit-arrow)" />
		<text x={ox} y={oy + 34 + 14} text-anchor="middle" class="blue">width <tspan class="var">ε</tspan></text>
		<text x={ox - sx / 2 - 8} y={oy - sy / 2 + 5} text-anchor="end" class="blue">height 1/<tspan class="var">ε</tspan></text>
		<text x={ox + 36} y={oy - 4 * sy + 14} class="small red"><tspan class="var">ε</tspan> = ¼</text>
		<text x={ox + 36} y={oy - 2 * sy + 14} class="small purple"><tspan class="var">ε</tspan> = ½</text>

		<!-- arrow to the limit -->
		<line x1={290} y1={130} x2={345} y2={130} class="muted" stroke-width="1.5" marker-end="url(#impulse-limit-arrow)" />
		<text x={317} y={118} text-anchor="middle" class="small muted"><tspan class="var">ε</tspan> → 0</text>

		<!-- right panel: the delta -->
		<line x1={dx - 60} y1={oy} x2={dx + 70} y2={oy} class="muted" stroke-width="1.5" />
		<text x={dx + 78} y={oy + 5} class="var">t</text>
		<line x1={dx} y1={oy} x2={dx} y2={45} class="red" stroke-width="2.5" marker-end="url(#impulse-limit-head)" />
		<text x={dx} y={oy + 18} text-anchor="middle" class="small muted">0</text>
		<text x={dx + 10} y={70} class="red">δ(<tspan class="var">t</tspan>)</text>
		<text x={dx + 10} y={92} class="small muted">area 1</text>
	</svg>
</Figure>
