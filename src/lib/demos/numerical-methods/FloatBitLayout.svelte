<!--
	@component
	Static diagram: the 32 bits of a single-precision float, split into sign (1), exponent (8)
	and fraction (23) fields, with the decoding rule underneath.

	<FloatBitLayout sign="0" exponent="10000001" fraction="01" />   (fraction is padded with zeros)
-->
<script>
	import { Figure } from '#components';

	let { sign = '0', exponent = '10000001', fraction = '01', caption = undefined } = $props();

	const frac = $derived(fraction.padEnd(23, '0').slice(0, 23));
	const w = 15; // width of one bit cell
	const gap = 10; // gap between fields
	const x0 = 20;
	const y0 = 52;
	const h = 28;
	const xs = x0; // sign field
	const xe = x0 + w + gap; // exponent field
	const xf = xe + 8 * w + gap; // fraction field
	const end = xf + 23 * w;
</script>

<Figure
	alt="A row of 32 bit cells. The first cell is the sign bit, {sign}. The next 8 cells are the exponent field, {exponent}. The last 23 cells are the fraction field, {frac}. Underneath: value equals minus one to the power s, times 1 point f in binary, times 2 to the power E minus 127."
	caption={caption ?? 'A 32-bit float: 1 sign bit, 8 exponent bits, 23 fraction bits.'}
	width={560}
>
	<svg viewBox="0 22 {end + 20} 125">
		<!-- field names -->
		<text x={xs + w / 2} y={y0 - 12} text-anchor="middle" class="small purple">s</text>
		<text x={xe + 4 * w} y={y0 - 12} text-anchor="middle" class="small blue">exponent <tspan class="var">E</tspan> (8 bits)</text>
		<text x={xf + 11.5 * w} y={y0 - 12} text-anchor="middle" class="small green">fraction <tspan class="var">f</tspan> (23 bits)</text>

		<!-- cells -->
		<rect x={xs} y={y0} width={w} height={h} class="fill-purple purple" stroke-width="1.5" />
		<text x={xs + w / 2} y={y0 + 19} text-anchor="middle" class="small">{sign}</text>
		{#each exponent.split('') as b, i}
			<rect x={xe + i * w} y={y0} width={w} height={h} class="fill-blue blue" stroke-width="1.2" />
			<text x={xe + i * w + w / 2} y={y0 + 19} text-anchor="middle" class="small">{b}</text>
		{/each}
		{#each frac.split('') as b, i}
			<rect x={xf + i * w} y={y0} width={w} height={h} class="fill-green green" stroke-width="1.2" />
			<text x={xf + i * w + w / 2} y={y0 + 19} text-anchor="middle" class="small">{b}</text>
		{/each}

		<!-- bit positions -->
		<text x={xs + w / 2} y={y0 + h + 16} text-anchor="middle" class="small muted">31</text>
		<text x={xe + w / 2} y={y0 + h + 16} text-anchor="middle" class="small muted">30</text>
		<text x={xe + 7.5 * w} y={y0 + h + 16} text-anchor="middle" class="small muted">23</text>
		<text x={xf + w / 2} y={y0 + h + 16} text-anchor="middle" class="small muted">22</text>
		<text x={xf + 22.5 * w} y={y0 + h + 16} text-anchor="middle" class="small muted">0</text>

		<!-- decoding rule -->
		<text x={(x0 + end) / 2} y={y0 + h + 52} text-anchor="middle">
			value = (−1)<tspan dy="-7" font-size="12" font-style="italic">s</tspan><tspan dy="7"> × 1.</tspan><tspan font-style="italic">f</tspan><tspan dy="4" font-size="11">(2)</tspan><tspan dy="-4"> × 2</tspan><tspan dy="-7" font-size="12"><tspan font-style="italic">E</tspan> − 127</tspan>
		</text>
	</svg>
</Figure>
