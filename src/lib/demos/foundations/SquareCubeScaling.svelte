<!--
	@component
	Static diagram: the square–cube law. Doubling a side makes a square 4 times the area
	(2² unit squares) and a cube 8 times the volume (2³ unit cubes).
-->
<script>
	import { Figure } from '#components';

	const s = 40; // one unit
	const dx = 20; // depth offset per unit (oblique projection)
	const dy = -14;
	const base = 186; // ground line

	/** Faces and grid lines of an n × n × n cube with its front-bottom-left corner at (ox, base). */
	function cube(/** @type {number} */ ox, /** @type {number} */ n) {
		const S = n * s;
		const P = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) =>
			[ox + x * s + z * dx, base - y * s + z * dy];
		const pts = (/** @type {number[][]} */ ...p) => p.map((q) => q.join(',')).join(' ');
		const front = pts(P(0, 0, 0), P(n, 0, 0), P(n, n, 0), P(0, n, 0));
		const top = pts(P(0, n, 0), P(n, n, 0), P(n, n, n), P(0, n, n));
		const side = pts(P(n, 0, 0), P(n, 0, n), P(n, n, n), P(n, n, 0));
		/** @type {number[][][]} */
		const grid = [];
		for (let k = 1; k < n; k++) {
			grid.push([P(k, 0, 0), P(k, n, 0)], [P(0, k, 0), P(n, k, 0)]); // front
			grid.push([P(k, n, 0), P(k, n, n)], [P(0, n, k), P(n, n, k)]); // top
			grid.push([P(n, k, 0), P(n, k, n)], [P(n, 0, k), P(n, n, k)]); // side
		}
		return { front, top, side, grid, S };
	}
	const c1 = cube(300, 1);
	const c2 = cube(400, 2);
</script>

<Figure
	alt="Left: a square of side 1 and a square of side 2, which is made of 4 unit squares, so its area is 4 times as big. Right: a cube of side 1 and a cube of side 2, which is made of 8 unit cubes, so its volume is 8 times as big."
	caption="Double the side: the area goes up 2² = 4 times, the volume 2³ = 8 times."
	width={540}
>
	<svg viewBox="0 36 560 196">
		<!-- squares -->
		<text x="110" y="62" text-anchor="middle">area ×4</text>
		<rect x="30" y={base - s} width={s} height={s} class="fill-blue blue" />
		<rect x="110" y={base - 2 * s} width={2 * s} height={2 * s} class="fill-blue blue" />
		<line x1={110 + s} y1={base - 2 * s} x2={110 + s} y2={base} class="blue" stroke-width="1.2" />
		<line x1="110" y1={base - s} x2={110 + 2 * s} y2={base - s} class="blue" stroke-width="1.2" />
		<text x={30 + s / 2} y={base + 22} text-anchor="middle">1</text>
		<text x={110 + s} y={base + 22} text-anchor="middle">2</text>

		<line x1="244" y1="56" x2="244" y2={base + 10} class="muted dash" />

		<!-- cubes -->
		<text x="420" y="62" text-anchor="middle">volume ×8</text>
		{#each [c1, c2] as c}
			<polygon points={c.side} fill="#c9d7ee" class="blue" />
			<polygon points={c.top} fill="#e3ebf7" class="blue" />
			<polygon points={c.front} class="fill-blue blue" />
			{#each c.grid as [a, b]}
				<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="blue" stroke-width="1.2" />
			{/each}
		{/each}
		<text x={300 + s / 2} y={base + 22} text-anchor="middle">1</text>
		<text x={400 + s} y={base + 22} text-anchor="middle">2</text>
	</svg>
</Figure>
