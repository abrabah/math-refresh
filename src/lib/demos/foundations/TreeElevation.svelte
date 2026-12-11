<!--
	@component
	Static diagram: standing 30 m from a tree, the line of sight to its top makes 40° with the ground;
	the tree's height h is the side opposite the angle. To scale. Used in the right-triangle trigonometry lesson.
-->
<script>
	import { Figure } from '#components';

	const k = 8; // px per metre
	const g = 250; // ground y
	const x0 = 40; // you
	const run = 30 * k;
	const xt = x0 + run; // the tree's trunk
	const h = 30 * Math.tan((40 * Math.PI) / 180) * k; // ≈ 25.2 m
	const top = g - h;
	const r = 46;
	const a = (40 * Math.PI) / 180;
	const m = 11;
</script>

<Figure
	alt="Level ground. You stand at the left; a tree stands 30 metres to the right. A dashed line of sight runs from you to the top of the tree, making a 40 degree angle with the ground. The tree's height, h, is marked in red; the triangle has a right angle at the base of the tree."
	caption="The ground, the tree and your line of sight make a right triangle: 30 m adjacent, h opposite the 40°."
	width={420}
>
	<svg viewBox="10 {top - 20} 380 {h + 70}">
		<!-- the tree, drawn behind the triangle -->
		<rect x={xt - 5} y={g - h * 0.45} width="10" height={h * 0.45} fill="#b08d6a" stroke="none" />
		<ellipse cx={xt} cy={top + h * 0.33} rx="46" ry={h * 0.33} class="fill-green green" stroke-width="1.5" />

		<line x1="15" y1={g} x2="380" y2={g} class="muted" />
		<line x1={x0} y1={g} x2={xt} y2={top} class="ink dash" />
		<line x1={xt} y1={g} x2={xt} y2={top} class="red" stroke-width="2.5" />
		<polyline points="{xt - m},{g} {xt - m},{g - m} {xt},{g - m}" fill="none" class="ink" stroke-width="1.2" />
		<path d="M{x0 + r},{g} A{r},{r} 0 0 0 {x0 + r * Math.cos(a)},{g - r * Math.sin(a)}" fill="none" class="gold" stroke-width="1.5" />
		<circle cx={x0} cy={g} r="4" />

		<text x={x0} y={g + 22} text-anchor="middle" class="small muted">you</text>
		<text x={x0 + r + 6} y={g - 12} class="small gold">40°</text>
		<text x={x0 + run / 2} y={g + 22} text-anchor="middle">30 m</text>
		<text x={xt + 56} y={g - h / 2 + 6} class="var red">h</text>
	</svg>
</Figure>
