<!--
	@component
	Static signal-flow diagram of one FFT butterfly: E[k] and W_N^k O[k] combine into
	X[k] = E[k] + W_N^k O[k] and X[k + N/2] = E[k] − W_N^k O[k]. Used by the DFT and FFT lesson.
-->
<script>
	import { Figure } from '#components';

	const yt = 60; // top row
	const yb = 180; // bottom row
	const xi = 120; // input nodes
	const xm = 230; // after the twiddle multiplication
	const xo = 420; // output nodes
</script>

<Figure
	alt="Butterfly diagram. Inputs E of k at top left and O of k at bottom left. O of k is multiplied by the twiddle factor W sub N super k. Lines cross in an X shape to two outputs: the top output X of k receives E of k and W O of k, both with plus signs; the bottom output X of k plus N over 2 receives E of k with a plus sign and W O of k with a minus sign."
	caption="One butterfly: a single multiplication by the twiddle factor gives two outputs, a sum and a difference."
	width={540}
>
	<svg viewBox="20 20 520 205">
		<defs>
			<marker id="fft-butterfly-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- inputs -->
		<text x={xi - 14} y={yt + 6} text-anchor="end" class="blue"><tspan class="var">E</tspan>[<tspan class="var">k</tspan>]</text>
		<text x={xi - 14} y={yb + 6} text-anchor="end" class="purple"><tspan class="var">O</tspan>[<tspan class="var">k</tspan>]</text>

		<!-- twiddle multiplication on the lower branch -->
		<line x1={xi} y1={yt} x2={xm} y2={yt} class="blue" stroke-width="2" />
		<line x1={xi} y1={yb} x2={xm - 2} y2={yb} class="purple" stroke-width="2" marker-end="url(#fft-butterfly-arrow)" />
		<rect x={(xi + xm) / 2 - 26} y={yb - 36} width="52" height="26" rx="4" class="fill-gold gold" />
		<text x={(xi + xm) / 2 - 4} y={yb - 17} text-anchor="middle">×<tspan class="var">W</tspan></text>
		<text x={(xi + xm) / 2 + 11} y={yb - 13} class="var" style="font-size: 12px">N</text>
		<text x={(xi + xm) / 2 + 11} y={yb - 25} class="var" style="font-size: 12px">k</text>

		<!-- the four branches -->
		<line x1={xm} y1={yt} x2={xo - 8} y2={yt} class="blue" stroke-width="2" marker-end="url(#fft-butterfly-arrow)" />
		<line x1={xm} y1={yt} x2={xo - 7} y2={yb - 4} class="blue" stroke-width="2" marker-end="url(#fft-butterfly-arrow)" />
		<line x1={xm} y1={yb} x2={xo - 7} y2={yt + 4} class="purple" stroke-width="2" marker-end="url(#fft-butterfly-arrow)" />
		<line x1={xm} y1={yb} x2={xo - 8} y2={yb} class="purple" stroke-width="2" marker-end="url(#fft-butterfly-arrow)" />
		{#each [[xi, yt], [xi, yb], [xm, yt], [xm, yb], [xo, yt], [xo, yb]] as [x, y]}
			<circle cx={x} cy={y} r="4.5" class="ink" />
		{/each}

		<!-- signs at the outputs -->
		<text x={xo - 30} y={yt - 8} class="green" font-size="18">+</text>
		<text x={xo - 40} y={yt + 34} class="green" font-size="18">+</text>
		<text x={xo - 40} y={yb - 20} class="green" font-size="18">+</text>
		<text x={xo - 30} y={yb + 22} class="red" font-size="22">−</text>

		<!-- outputs -->
		<text x={xo + 14} y={yt + 6}><tspan class="var">X</tspan>[<tspan class="var">k</tspan>]</text>
		<text x={xo + 14} y={yb + 6}><tspan class="var">X</tspan>[<tspan class="var">k</tspan> + <tspan class="var">N</tspan>/2]</text>
	</svg>
</Figure>
