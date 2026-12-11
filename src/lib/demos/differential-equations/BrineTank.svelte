<!--
	@component
	Static diagram: a well-stirred tank holding salt S(t) in volume V. Brine flows in at a given rate
	and concentration; the mixture flows out at the tank's own concentration S/V.

	<BrineTank volume="100 L" inflow="5 L/min" conc="0.2 kg/L" outflow="5 L/min" />
	<BrineTank volume="50 L" initial inflow="3 L/min" conc="0.1 kg/L" outflow="2 L/min" />   (V(0) = 50 L, volume changes)
-->
<script>
	import { Figure } from '#components';

	let { volume = '100 L', initial = false, inflow = '5 L/min', conc = '0.2 kg/L', outflow = '5 L/min' } = $props();

	const L = 150; // tank walls
	const R = 330;
	const top = 70;
	const bot = 220;
	const surf = 105;
	const outY = 200; // outflow pipe centre
</script>

<Figure
	alt="A well-stirred tank holding {initial ? 'initially ' : ''}{volume} with salt S of t dissolved in it. Brine at {conc} flows in at the top at {inflow}; the mixture flows out of a pipe near the bottom at {outflow}, carrying concentration S over V."
	caption="Salt comes in with the brine and leaves at the tank's own concentration S/V."
	width={520}
>
	<svg viewBox="0 10 500 235">
		<defs>
			<marker id="brine-tank-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- liquid -->
		<rect x={L} y={surf} width={R - L} height={bot - surf} class="fill-blue" stroke="none" />
		<line x1={L} y1={surf} x2={R} y2={surf} class="blue" stroke-width="1.5" />

		<!-- inflow pipe and falling stream -->
		<path d="M20,38 H{L + 45} V{top - 2}" fill="none" stroke="#8a94a6" stroke-width="12" stroke-linejoin="miter" stroke-linecap="butt" />
		<line x1={L + 45} y1={top - 2} x2={L + 45} y2={surf} class="blue" stroke-width="5" stroke-linecap="butt" />
		<line x1="30" y1="38" x2="95" y2="38" class="blue" stroke-width="1.8" marker-end="url(#brine-tank-arrow)" />
		<text x="20" y="22" class="blue">{inflow}</text>
		<text x="20" y="66">at {conc}</text>

		<!-- stirrer -->
		<line x1={R - 38} y1="24" x2={R - 38} y2="182" class="ink" stroke-width="2" />
		<rect x={R - 56} y="16" width="36" height="12" rx="2" class="ink" stroke="none" />
		<path d="M{R - 60},172 L{R - 38},182 L{R - 16},172" fill="none" class="ink" stroke-width="2.5" />

		<!-- tank walls -->
		<polyline points="{L},{top - 15} {L},{bot} {R},{bot} {R},{outY + 7}" fill="none" class="ink" stroke-width="2.5" />
		<line x1={R} y1={outY - 7} x2={R} y2={top - 15} class="ink" stroke-width="2.5" />

		<!-- outflow pipe -->
		<line x1={R} y1={outY} x2="480" y2={outY} stroke="#8a94a6" stroke-width="12" stroke-linecap="butt" />
		<line x1={R + 1} y1={outY} x2="480" y2={outY} class="fill-blue" stroke="rgba(61,125,216,0.25)" stroke-width="8" stroke-linecap="butt" />
		<line x1="400" y1={outY - 20} x2="465" y2={outY - 20} class="blue" stroke-width="1.8" marker-end="url(#brine-tank-arrow)" />
		<text x="345" y={outY - 30} class="blue">{outflow}</text>
		<text x="345" y={outY + 30}>at <tspan class="var">S</tspan>/<tspan class="var">V</tspan></text>

		<!-- contents -->
		<text x={L + 70} y="150" text-anchor="middle">salt <tspan class="var" fill="#e05d5d">S</tspan>(<tspan class="var">t</tspan>)</text>
		<text x={L + 70} y="180" text-anchor="middle" class="muted">{#if initial}<tspan class="var">V</tspan>{'(0) = '}{/if}{volume}</text>
	</svg>
</Figure>
