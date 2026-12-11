<!--
	@component
	Static diagram: the three cube roots of unity used by three-phase power, 1, e^(−2πi/3) and
	e^(−4πi/3), drawn as arrows from the origin (left), and the same three arrows placed head to
	tail (right), where they close into a triangle: their sum is zero.
-->
<script>
	import { Figure } from '#components';

	const L = 80;
	const dirs = [0, -120, -240].map((d) => (d * Math.PI) / 180);
	const vec = (/** @type {number} */ a) => [L * Math.cos(a), -L * Math.sin(a)];
	const colors = ['red', 'green', 'blue'];

	const O = [125, 112];
	// head to tail: start at A
	const A = [290, 78];
	const chain = dirs.reduce(
		(acc, a) => {
			const [x, y] = acc[acc.length - 1];
			const [dx, dy] = vec(a);
			acc.push([x + dx, y + dy]);
			return acc;
		},
		[A]
	);
	// shorten arrows a little so the arrowhead tip lands on the point
	const shorten = (/** @type {number[]} */ p, /** @type {number[]} */ q, d = 3) => {
		const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
		return [q[0] - ((q[0] - p[0]) * d) / len, q[1] - ((q[1] - p[1]) * d) / len];
	};
</script>

<Figure
	alt="Left: three arrows of equal length from one point, at 0°, −120° and +120° (that is −240°), labelled 1, e to the −2πi/3 and e to the −4πi/3. Right: the same three arrows placed head to tail form an equilateral triangle that ends where it started."
	caption="Laid head to tail, the three phases close into a triangle and end where they began: the sum is zero."
	width={460}
>
	<svg viewBox="0 20 420 200">
		<defs>
			{#each [['red', '#e05d5d'], ['green', '#2a9d8f'], ['blue', '#3d7dd8']] as [name, col]}
				<marker id="threephase-{name}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
					<path d="M0,0 L10,5 L0,10 z" fill={col} stroke="none" />
				</marker>
			{/each}
		</defs>

		<!-- the three phases from one point -->
		{#each dirs as a, i}
			{@const [dx, dy] = vec(a)}
			{@const tip = shorten(O, [O[0] + dx, O[1] + dy])}
			<line x1={O[0]} y1={O[1]} x2={tip[0]} y2={tip[1]} class={colors[i]} stroke-width="2.5" marker-end="url(#threephase-{colors[i]})" />
		{/each}
		<circle cx={O[0]} cy={O[1]} r="3" fill="#2b3445" stroke="none" />
		<text x={O[0] + L + 8} y={O[1] + 5} class="red">1</text>
		<text x={O[0] - 46} y={O[1] + 84} text-anchor="end" class="green">e<tspan dy="-7" font-size="12.5">−2π<tspan class="var">i</tspan>/3</tspan></text>
		<text x={O[0] - 46} y={O[1] - 66} text-anchor="end" class="blue">e<tspan dy="-7" font-size="12.5">−4π<tspan class="var">i</tspan>/3</tspan></text>
		<text x={O[0]} y="212" text-anchor="middle" class="small muted">the three phases</text>

		<!-- head to tail -->
		{#each dirs as _, i}
			{@const tip = shorten(chain[i], chain[i + 1])}
			<line x1={chain[i][0]} y1={chain[i][1]} x2={tip[0]} y2={tip[1]} class={colors[i]} stroke-width="2.5" marker-end="url(#threephase-{colors[i]})" />
		{/each}
		<circle cx={A[0]} cy={A[1]} r="3.5" fill="#2b3445" stroke="none" />
		<text x={A[0] - 8} y={A[1] - 6} text-anchor="end" class="small">start = end</text>
		<text x={(A[0] + chain[1][0]) / 2} y="212" text-anchor="middle" class="small muted">head to tail: sum = 0</text>
	</svg>
</Figure>
