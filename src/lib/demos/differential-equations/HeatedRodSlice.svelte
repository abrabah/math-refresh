<!--
	@component
	Static diagram: a thin rod from x = 0 to x = L. A small slice [x, x + Δx] gains heat flux q(x) through
	its left face and loses q(x + Δx) through its right face. The left end is held at 0 (Dirichlet), the
	right end is insulated (Neumann).
-->
<script>
	import { Figure } from '#components';

	const x0 = 90; // rod's left end
	const x1 = 510; // right end
	const yt = 85; // rod top
	const yb = 125; // rod bottom
	const s0 = 270; // slice
	const s1 = 330;
	const axis = 160;
	const hatch = Array.from({ length: 5 }, (_, i) => yt - 8 + i * 12);
</script>

<Figure
	alt="A horizontal rod from x = 0 to x = L. Its left end is pressed against a block of ice, so u(0, t) = 0. Its right end is wrapped in insulation, so u sub x (L, t) = 0. A thin slice between x and x + delta x is highlighted, with heat flux q(x) flowing in through its left face and q(x + delta x) flowing out through its right face."
	caption="The slice warms when q(x) brings in more heat than q(x + Δx) takes out. Each end needs its own condition."
	width={600}
>
	<svg viewBox="0 25 600 170">
		<defs>
			<marker id="heated-rod-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- left end: ice -->
		<rect x={x0 - 34} y={yt - 22} width="34" height={yb - yt + 44} rx="3" class="fill-blue blue" stroke-width="1.5" />
		<text x={x0 - 17} y={yt - 34} text-anchor="middle"><tspan class="var">u</tspan>(0, <tspan class="var">t</tspan>) = 0</text>

		<!-- right end: insulation -->
		<rect x={x1} y={yt - 14} width="26" height={yb - yt + 28} class="fill-gold gold" stroke-width="1.5" />
		{#each hatch as y}
			<line x1={x1 + 2} y1={y + 12} x2={x1 + 24} y2={y} class="gold" stroke-width="1" />
		{/each}
		<text x={x1 + 13} y={yt - 34} text-anchor="middle"><tspan class="var">u</tspan>ₓ(<tspan class="var">L</tspan>, <tspan class="var">t</tspan>) = 0</text>

		<!-- rod and slice -->
		<rect x={x0} y={yt} width={x1 - x0} height={yb - yt} class="fill-orange ink" stroke-width="1.5" />
		<rect x={s0} y={yt} width={s1 - s0} height={yb - yt} class="fill-red" stroke="none" />
		<line x1={s0} y1={yt} x2={s0} y2={yb} class="red" stroke-width="2" />
		<line x1={s1} y1={yt} x2={s1} y2={yb} class="red" stroke-width="2" />

		<!-- fluxes -->
		<line x1={s0 - 60} y1={yt - 22} x2={s0 - 4} y2={yt - 22} class="red" stroke-width="2.5" marker-end="url(#heated-rod-red)" />
		<text x={s0 - 32} y={yt - 34} text-anchor="middle" class="red"><tspan class="var">q</tspan>(<tspan class="var">x</tspan>)</text>
		<line x1={s1 + 4} y1={yt - 22} x2={s1 + 60} y2={yt - 22} class="red" stroke-width="2.5" marker-end="url(#heated-rod-red)" />
		<text x={s1 + 40} y={yt - 34} text-anchor="middle" class="red"><tspan class="var">q</tspan>(<tspan class="var">x</tspan> + Δ<tspan class="var">x</tspan>)</text>

		<!-- axis -->
		<line x1={x0} y1={axis} x2={x1} y2={axis} class="muted" stroke-width="1.2" />
		{#each [x0, s0, s1, x1] as x}
			<line x1={x} y1={axis - 5} x2={x} y2={axis + 5} class="muted" stroke-width="1.2" />
		{/each}
		<text x={x0} y={axis + 22} text-anchor="middle">0</text>
		<text x={s0 - 4} y={axis + 22} text-anchor="middle" class="var">x</text>
		<text x={s1 + 8} y={axis + 22} text-anchor="middle"><tspan class="var">x</tspan> + Δ<tspan class="var">x</tspan></text>
		<text x={x1} y={axis + 22} text-anchor="middle" class="var">L</text>
	</svg>
</Figure>
