<!--
	@component
	Static diagram: two 10 kg masses between two walls, joined wall–mass–mass–wall by three
	springs of 1000 N/m, with displacements x₁ and x₂ measured from equilibrium.
-->
<script>
	import { Figure } from '#components';

	const y = 120;
	const wl = 50; // left wall face
	const wr = 530; // right wall face
	const mw = 70; // mass width
	const m1 = 165;
	const m2 = 345;
	/** zig-zag spring from x a to x b at height y */
	const spring = (/** @type {number} */ a, /** @type {number} */ b) => {
		const n = 10;
		const lead = 10;
		const step = (b - a - 2 * lead) / n;
		let d = `M${a},${y} h${lead}`;
		for (let i = 0; i < n; i++) d += ` l${step / 2},${i % 2 ? 11 : -11} l${step / 2},${i % 2 ? -11 : 11}`;
		return d + ` h${lead}`;
	};
	const hatch = (/** @type {number} */ x, /** @type {number} */ dir) =>
		Array.from({ length: 8 }, (_, i) => `M${x},${y - 60 + i * 15} l${dir * 12},12`).join(' ');
</script>

<Figure
	alt="A horizontal track between two walls. From the left: a wall, a spring, a 10 kilogram block, a spring, a second 10 kilogram block, a spring, and the right wall. Each spring is labelled 1000 newtons per metre. Arrows above the blocks show their displacements x1 and x2, positive to the right."
	caption="Wall, spring, mass, spring, mass, spring, wall. Each spring is 1000 N/m."
	width={560}
>
	<svg viewBox="10 30 560 160">
		<defs>
			<marker id="twomass-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>
		<!-- walls and floor -->
		<line x1={wl} y1={y - 62} x2={wl} y2={y + 60} class="ink" stroke-width="3" />
		<path d={hatch(wl, -1)} class="muted" stroke-width="1.2" fill="none" />
		<line x1={wr} y1={y - 62} x2={wr} y2={y + 60} class="ink" stroke-width="3" />
		<path d={hatch(wr, 1)} class="muted" stroke-width="1.2" fill="none" />
		<line x1={wl} y1={y + 32} x2={wr} y2={y + 32} class="muted" stroke-width="1.5" />

		<!-- springs -->
		<path d={spring(wl, m1)} fill="none" class="blue" stroke-width="2" />
		<path d={spring(m1 + mw, m2)} fill="none" class="blue" stroke-width="2" />
		<path d={spring(m2 + mw, wr)} fill="none" class="blue" stroke-width="2" />
		<text x={(wl + m1) / 2} y={y + 56} text-anchor="middle" class="small blue">1000 N/m</text>
		<text x={(m1 + mw + m2) / 2} y={y + 56} text-anchor="middle" class="small blue">1000 N/m</text>
		<text x={(m2 + mw + wr) / 2} y={y + 56} text-anchor="middle" class="small blue">1000 N/m</text>

		<!-- masses -->
		{#each [m1, m2] as m, i}
			<rect x={m} y={y - 30} width={mw} height="60" rx="4" class="fill-purple purple" />
			<text x={m + mw / 2} y={y + 5} text-anchor="middle">10 kg</text>
			<line x1={m + mw / 2} y1={y - 44} x2={m + mw / 2 + 42} y2={y - 44} class="red" stroke-width="2" marker-end="url(#twomass-arrow)" />
			<line x1={m + mw / 2} y1={y - 50} x2={m + mw / 2} y2={y - 38} class="red" stroke-width="2" />
			<text x={m + mw / 2 + 50} y={y - 39} class="red"><tspan class="var">x</tspan><tspan dy="4" font-size="12">{i + 1}</tspan></text>
		{/each}
	</svg>
</Figure>
