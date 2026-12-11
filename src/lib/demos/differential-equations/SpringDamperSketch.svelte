<!--
	@component
	Static diagram: a mass m on a frictionless floor, joined to a wall by a spring of stiffness k and a
	damper of coefficient c, displaced by x from its equilibrium position.
-->
<script>
	import { Figure } from '#components';

	const wall = 50; // wall face
	const mx = 300; // mass's left face (displaced)
	const eq = 260; // equilibrium position of the left face
	const mw = 80; // mass width
	const floor = 160;
	const top = 58;
	const ys = 80; // spring line
	const yd = 135; // damper line

	// spring zigzag from sx0 to sx1
	const sx0 = 85;
	const sx1 = 255;
	const coils = 10;
	const spring = [
		`${wall},${ys}`,
		...Array.from({ length: coils + 1 }, (_, i) => {
			const x = sx0 + ((sx1 - sx0) * i) / coils;
			const y = i === 0 || i === coils ? ys : ys + (i % 2 ? -11 : 11);
			return `${x},${y}`;
		}),
		`${mx},${ys}`
	].join(' ');
	const hatch = Array.from({ length: 8 }, (_, i) => 30 + i * 16);
	const floorHatch = Array.from({ length: 22 }, (_, i) => 40 + i * 18);
</script>

<Figure
	alt="A wall on the left. A spring of stiffness k and a damper of coefficient c connect it to a block of mass m resting on a smooth floor. A dashed line marks the equilibrium position, and an arrow x shows how far the block has moved to the right of it."
	caption="The spring pulls back in proportion to x, the damper in proportion to the speed x′."
	width={500}
>
	<svg viewBox="0 10 470 175">
		<defs>
			<marker id="spring-damper-sketch-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- wall and floor -->
		<line x1={wall} y1="30" x2={wall} y2={floor} class="ink" stroke-width="2.5" />
		{#each hatch as y}
			<line x1={wall} y1={y} x2={wall - 14} y2={y + 14} class="muted" stroke-width="1.2" />
		{/each}
		<line x1={wall} y1={floor} x2="450" y2={floor} class="ink" stroke-width="2.5" />
		{#each floorHatch as x}
			{#if x > wall}<line x1={x} y1={floor} x2={x - 12} y2={floor + 12} class="muted" stroke-width="1.2" />{/if}
		{/each}

		<!-- spring -->
		<polyline points={spring} fill="none" class="blue" stroke-width="2.2" />
		<text x={(sx0 + sx1) / 2} y={ys - 20} text-anchor="middle" class="var blue">k</text>

		<!-- damper: cylinder fixed to the wall, piston fixed to the mass -->
		<line x1={wall} y1={yd} x2="130" y2={yd} class="orange" stroke-width="2.2" />
		<polyline points="210,{yd - 13} 130,{yd - 13} 130,{yd + 13} 210,{yd + 13}" fill="none" class="orange" stroke-width="2.2" />
		<line x1="180" y1={yd - 9} x2="180" y2={yd + 9} class="orange" stroke-width="3" />
		<line x1="180" y1={yd} x2={mx} y2={yd} class="orange" stroke-width="2.2" />
		<text x="170" y={yd - 20} text-anchor="middle" class="var orange">c</text>

		<!-- mass -->
		<rect x={mx} y={top} width={mw} height={floor - top} class="fill-purple purple" />
		<text x={mx + mw / 2} y={(top + floor) / 2 + 6} text-anchor="middle" class="var">m</text>

		<!-- equilibrium and displacement -->
		<line x1={eq} y1="28" x2={eq} y2={floor} class="muted dash" />
		<text x={eq} y="22" text-anchor="middle" class="small muted">equilibrium</text>
		<line x1={mx} y1={top - 4} x2={mx} y2="28" class="muted" stroke-width="1" />
		<line x1={eq} y1="38" x2={mx} y2="38" class="red" stroke-width="2" marker-end="url(#spring-damper-sketch-red)" />
		<text x={(eq + mx) / 2} y="56" text-anchor="middle" class="var red">x</text>
	</svg>
</Figure>
