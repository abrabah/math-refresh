<!--
	@component
	Static diagram: two skew lines. L1 lies on a floor plane; L2 runs above it in a different
	direction. Their shadows cross, the lines don't. Used by the lines and planes lesson.
-->
<script>
	import { Figure } from '#components';

	const S = 52;
	const k = 0.62;
	const c = Math.cos((30 * Math.PI) / 180);
	const s = Math.sin((30 * Math.PI) / 180);
	const P = (/** @type {number[]} */ [x, y, z]) => [40 + S * x + S * k * y * c, 250 - S * z - S * k * y * s];
	const pts = (/** @type {number[][]} */ ps) => ps.map((p) => P(p).join(',')).join(' ');
	const h = 1.7;
	const floor = [[0, 0, 0], [6, 0, 0], [6, 4, 0], [0, 4, 0]];
	const L1 = [[0, 1, 0], [6, 3, 0]];
	const L2 = [[1, 4, h], [5, 0, h]];
	const X = [3, 2, 0];
	const line = (/** @type {number[][]} */ [a, b]) => ({ x1: P(a)[0], y1: P(a)[1], x2: P(b)[0], y2: P(b)[1] });
</script>

<Figure
	alt="A shaded floor plane seen at an angle. Line L1 lies on the floor. Line L2 runs above the floor in a different direction. The dashed shadow of L2 on the floor crosses L1 at one point, and a dashed vertical segment from there up to L2 shows the gap between them."
	caption="L₂ passes over L₁ like a bridge over a motorway: their shadows cross, the lines never meet."
	width={440}
>
	<svg viewBox="30 85 410 185">
		<polygon points={pts(floor)} class="fill-gold muted" stroke-width="1.2" />
		<line {...line(L1)} class="blue" stroke-width="3" />
		<line {...line([[1, 4, 0], [5, 0, 0]])} class="red dash" />
		<line {...line([X, [3, 2, h]])} class="ink dash" />
		<circle cx={P(X)[0]} cy={P(X)[1]} r="3" />
		<line {...line(L2)} class="red" stroke-width="3" />
		<circle cx={P([3, 2, h])[0]} cy={P([3, 2, h])[1]} r="3.5" fill="#e05d5d" class="red" />

		<text x={P(L1[1])[0] + 8} y={P(L1[1])[1] + 5} class="var blue">L<tspan font-size="12" dy="4">1</tspan></text>
		<text x={P(L2[1])[0] + 8} y={P(L2[1])[1] + 5} class="var red">L<tspan font-size="12" dy="4">2</tspan></text>
		<text x={P([5, 0, 0])[0] + 14} y={P([5, 0, 0])[1] - 6} class="small red">shadow of L₂</text>
	</svg>
</Figure>
