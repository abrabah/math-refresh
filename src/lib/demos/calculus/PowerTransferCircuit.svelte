<!--
	@component
	Static circuit diagram for maximum power transfer: a source (EMF V with internal resistance r,
	in a dashed box) connected to a load resistor R.
-->
<script>
	import { Figure } from '#components';

	const L = 70; // left wire
	const Rx = 350; // right wire
	const T = 55; // top wire
	const B = 185; // bottom wire

	/** zigzag resistor from (x1, y) to (x2, y), or vertical from (x, y1) to (x, y2) */
	function zig(/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, vertical = false) {
		const n = 6;
		const step = (b - a) / n;
		const pts = [[a, c]];
		for (let i = 0; i < n; i++) pts.push([a + step * (i + 0.5), c + (i % 2 ? 10 : -10)]);
		pts.push([b, c]);
		return pts.map(([u, v]) => (vertical ? `${v},${u}` : `${u},${v}`)).join(' ');
	}
</script>

<Figure
	alt="A circuit. Inside a dashed box labelled source: a battery of voltage V on the left wire and an internal resistor r on the top wire. The wires leave the box and run through a load resistor R on the right."
	caption="The source's own resistance r sits in series with the load R. The load gets the most power when R = r."
	width={440}
>
	<svg viewBox="0 10 420 225">
		<!-- source box -->
		<rect x="20" y="25" width="215" height="185" rx="8" fill="none" class="muted dash" />
		<text x="127" y="228" text-anchor="middle" class="muted small">source</text>

		<!-- wires -->
		<polyline points="{L},108 {L},{T} 140,{T}" fill="none" class="ink" />
		<polyline points="200,{T} {Rx},{T} {Rx},90" fill="none" class="ink" />
		<polyline points="{Rx},150 {Rx},{B} {L},{B} {L},122" fill="none" class="ink" />

		<!-- battery: long plate +, short plate − -->
		<line x1={L - 22} y1="108" x2={L + 22} y2="108" class="ink" />
		<line x1={L - 11} y1="122" x2={L + 11} y2="122" class="ink" stroke-width="4" />
		<text x={L + 28} y="104" class="small">+</text>
		<text x={L - 30} y="121" text-anchor="end" class="var">V</text>

		<!-- internal resistance r -->
		<polyline points={zig(140, 200, T)} fill="none" class="ink" />
		<text x="170" y={T - 18} text-anchor="middle" class="var">r</text>

		<!-- load R -->
		<polyline points={zig(90, 150, Rx, true)} fill="none" class="red" />
		<text x={Rx + 20} y="118" class="var red">R</text>
		<text x={Rx + 20} y="138" class="small red">load</text>
	</svg>
</Figure>
