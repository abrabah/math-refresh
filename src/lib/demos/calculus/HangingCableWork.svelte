<!--
	@component
	Static diagram: a cable hanging from a winch on the roof of a building, with one short piece
	(red) at depth y that has to be wound up a distance y. Used by the physics and engineering
	applications lesson.

	<HangingCableWork length={20} density={2} />
-->
<script>
	import { Figure } from '#components';

	let { length = 20, density = 2 } = $props();
	const uid = $props.id();

	const top = 46; // roof level
	const L = 230; // drawn cable length
	const s = $derived(L / length); // px per metre
	const depth = $derived(0.6 * length); // where the highlighted piece sits
	const yP = $derived(top + depth * s); // top of the piece
	const dP = 14; // drawn piece length
	const xC = 176; // cable
</script>

<Figure
	alt="A tall building with a winch on its roof. A {length} m cable hangs down from the winch beside the wall, with mass {density} kg per metre. A short red piece of length Δy sits at depth y below the roof; winding it up lifts it y metres."
	caption="Slice the cable, not the path: the piece at depth y rises y metres."
	width={380}
>
	<svg viewBox="0 10 360 {top + L + 40}">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-up" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- building -->
		<rect x="40" y={top} width="120" height={L + 30} class="fill-gold muted" stroke-width="1.5" />
		{#each [0, 1, 2, 3, 4, 5, 6] as row}
			{#each [0, 1, 2] as col}
				<rect x={56 + col * 34} y={top + 18 + row * 36} width="20" height="20" fill="#fff" class="muted" stroke-width="1" />
			{/each}
		{/each}
		<line x1="20" y1={top + L + 30} x2="250" y2={top + L + 30} class="ink" stroke-width="1.5" />

		<!-- winch on the roof edge -->
		<line x1="160" y1={top} x2={xC} y2={top - 14} class="ink" stroke-width="2.5" />
		<circle cx={xC} cy={top - 14} r="7" fill="#fff" class="ink" />

		<!-- cable and the piece -->
		<line x1={xC + 7} y1={top - 14} x2={xC + 7} y2={top + L} class="ink" stroke-width="2.5" />
		<line x1={xC + 7} y1={yP} x2={xC + 7} y2={yP + dP} class="red" stroke-width="6" stroke-linecap="butt" />
		<text x={xC - 2} y={yP + dP / 2 + 5} text-anchor="end" class="small red">Δ<tspan class="var">y</tspan></text>
		<path d="M{xC + 18},{yP - 4} Q{xC + 28},{(yP + top) / 2} {xC + 18},{top + 4}" fill="none" class="red" stroke-width="1.6" marker-end="url(#{uid}-up)" />
		<text x={xC + 30} y={(yP + top) / 2 + 5} class="var red">y</text>
		<text x={xC + 14} y={top + L - 30} class="small muted">{density} kg/m</text>

		<!-- whole length -->
		<line x1={xC + 7} y1={top} x2="320" y2={top} class="muted" stroke-width="1" />
		<line x1={xC + 7} y1={top + L} x2="320" y2={top + L} class="muted" stroke-width="1" />
		<line x1="312" y1={top} x2="312" y2={top + L} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x="318" y={top + L / 2 + 5} class="small muted">{length} m</text>
	</svg>
</Figure>
