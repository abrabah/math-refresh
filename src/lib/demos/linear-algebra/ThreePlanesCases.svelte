<!--
	@component
	Static diagram, three panels: three planes meeting at one point (a room's corner), along one
	line (pages at a book's spine), and nowhere (each pair meets, but in three parallel lines).
	Used by the Gaussian elimination lesson.
-->
<script>
	import { Figure } from '#components';

	const S = 46;
	const k = 0.6;
	const c = Math.cos((35 * Math.PI) / 180);
	const s = Math.sin((35 * Math.PI) / 180);
	/** oblique projection with x right, y back, z up, from origin (ox, oy) */
	const proj = (/** @type {number} */ ox, /** @type {number} */ oy) => (/** @type {number[]} */ [x, y, z]) => [
		ox + S * x + S * k * y * c,
		oy - S * z - S * k * y * s
	];
	const poly = (/** @type {(p: number[]) => number[]} */ P, /** @type {number[][]} */ ps) =>
		ps.map((p) => P(p).join(',')).join(' ');

	// 1. a room's corner
	const A = proj(30, 180);
	const L = 2.3;
	const H = 2.1;
	const room = [
		{ pts: [[0, L, 0], [L, L, 0], [L, L, H], [0, L, H]], cls: 'fill-blue blue' },
		{ pts: [[0, 0, 0], [0, L, 0], [0, L, H], [0, 0, H]], cls: 'fill-green green' },
		{ pts: [[0, 0, 0], [L, 0, 0], [L, L, 0], [0, L, 0]], cls: 'fill-gold gold' }
	];
	const corner = A([0, L, 0]);

	// 2. three planes through one vertical line
	const B = proj(300, 165);
	const h = 2.2;
	const r = 1.4;
	const book = [0, 90, 150].map((deg, i) => {
		const a = (deg * Math.PI) / 180;
		const d = [r * Math.cos(a), r * Math.sin(a)];
		return {
			pts: [[-d[0], -d[1], 0], [d[0], d[1], 0], [d[0], d[1], h], [-d[0], -d[1], h]],
			cls: ['fill-blue blue', 'fill-green green', 'fill-gold gold'][i]
		};
	});

	// 3. a triangular tube: every pair of planes meets, in three parallel lines
	const C = proj(470, 175);
	const D = 2.3;
	const tri = [[0, 0], [2, 0], [1, 1.7]]; // (x, z) corners
	const ext = 0.32; // extend each plane past its edges
	const tube = [
		[0, 1],
		[1, 2],
		[2, 0]
	].map(([i, j], n) => {
		const [p, q] = [tri[i], tri[j]];
		const e = [(q[0] - p[0]) * ext, (q[1] - p[1]) * ext];
		const a = [p[0] - e[0], p[1] - e[1]];
		const b = [q[0] + e[0], q[1] + e[1]];
		return {
			pts: [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], D, b[1]], [a[0], D, a[1]]],
			cls: ['fill-gold gold', 'fill-green green', 'fill-blue blue'][n]
		};
	});
</script>

<Figure
	alt="Three panels. Left: two walls and a floor meeting at a single corner point. Middle: three planes all passing through one vertical line, like pages fanning from a book's spine. Right: three planes arranged like the sides of a triangular tube; each pair meets in a line, the three lines are parallel, and no point lies on all three planes."
	caption="Three planes in space: one common point, a whole common line, or none at all."
	width={640}
>
	<svg viewBox="10 20 650 215">
		{#each room as f, i (i)}<polygon points={poly(A, f.pts)} class={f.cls} stroke-width="1.2" />{/each}
		<circle cx={corner[0]} cy={corner[1]} r="5" fill="#e05d5d" />
		<text x="115" y="225" text-anchor="middle" class="small">one point</text>

		{#each book as f, i (i)}<polygon points={poly(B, f.pts)} class={f.cls} stroke-width="1.2" />{/each}
		<line x1={B([0, 0, -0.3])[0]} y1={B([0, 0, -0.3])[1]} x2={B([0, 0, h + 0.3])[0]} y2={B([0, 0, h + 0.3])[1]} class="red" stroke-width="3" />
		<text x="300" y="225" text-anchor="middle" class="small">a common line</text>

		{#each tube as f, i (i)}<polygon points={poly(C, f.pts)} class={f.cls} stroke-width="1.2" />{/each}
		{#each tri as [x, z], i (i)}
			<line x1={C([x, 0, z])[0]} y1={C([x, 0, z])[1]} x2={C([x, D, z])[0]} y2={C([x, D, z])[1]} class="ink" stroke-width="2" />
		{/each}
		<text x="555" y="225" text-anchor="middle" class="small">no common point</text>
	</svg>
</Figure>
