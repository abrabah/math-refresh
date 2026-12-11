<!--
	@component
	Static diagram: the unit square sheared up (B) then sideways (A), giving AB, and the other
	way round, giving BA. Different parallelograms. Used by the matrices lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const s = 32; // px per unit
	const I = [1, 0, 0, 1];
	const A = [1, 1, 0, 1]; // sideways shear, stored row by row
	const B = [1, 0, 1, 1]; // upward shear
	const mul = (/** @type {number[]} */ m, /** @type {number[]} */ n) => [
		m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3],
		m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3]
	];
	const AB = mul(A, B);
	const BA = mul(B, A);
	const colX = [30, 205, 380];
	const rows = [
		{ y: 140, mats: [I, B, AB], steps: ['B', 'A'], name: 'AB' },
		{ y: 275, mats: [I, A, BA], steps: ['A', 'B'], name: 'BA' }
	];
	const P = (/** @type {number} */ ox, /** @type {number} */ oy, /** @type {number} */ x, /** @type {number} */ y) => [ox + s * x, oy - s * y];
	const shape = (/** @type {number[]} */ m, /** @type {number} */ ox, /** @type {number} */ oy) =>
		[
			[0, 0],
			[m[0], m[2]],
			[m[0] + m[1], m[2] + m[3]],
			[m[1], m[3]]
		]
			.map(([x, y]) => P(ox, oy, x, y).join(','))
			.join(' ');
	const grid = [0, 1, 2, 3];
</script>

<Figure
	alt="Two rows of three small grids. Top row: the unit square; after B, the upward shear, it becomes a parallelogram leaning up; after A, the sideways shear, it becomes the parallelogram with sides (2, 1) and (1, 1), labelled AB. Bottom row: the unit square; after A it leans sideways; after B it becomes the parallelogram with sides (1, 1) and (1, 2), labelled BA. The two final shapes differ."
	caption="Up then sideways (AB) and sideways then up (BA) give different parallelograms."
	width={540}
>
	<svg viewBox="15 25 500 260">
		{#each rows as row (row.name)}
			{#each row.mats as m, i (i)}
				{@const ox = colX[i]}
				{#each grid as g (g)}
					<line x1={P(ox, row.y, g, 0)[0]} y1={P(ox, row.y, g, 0)[1]} x2={P(ox, row.y, g, 3)[0]} y2={P(ox, row.y, g, 3)[1]} class="muted" stroke-width="0.5" />
					<line x1={P(ox, row.y, 0, g)[0]} y1={P(ox, row.y, 0, g)[1]} x2={P(ox, row.y, 3, g)[0]} y2={P(ox, row.y, 3, g)[1]} class="muted" stroke-width="0.5" />
				{/each}
				<polygon points={shape(m, ox, row.y)} class="fill-blue blue" stroke-width="1.2" />
				<SvgArrow from={P(ox, row.y, 0, 0)} to={P(ox, row.y, m[0], m[2])} colour="red" width={2.5} head={9} />
				<SvgArrow from={P(ox, row.y, 0, 0)} to={P(ox, row.y, m[1], m[3])} colour="green" width={2.5} head={9} />
				{#if i < 2}
					<SvgArrow from={[ox + 112, row.y - 50]} to={[ox + 160, row.y - 50]} colour="muted" width={1.5} head={9} />
					<text x={ox + 136} y={row.y - 60} text-anchor="middle" class="var">{row.steps[i]}</text>
				{/if}
			{/each}
			<text x={colX[2] + 3 * s + 10} y={row.y - 3 * s + 14}><tspan class="var">{row.name[0]}</tspan><tspan class="var">{row.name[1]}</tspan></text>
		{/each}
	</svg>
</Figure>
