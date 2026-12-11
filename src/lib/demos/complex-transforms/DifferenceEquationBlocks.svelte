<!--
	@component
	Static block diagram of the first-order recursion y[n] = a·y[n−1] + b·x[n]: an adder, a unit
	delay z⁻¹ and gain triangles. With b = "1" the input gain is left out.
	Used by the z-transform lesson.

	<DifferenceEquationBlocks a="0.5" b="1" />
	<DifferenceEquationBlocks a="0.9" b="0.1" />
-->
<script>
	import { Figure } from '#components';

	let { a = '0.5', b = '1' } = $props();

	const my = 60; // forward path
	const fy = 185; // feedback path
	const sx = 210; // adder centre
	const sr = 15;
	const tap = 340; // take-off point
	const end = 460;
	const showB = $derived(b !== '1');

	// triangle pointing right with its tip at (x, y), or left if dir = -1
	const tri = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ dir) =>
		`${x},${y} ${x - dir * 40},${y - 20} ${x - dir * 40},${y + 20}`;
</script>

{#snippet sig(/** @type {string} */ name, /** @type {string} */ idx, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ anchor)}
	<text {x} {y} text-anchor={anchor}><tspan class="var">{name}</tspan>[<tspan class="var">n</tspan>{idx}]</text>
{/snippet}

<Figure
	alt="Block diagram of y[n] = {a} y[n−1]{showB ? ` + ${b} x[n]` : ' + x[n]'}. The input x[n]{showB
		? ` passes a gain of ${b} and`
		: ''} enters an adder; the adder's output is y[n]. The output is tapped off, delayed by one sample in a box marked z to the minus 1, giving y[n−1], multiplied by a gain of {a}, and fed back into the adder."
	caption="Delay the output one sample, scale it by {a}, add it to the next input."
	width={520}
>
	<svg viewBox="0 20 480 200">
		<defs>
			<marker id="diffeq-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- input -->
		{@render sig('x', '', 20, my - 14, 'start')}
		{#if showB}
			<line x1="20" y1={my} x2="90" y2={my} class="ink" marker-end="url(#diffeq-arrow)" />
			<polygon points={tri(130, my, 1)} class="fill-orange orange" />
			<text x="104" y={my + 5} text-anchor="middle" class="small">{b}</text>
			<line x1="130" y1={my} x2={sx - sr} y2={my} class="ink" marker-end="url(#diffeq-arrow)" />
		{:else}
			<line x1="20" y1={my} x2={sx - sr} y2={my} class="ink" marker-end="url(#diffeq-arrow)" />
		{/if}

		<!-- adder -->
		<circle cx={sx} cy={my} r={sr} fill="white" class="ink" />
		<line x1={sx - 7} y1={my} x2={sx + 7} y2={my} class="ink" stroke-width="1.5" />
		<line x1={sx} y1={my - 7} x2={sx} y2={my + 7} class="ink" stroke-width="1.5" />

		<!-- output -->
		<line x1={sx + sr} y1={my} x2={end} y2={my} class="ink" marker-end="url(#diffeq-arrow)" />
		{@render sig('y', '', end - 4, my - 14, 'end')}
		<circle cx={tap} cy={my} r="4" class="ink" />

		<!-- unit delay -->
		<line x1={tap} y1={my} x2={tap} y2="100" class="ink" marker-end="url(#diffeq-arrow)" />
		<rect x={tap - 30} y="100" width="60" height="40" rx="4" class="fill-blue blue" />
		<text x={tap} y="126" text-anchor="middle"><tspan class="var">z</tspan><tspan dy="-7" font-size="12">−1</tspan></text>
		<polyline points="{tap},140 {tap},{fy} 300,{fy}" fill="none" class="ink" marker-end="url(#diffeq-arrow)" />
		{@render sig('y', ' − 1', tap + 10, 168, 'start')}

		<!-- feedback gain -->
		<polygon points={tri(260, fy, -1)} class="fill-red red" />
		<text x="287" y={fy + 5} text-anchor="middle" class="small">{a}</text>
		<polyline points="260,{fy} {sx},{fy} {sx},{my + sr}" fill="none" class="ink" marker-end="url(#diffeq-arrow)" />
	</svg>
</Figure>
