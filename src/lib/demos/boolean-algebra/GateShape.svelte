<!--
	@component
	Draws one logic gate (ANSI distinctive shapes) centred at (x, y), about 56 × 40 units.
	Inputs at x - 25, output at x + 28. `values` colours the pin stubs.
-->
<script>
	import { inputPinOffsets, PIN_IN_X, PIN_OUT_X, HOT, COLD } from './gates.js';

	let { type = 'AND', x = 0, y = 0, inputs = 2, inValues = [], out = false, label = '', scale = 1 } = $props();

	const base = $derived(type.replace(/^N(?=AND|OR)/, '').replace(/^XN/, 'X').replace('BUF', 'NOT'));
	const bubble = $derived(['NAND', 'NOR', 'XNOR', 'NOT'].includes(type));
	const nIn = $derived(type === 'NOT' || type === 'BUF' ? 1 : inputs);
	const pins = $derived(inputPinOffsets(nIn));
</script>

<g transform="translate({x} {y}) scale({scale})">
	{#each pins as dy, i}
		<line x1={PIN_IN_X} y1={dy} x2={-10} y2={dy} stroke={inValues[i] ? HOT : COLD} stroke-width="2.5" />
	{/each}
	<line x1="10" y1="0" x2={PIN_OUT_X} y2="0" stroke={out ? HOT : COLD} stroke-width="2.5" />
	{#if base === 'AND'}
		<path d="M -20 -20 H 0 A 20 20 0 0 1 0 20 H -20 Z" class="body" />
	{:else if base === 'OR' || base === 'XOR'}
		<path d="M -22 -20 Q -8 0 -22 20 Q 8 20 20 0 Q 8 -20 -22 -20 Z" class="body" />
		{#if base === 'XOR'}
			<path d="M -28 -20 Q -14 0 -28 20" fill="none" class="line" />
		{/if}
	{:else}
		<path d="M -20 -17 L 18 0 L -20 17 Z" class="body" />
	{/if}
	{#if bubble}
		<circle cx={base === 'NOT' ? 22 : 24} cy="0" r="4" class="body" />
	{/if}
	{#if label}
		<text x={base === 'NOT' ? -8 : -4} y="4" class="glabel">{label}</text>
	{/if}
</g>

<style>
	.body {
		fill: #fff;
		stroke: #2b3445;
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}
	.line {
		stroke: #2b3445;
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
	}
	line {
		vector-effect: non-scaling-stroke;
	}
	.glabel {
		font: 600 9px var(--font-ui);
		fill: #6b7280;
		text-anchor: middle;
	}
</style>
