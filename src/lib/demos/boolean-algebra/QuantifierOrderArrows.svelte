<!--
	@component
	Static diagram contrasting ∀x ∃y and ∃y ∀x with "x trusts y": on the left every person points
	to someone they trust (different people); on the right everyone points to the same person.
	Used in the implication-and-quantifiers lesson.
-->
<script>
	import { Figure } from '#components';

	const people = ['Ana', 'Ben', 'Cleo', 'Dev'];
	const ys = [70, 110, 150, 190];
	const left = { x1: 70, x2: 190 };
	const right = { x1: 310, x2: 430 };
	const trustsLeft = [1, 2, 0, 0]; // each person's own choice
	const trustsRight = [2, 2, 2, 2]; // everyone picks Cleo

	/** Fans out the arrowheads of several arrows that end at the same person. */
	function spread(/** @type {number[]} */ t, /** @type {number} */ i) {
		const same = t.map((v, k) => (v === t[i] ? k : -1)).filter((k) => k >= 0);
		return (same.indexOf(i) - (same.length - 1) / 2) * 5;
	}
</script>

<Figure
	alt="Two panels, each with the same four people in a column on the left and again on the right, and an arrow from each person to someone they trust. Left panel, for all x there exists y: Ana trusts Ben, Ben trusts Cleo, Cleo and Dev trust Ana. Right panel, there exists y for all x: all four arrows point to Cleo."
	caption="Left: each x picks their own y. Right: one y works for every x. The right picture is the stronger claim."
	width={500}
>
	<svg viewBox="0 0 500 220">
		<defs>
			<marker id="trust-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>
		{#each [[left, trustsLeft, ['∀', 'x', '∃', 'y']], [right, trustsRight, ['∃', 'y', '∀', 'x']]] as [side, trusts, title]}
			{@const s = /** @type {{ x1: number, x2: number }} */ (side)}
			{@const t = /** @type {number[]} */ (trusts)}
			{@const q = /** @type {string[]} */ (title)}
			<text x={(s.x1 + s.x2) / 2} y="24" text-anchor="middle" font-family="var(--font-body)" font-size="19">{q[0]}<tspan class="var">{q[1]}</tspan>&nbsp;&nbsp;{q[2]}<tspan class="var">{q[3]}</tspan></text>
			<text x={s.x1} y="46" text-anchor="middle" class="small muted">person <tspan class="var">x</tspan></text>
			<text x={s.x2} y="46" text-anchor="middle" class="small muted">trusts <tspan class="var">y</tspan></text>
			{#each people as name, i}
				<line x1={s.x1 + 26} y1={ys[i]} x2={s.x2 - 28} y2={ys[t[i]] + spread(t, i)} class="blue" stroke-width="1.6" marker-end="url(#trust-arrow)" />
				<text x={s.x1} y={ys[i] + 5} text-anchor="middle" class="small">{name}</text>
				<text x={s.x2} y={ys[i] + 5} text-anchor="middle" class="small" font-weight={t.every((v) => v === i) ? 700 : 400}>{name}</text>
			{/each}
		{/each}
		<line x1="250" y1="10" x2="250" y2="210" class="muted" stroke-width="1" />
	</svg>
</Figure>
