<!--
	@component
	Static diagram: a disc covered by small grid squares, and its image under A = [[1, 1], [0, 2]]
	(det A = 2). Every small square becomes a parallelogram of twice the area, so the whole shape
	doubles too. Used by the determinants lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const s = 34; // px per unit
	const A = [1, 1, 0, 2]; // row by row
	const map = (/** @type {number[]} */ [x, y]) => [A[0] * x + A[1] * y, A[2] * x + A[3] * y];
	const L = { ox: 75, oy: 150 };
	const Rt = { ox: 370, oy: 150 };
	const scr = (/** @type {{ox: number, oy: number}} */ o, /** @type {number[]} */ [x, y]) => [o.ox + s * x, o.oy - s * y];
	const poly = (/** @type {{ox: number, oy: number}} */ o, /** @type {number[][]} */ ps, /** @type {boolean} */ t) =>
		ps.map((p) => scr(o, t ? map(p) : p).join(',')).join(' ');

	const h = 0.5; // grid step
	const n = 3; // cells from the centre to each side
	const rad = 1.3;
	/** @type {{ pts: number[][], inside: boolean, mark: boolean }[]} */
	const cells = [];
	for (let i = -n; i < n; i++)
		for (let j = -n; j < n; j++) {
			const cx = (i + 0.5) * h;
			const cy = (j + 0.5) * h;
			cells.push({
				pts: [[i * h, j * h], [(i + 1) * h, j * h], [(i + 1) * h, (j + 1) * h], [i * h, (j + 1) * h]],
				inside: cx * cx + cy * cy < rad * rad,
				mark: i === 0 && j === 0
			});
		}
	const circle = Array.from({ length: 73 }, (_, k) => {
		const t = (k / 72) * 2 * Math.PI;
		return [rad * Math.cos(t), rad * Math.sin(t)];
	});
</script>

<Figure
	alt="Left: a disc R drawn over a grid of small squares, with the squares inside it shaded. Right: the same picture after the matrix A with rows (1, 1) and (0, 2), whose determinant is 2. Every square has become a slanted parallelogram of twice the area, the disc has become a tilted ellipse A of R, and one marked square and its image are highlighted."
	caption="Every little square doubles in area, so the whole shape does: area of A(R) = |det A| × area of R."
	width={560}
>
	<svg viewBox="10 40 560 225">
		{#each [false, true] as t (t)}
			{@const o = t ? Rt : L}
			{#each cells as cell, k (k)}
				<polygon points={poly(o, cell.pts, t)} class="{cell.mark ? 'fill-gold' : cell.inside ? 'fill-blue' : ''} muted" fill={cell.mark || cell.inside ? undefined : 'none'} stroke-width="0.7" />
			{/each}
			<polygon points={poly(o, circle, t)} fill="none" class="red" stroke-width="2.2" />
		{/each}

		<text x={L.ox} y={L.oy + n * h * s + 26} text-anchor="middle" class="var red">R</text>
		<text x={Rt.ox - 80} y={Rt.oy - 70} text-anchor="middle" class="red"><tspan class="var">A</tspan>(<tspan class="var">R</tspan>)</text>

		<SvgArrow from={[L.ox + 80, L.oy]} to={[L.ox + 150, L.oy]} colour="muted" width={1.5} head={9} />
		<text x={L.ox + 115} y={L.oy - 12} text-anchor="middle" class="var">A</text>
		<text x={L.ox + 115} y={L.oy + 24} text-anchor="middle" class="small">det <tspan class="var">A</tspan> = 2</text>
	</svg>
</Figure>
