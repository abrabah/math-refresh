<!--
	@component
	Static diagram: a forced mass–spring–damper (left) next to a series RLC circuit (right), with matching
	colours for the matching parts: m ↔ L, c ↔ R, k ↔ 1/C, F(t) ↔ E(t).
-->
<script>
	import { Figure } from '#components';

	// mechanical side
	const wall = 40;
	const floor = 150;
	const mx = 220; // mass left face
	const mw = 70;
	const top = 62;
	const ys = 80;
	const yd = 128;
	const coils = 8;
	const spring = [
		`${wall},${ys}`,
		...Array.from({ length: coils + 1 }, (_, i) => {
			const x = 70 + (130 * i) / coils;
			const y = i === 0 || i === coils ? ys : ys + (i % 2 ? -10 : 10);
			return `${x},${y}`;
		}),
		`${mx},${ys}`
	].join(' ');
	const hatch = Array.from({ length: 7 }, (_, i) => 40 + i * 16);
	const floorHatch = Array.from({ length: 16 }, (_, i) => 52 + i * 18);

	// electrical side
	const x0 = 420;
	const x1 = 670;
	const y0 = 50;
	const y1 = 175;
	const ym = (y0 + y1) / 2;
	const rx0 = 465;
	const rx1 = 530;
	const zig = Array.from({ length: 9 }, (_, i) => {
		const x = rx0 + ((rx1 - rx0) * i) / 8;
		const y = i === 0 || i === 8 ? y0 : y0 + (i % 2 ? -9 : 9);
		return `${x},${y}`;
	}).join(' ');
	const lx0 = 570;
	const bumps = 4;
	const bw = 16;
	const coil = `M${lx0},${y0} ` + Array.from({ length: bumps }, () => `a${bw / 2},${bw / 2} 0 0 1 ${bw},0`).join(' ');
	const lx1 = lx0 + bumps * bw;
</script>

<Figure
	alt="Left: a block of mass m joined to a wall by a spring k and a damper c, pushed by a force F of t. Right: a loop containing a source E of t, a resistor R, an inductor L and a capacitor C in series, with current i. The spring and capacitor are drawn in blue, the damper and resistor in orange, the mass and inductor in purple, the force and source in red."
	caption="Same colour, same role: the inductor is the mass, the resistor the damper, the capacitor the spring."
	width={680}
>
	<svg viewBox="0 20 700 175">
		<defs>
			<marker id="spring-circuit-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="spring-circuit-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- ===== mass–spring–damper ===== -->
		<line x1={wall} y1="40" x2={wall} y2={floor} class="ink" stroke-width="2.5" />
		{#each hatch as y}
			<line x1={wall} y1={y} x2={wall - 13} y2={y + 13} class="muted" stroke-width="1.2" />
		{/each}
		<line x1={wall} y1={floor} x2="335" y2={floor} class="ink" stroke-width="2.5" />
		{#each floorHatch as x}
			<line x1={x} y1={floor} x2={x - 11} y2={floor + 11} class="muted" stroke-width="1.2" />
		{/each}

		<polyline points={spring} fill="none" class="blue" stroke-width="2.2" />
		<text x="135" y={ys - 18} text-anchor="middle" class="var blue">k</text>

		<line x1={wall} y1={yd} x2="105" y2={yd} class="orange" stroke-width="2.2" />
		<polyline points="170,{yd - 12} 105,{yd - 12} 105,{yd + 12} 170,{yd + 12}" fill="none" class="orange" stroke-width="2.2" />
		<line x1="145" y1={yd - 8} x2="145" y2={yd + 8} class="orange" stroke-width="3" />
		<line x1="145" y1={yd} x2={mx} y2={yd} class="orange" stroke-width="2.2" />
		<text x="137" y={yd - 18} text-anchor="middle" class="var orange">c</text>

		<rect x={mx} y={top} width={mw} height={floor - top} class="fill-purple purple" />
		<text x={mx + mw / 2} y={(top + floor) / 2 + 6} text-anchor="middle" class="var purple">m</text>

		<line x1={mx + mw + 4} y1={(top + floor) / 2} x2={mx + mw + 50} y2={(top + floor) / 2} class="red" stroke-width="2.5" marker-end="url(#spring-circuit-red)" />
		<text x={mx + mw + 26} y={top - 4} text-anchor="middle" class="red"><tspan class="var">F</tspan>(<tspan class="var">t</tspan>)</text>

		<!-- ===== series RLC ===== -->
		<polyline points="{x0},{ym - 22} {x0},{y0} {rx0},{y0}" fill="none" class="ink" />
		<line x1={rx1} y1={y0} x2={lx0} y2={y0} class="ink" />
		<polyline points="{lx1},{y0} {x1},{y0} {x1},{ym - 7}" fill="none" class="ink" />
		<polyline points="{x1},{ym + 7} {x1},{y1} {x0},{y1} {x0},{ym + 22}" fill="none" class="ink" />

		<circle cx={x0} cy={ym} r="22" fill="none" class="red" stroke-width="2.2" />
		<path d="M{x0 - 11},{ym} q5.5,-11 11,0 t11,0" fill="none" class="red" stroke-width="1.8" />
		<text x={x0 - 30} y={ym + 6} text-anchor="end" class="red"><tspan class="var">E</tspan>(<tspan class="var">t</tspan>)</text>

		<polyline points={zig} fill="none" class="orange" stroke-width="2.2" />
		<text x={(rx0 + rx1) / 2} y={y0 - 18} text-anchor="middle" class="var orange">R</text>

		<path d={coil} fill="none" class="purple" stroke-width="2.2" />
		<text x={(lx0 + lx1) / 2} y={y0 - 18} text-anchor="middle" class="var purple">L</text>

		<line x1={x1 - 20} y1={ym - 7} x2={x1 + 20} y2={ym - 7} class="blue" stroke-width="3" />
		<line x1={x1 - 20} y1={ym + 7} x2={x1 + 20} y2={ym + 7} class="blue" stroke-width="3" />
		<text x={x1 + 28} y={ym + 6} class="var blue">C</text>

		<line x1={x0 + 30} y1={y1 - 14} x2={x0 + 70} y2={y1 - 14} class="ink" stroke-width="1.5" marker-start="url(#spring-circuit-ink)" />
		<text x={x0 + 50} y={y1 - 22} text-anchor="middle" class="var">i</text>
	</svg>
</Figure>
