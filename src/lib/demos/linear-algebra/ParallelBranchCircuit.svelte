<!--
	@component
	Static circuit diagram: a 12 V battery, a 2 Ω resistor, then parallel branches of 3 Ω and
	6 Ω, with the currents I1, I2, I3. Used by the Gaussian elimination lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const top = 50;
	const bot = 230;
	const xl = 60; // battery side
	const x1 = 270; // first branch (3 Ω)
	const x2 = 420; // second branch (6 Ω)
	const zig = 6; // zigzag teeth
	const amp = 8;
	/** zigzag between two points along one axis */
	const zz = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {boolean} */ vertical) => {
		const pts = [[a, c]];
		for (let i = 0; i < zig; i++) {
			const t = a + ((b - a) * (i + 0.5)) / zig;
			pts.push([t, c + (i % 2 ? amp : -amp)]);
		}
		pts.push([b, c]);
		return pts.map(([u, v]) => (vertical ? [v, u] : [u, v]).join(',')).join(' ');
	};
</script>

<Figure
	alt="Circuit: a 12 volt battery on the left, positive terminal up. Current I1 leaves the top, passes through a 2 ohm resistor and reaches a junction, where it splits into two parallel branches: current I2 down through 3 ohms and current I3 down through 6 ohms. Both branches rejoin along the bottom wire back to the battery."
	caption="I₁ splits at the junction into I₂ and I₃, which rejoin on the way back."
	width={460}
>
	<svg viewBox="0 20 470 230">
		<!-- wires -->
		<polyline points="{xl},132 {xl},{top} 130,{top}" fill="none" class="ink" />
		<line x1="200" y1={top} x2={x2} y2={top} class="ink" />
		<polyline points="{xl},146 {xl},{bot} {x2},{bot} {x2},175" fill="none" class="ink" />
		<line x1={x2} y1={top} x2={x2} y2="105" class="ink" />
		<line x1={x1} y1={top} x2={x1} y2="105" class="ink" />
		<line x1={x1} y1="175" x2={x1} y2={bot} class="ink" />

		<!-- battery: long plate is + -->
		<line x1={xl - 18} y1="132" x2={xl + 18} y2="132" class="ink" stroke-width="2.5" />
		<line x1={xl - 9} y1="146" x2={xl + 9} y2="146" class="ink" stroke-width="5" stroke-linecap="butt" />
		<text x={xl + 24} y="128" class="small">+</text>
		<text x={xl - 26} y="144" text-anchor="end">12 V</text>

		<!-- resistors -->
		<polyline points={zz(130, 200, top, false)} fill="none" class="ink" />
		<polyline points={zz(105, 175, x1, true)} fill="none" class="ink" />
		<polyline points={zz(105, 175, x2, true)} fill="none" class="ink" />
		<text x="165" y={top - 16} text-anchor="middle">2 Ω</text>
		<text x={x1 + 16} y="145">3 Ω</text>
		<text x={x2 + 16} y="145">6 Ω</text>

		<circle cx={x1} cy={top} r="4" />
		<circle cx={x1} cy={bot} r="4" />

		<!-- currents -->
		<SvgArrow from={[215, top]} to={[250, top]} colour="red" width={0} head={12} />
		<text x="232" y={top - 14} text-anchor="middle" class="red"><tspan class="var">I</tspan>₁</text>
		<SvgArrow from={[x1, 66]} to={[x1, 92]} colour="red" width={0} head={12} />
		<text x={x1 - 12} y="86" text-anchor="end" class="red"><tspan class="var">I</tspan>₂</text>
		<SvgArrow from={[x2, 66]} to={[x2, 92]} colour="red" width={0} head={12} />
		<text x={x2 - 12} y="86" text-anchor="end" class="red"><tspan class="var">I</tspan>₃</text>
	</svg>
</Figure>
