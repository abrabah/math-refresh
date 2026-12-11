<!--
	@component
	Static diagram: a pendulum of length L swung out by an angle θ from the vertical. The bob's weight mg
	points straight down; its component along the arc, mg sin θ, pulls the bob back towards the bottom.
-->
<script>
	import { Figure } from '#components';

	const px = 170; // pivot
	const py = 40;
	const L = 180;
	const th = Math.PI / 6; // 30°
	const bx = px + L * Math.sin(th);
	const by = py + L * Math.cos(th);
	const W = 124; // drawn length of mg
	const br = 12; // bob radius
	// unit tangent towards smaller θ
	const tx = -Math.cos(th);
	const ty = Math.sin(th);
	const Wt = W * Math.sin(th);
	const swing = 0.75; // half-width of the dashed swing arc, in radians
	const arc = (/** @type {number} */ a) => [px + L * Math.sin(a), py + L * Math.cos(a)];
	const [ax0, ay0] = arc(-swing);
	const [ax1, ay1] = arc(swing);
	const r = 48; // angle-mark radius
	const mid = th / 2;
</script>

<Figure
	alt="A pendulum hanging from a pivot: a rod of length L at angle theta of 30 degrees to the dashed vertical, with a bob at its end. The bob's weight m g points straight down. A red arrow tangent to the bob's circular path, labelled m g sine theta, points back towards the lowest point."
	caption="Only the part of the weight along the arc, mg sin θ, swings the bob back."
	width={420}
>
	<svg viewBox="40 15 330 325">
		<defs>
			<marker id="pendulum-forces-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="pendulum-forces-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- ceiling and pivot -->
		<line x1={px - 50} y1={py} x2={px + 50} y2={py} class="ink" stroke-width="2.5" />
		{#each [0, 1, 2, 3, 4, 5] as i}
			<line x1={px - 44 + i * 18} y1={py} x2={px - 34 + i * 18} y2={py - 10} class="muted" stroke-width="1.2" />
		{/each}

		<!-- vertical and path of the bob -->
		<line x1={px} y1={py} x2={px} y2={py + L} class="muted dash" />
		<path d="M{ax0},{ay0} A{L},{L} 0 0 0 {ax1},{ay1}" fill="none" class="muted dash" />

		<!-- angle -->
		<path d="M{px},{py + r} A{r},{r} 0 0 0 {px + r * Math.sin(th)},{py + r * Math.cos(th)}" fill="none" class="ink" stroke-width="1.5" />
		<text x={px + (r + 14) * Math.sin(mid)} y={py + (r + 14) * Math.cos(mid) + 6} text-anchor="middle" class="var">θ</text>

		<!-- rod and bob -->
		<line x1={px} y1={py} x2={bx} y2={by} class="ink" stroke-width="2.5" />
		<text x={(px + bx) / 2 + 16 * Math.cos(th)} y={(py + by) / 2 - 16 * Math.sin(th) + 4} class="var">L</text>

		<!-- forces: mg splits into mg sin θ along the arc and mg cos θ along the rod (dotted) -->
		<line x1={bx + tx * Wt} y1={by + ty * Wt} x2={bx} y2={by + W} class="muted" stroke-width="1" stroke-dasharray="3 3" />
		<line x1={bx} y1={by} x2={bx} y2={by + W} class="blue" stroke-width="2.5" marker-end="url(#pendulum-forces-blue)" />
		<text x={bx + 10} y={by + W - 6} class="blue"><tspan class="var">m</tspan><tspan class="var">g</tspan></text>
		<line x1={bx} y1={by} x2={bx + tx * Wt} y2={by + ty * Wt} class="red" stroke-width="2.5" marker-end="url(#pendulum-forces-red)" />
		<circle cx={bx} cy={by} r={br} class="purple" fill="#e4def5" />
		<text x={bx + tx * Wt - 8} y={by + ty * Wt + 22} text-anchor="end" class="red"><tspan class="var">m</tspan><tspan class="var">g</tspan> sin <tspan class="var">θ</tspan></text>
	</svg>
</Figure>
