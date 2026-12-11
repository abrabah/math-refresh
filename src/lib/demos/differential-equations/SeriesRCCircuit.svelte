<!--
	@component
	Static diagram: a source Vs, a resistor R and a capacitor C in series. The current i flows
	round the loop; the source's voltage is shared between Ri across the resistor and v across the capacitor.
-->
<script>
	import { Figure } from '#components';

	const x0 = 70;
	const x1 = 330;
	const y0 = 45;
	const y1 = 195;
	const ym = (y0 + y1) / 2;
	// resistor zigzag on the top wire, from rx0 to rx1
	const rx0 = 160;
	const rx1 = 240;
	const zig = Array.from({ length: 9 }, (_, i) => {
		const x = rx0 + ((rx1 - rx0) * i) / 8;
		const y = i === 0 || i === 8 ? y0 : y0 + (i % 2 ? -10 : 10);
		return `${x},${y}`;
	}).join(' ');
</script>

<Figure
	alt="A series circuit: a voltage source Vs on the left, a resistor R on the top wire and a capacitor C on the right. A current i flows clockwise. The voltage across the resistor is R i and the voltage across the capacitor is v."
	caption="One loop: the source's voltage Vs splits into Ri across the resistor and v across the capacitor."
	width={420}
>
	<svg viewBox="0 10 400 215">
		<defs>
			<marker id="series-rc-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- wires -->
		<polyline points="{x0},{ym - 22} {x0},{y0} {rx0},{y0}" fill="none" class="ink" />
		<polyline points="{rx1},{y0} {x1},{y0} {x1},{ym - 7}" fill="none" class="ink" />
		<polyline points="{x1},{ym + 7} {x1},{y1} {x0},{y1} {x0},{ym + 22}" fill="none" class="ink" />

		<!-- source -->
		<circle cx={x0} cy={ym} r="22" fill="none" class="ink" />
		<text x={x0} y={ym - 4} text-anchor="middle" class="small">+</text>
		<text x={x0} y={ym + 14} text-anchor="middle" class="small">−</text>
		<text x={x0 - 32} y={ym + 6} text-anchor="end"><tspan class="var">V</tspan><tspan dy="4" font-size="12">s</tspan></text>

		<!-- resistor -->
		<polyline points={zig} fill="none" class="orange" stroke-width="2.2" />
		<text x={(rx0 + rx1) / 2} y={y0 - 18} text-anchor="middle" class="var orange">R</text>
		<text x={(rx0 + rx1) / 2} y={y0 + 34} text-anchor="middle" class="orange"><tspan class="var">R</tspan><tspan class="var">i</tspan></text>
		<text x={rx0 + 2} y={y0 + 30} text-anchor="middle" class="small orange">+</text>
		<text x={rx1 - 2} y={y0 + 30} text-anchor="middle" class="small orange">−</text>

		<!-- capacitor -->
		<line x1={x1 - 20} y1={ym - 7} x2={x1 + 20} y2={ym - 7} class="blue" stroke-width="3" />
		<line x1={x1 - 20} y1={ym + 7} x2={x1 + 20} y2={ym + 7} class="blue" stroke-width="3" />
		<text x={x1 + 30} y={ym + 6} class="var blue">C</text>
		<text x={x1 - 34} y={ym + 6} text-anchor="middle" class="var blue">v</text>
		<text x={x1 - 34} y={ym - 16} text-anchor="middle" class="small blue">+</text>
		<text x={x1 - 34} y={ym + 30} text-anchor="middle" class="small blue">−</text>

		<!-- current -->
		<line x1={x0 + 25} y1={y0 - 12} x2={x0 + 65} y2={y0 - 12} class="ink" stroke-width="1.5" marker-end="url(#series-rc-arrow)" />
		<text x={x0 + 45} y={y0 - 20} text-anchor="middle" class="var">i</text>
	</svg>
</Figure>
