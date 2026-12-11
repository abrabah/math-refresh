<!--
	@component
	Static diagram: end-on cross-section of a round shaft of diameter S inside a hole of diameter H,
	gap exaggerated. Used by the mixed problems (shaft and hole fit).
-->
<script>
	import { Figure } from '#components';

	const c = { x: 170, y: 140 };
	const rH = 92, rS = 76;
</script>

<Figure
	alt="End-on cross-section: a square block with a round hole of diameter H, and inside it a round shaft of diameter S, slightly smaller, with a thin ring of clearance between them (exaggerated). The shaft fits only if H − S is greater than 0."
	caption="The shaft fits only if the clearance H − S is positive. (Gap exaggerated.)"
	width={420}
>
	<svg viewBox="0 0 400 270">
		<defs>
			<marker id="shaft-hole-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- block with the hole -->
		<path
			d="M{c.x - 120},{c.y - 110} H{c.x + 120} V{c.y + 120} H{c.x - 120} Z M{c.x + rH},{c.y} A{rH},{rH} 0 1,0 {c.x - rH},{c.y} A{rH},{rH} 0 1,0 {c.x + rH},{c.y} Z"
			fill-rule="evenodd"
			class="fill-orange orange"
		/>
		<!-- shaft -->
		<circle cx={c.x} cy={c.y} r={rS} class="fill-blue blue" />

		<!-- S across the shaft -->
		<line x1={c.x - rS + 2} y1={c.y + 20} x2={c.x + rS - 2} y2={c.y + 20} class="ink" stroke-width="1.4" marker-start="url(#shaft-hole-arrow)" marker-end="url(#shaft-hole-arrow)" />
		<text x={c.x} y={c.y + 12} text-anchor="middle" class="var blue" style="font-size: 20px">S</text>
		<text x={c.x} y={c.y - 30} text-anchor="middle" class="blue">shaft</text>

		<!-- H across the hole, along a chord above the shaft's widest point -->
		<line x1={c.x - rH} y1={c.y} x2={c.x - rH} y2={18} class="muted" stroke-width="1" stroke-dasharray="3 3" />
		<line x1={c.x + rH} y1={c.y} x2={c.x + rH} y2={18} class="muted" stroke-width="1" stroke-dasharray="3 3" />
		<line x1={c.x - rH + 2} y1={14} x2={c.x + rH - 2} y2={14} class="ink" stroke-width="1.4" marker-start="url(#shaft-hole-arrow)" marker-end="url(#shaft-hole-arrow)" />
		<text x={c.x} y={9} text-anchor="middle" class="var orange" style="font-size: 20px">H</text>

		<!-- labels -->
		<text x={c.x + 132} y={c.y - 70} class="orange">hole</text>
		<line x1={c.x + 128} y1={c.y - 75} x2={c.x + 0.643 * rH + 2} y2={c.y - 0.766 * rH + 2} class="orange" stroke-width="1" />
		<text x={c.x + 132} y={c.y + 70}>clearance</text>
		<line x1={c.x + 128} y1={c.y + 64} x2={c.x + 0.707 * 84} y2={c.y + 0.707 * 84} class="ink" stroke-width="1" />
	</svg>
</Figure>
