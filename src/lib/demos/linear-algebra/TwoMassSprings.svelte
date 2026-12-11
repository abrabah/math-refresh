<!--
	@component
	Static diagram: two equal masses joined wall–mass–mass–wall by three equal springs, with the
	displacements x₁, x₂, and below it the two normal modes (together, and against each other).
	Used by the eigenvalues lesson.
-->
<script>
	import { Figure } from '#components';

	const y = 62; // spring axis
	const m1 = [140, 200]; // left and right edges of the masses
	const m2 = [300, 360];
	const wallL = 40;
	const wallR = 460;

	/** A zigzag spring from x1 to x2 at height y. @param {number} x1 @param {number} x2 */
	const spring = (x1, x2) => {
		const n = 8;
		const lead = 10;
		const step = (x2 - x1 - 2 * lead) / n;
		let d = `M${x1},${y} L${x1 + lead},${y}`;
		for (let i = 0; i < n; i++) d += ` L${x1 + lead + step * (i + 0.5)},${y + (i % 2 ? 9 : -9)}`;
		return d + ` L${x2 - lead},${y} L${x2},${y}`;
	};
	const c1 = (m1[0] + m1[1]) / 2;
	const c2 = (m2[0] + m2[1]) / 2;
	const rows = [
		{ y: 150, label: 'together', dirs: [1, 1], freq: 'ω = 1' },
		{ y: 188, label: 'against', dirs: [1, -1], freq: 'ω = √3' }
	];
</script>

<Figure
	alt="Two masses m on a floor between two walls, joined wall to mass, mass to mass and mass to wall by three springs of stiffness k. Displacements x1 and x2 point right from each mass's rest position. Below, mode (1, 1): both masses move the same way, angular frequency 1. Mode (1, −1): they move in opposite directions, angular frequency root 3."
	caption="Top: the set-up. Below: the two normal modes, the eigenvectors (1, 1) and (1, −1) of K."
	width={520}
>
	<svg viewBox="0 10 500 200">
		<defs>
			<marker id="two-mass-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="two-mass-arrow-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
			<pattern id="two-mass-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
				<line x1="0" y1="0" x2="0" y2="8" stroke="#8a94a6" stroke-width="2" />
			</pattern>
		</defs>

		<!-- walls and floor -->
		<rect x={wallL - 14} y="25" width="14" height="70" fill="url(#two-mass-hatch)" stroke="none" />
		<line x1={wallL} y1="25" x2={wallL} y2="95" class="ink" />
		<rect x={wallR} y="25" width="14" height="70" fill="url(#two-mass-hatch)" stroke="none" />
		<line x1={wallR} y1="25" x2={wallR} y2="95" class="ink" />
		<line x1={wallL} y1="95" x2={wallR} y2="95" class="ink" stroke-width="1.5" />

		<!-- springs -->
		<path d={spring(wallL, m1[0])} fill="none" class="muted" />
		<path d={spring(m1[1], m2[0])} fill="none" class="muted" />
		<path d={spring(m2[1], wallR)} fill="none" class="muted" />
		{#each [(wallL + m1[0]) / 2, (m1[1] + m2[0]) / 2, (m2[1] + wallR) / 2] as kx}
			<text x={kx} y="42" text-anchor="middle" class="var">k</text>
		{/each}

		<!-- masses -->
		<rect x={m1[0]} y="37" width={m1[1] - m1[0]} height="57" class="fill-blue blue" />
		<rect x={m2[0]} y="37" width={m2[1] - m2[0]} height="57" class="fill-blue blue" />
		<text x={c1} y="72" text-anchor="middle" class="var">m</text>
		<text x={c2} y="72" text-anchor="middle" class="var">m</text>

		<!-- displacements from rest -->
		{#each [[c1, '₁'], [c2, '₂']] as [cx, sub]}
			<line x1={cx} y1="98" x2={cx} y2="118" class="muted" stroke-width="1.2" />
			<line x1={cx} y1="110" x2={+cx + 34} y2="110" class="red" stroke-width="2" marker-end="url(#two-mass-arrow)" />
			<text x={+cx + 40} y="115" class="red"><tspan class="var">x</tspan>{sub}</text>
		{/each}

		<!-- the two modes -->
		<line x1={wallL} y1="130" x2={wallR} y2="130" class="muted" stroke-width="1" />
		{#each rows as r}
			<text x={wallL - 8} y={r.y + 5} class="small muted">{r.label}</text>
			{#each [c1, c2] as cx, i}
				<line x1={cx - 22 * r.dirs[i]} y1={r.y} x2={cx + 22 * r.dirs[i]} y2={r.y} class="ink" stroke-width="2" marker-end="url(#two-mass-arrow-ink)" />
			{/each}
			<text x={wallR + 8} y={r.y + 5} text-anchor="end" class="small muted">{r.freq}</text>
		{/each}
	</svg>
</Figure>
