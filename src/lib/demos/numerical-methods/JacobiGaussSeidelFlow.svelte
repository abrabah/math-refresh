<!--
	@component
	Static diagram: where each new value comes from, for one sweep on a 3 × 3 system.
	Jacobi (left): every new value uses only old values. Gauss–Seidel (right): new values are
	used as soon as they exist (red arrows), so the updates must happen in order.
-->
<script>
	import { Figure } from '#components';

	const names = ['x', 'y', 'z'];
	const bw = 46;
	const bh = 32;
	const rowY = (/** @type {number} */ r) => 70 + r * 62;
	const panels = [
		{ title: 'Jacobi', ox: 30, gs: false },
		{ title: 'Gauss–Seidel', ox: 320, gs: true }
	];
	const oldX = 0;
	const newX = 150;
	/** old → new arrows: from old row a to new row b, a ≠ b; in Gauss–Seidel only a > b */
	const pairs = [0, 1, 2].flatMap((a) => [0, 1, 2].filter((b) => b !== a).map((b) => [a, b]));
</script>

<Figure
	alt="Two diagrams of one sweep on unknowns x, y, z. Left, Jacobi: a column of old values and a column of new values; each new value has grey arrows from the two other old values only. Right, Gauss–Seidel: new x has arrows from old y and old z; new y has an arrow from old z and a red arrow from new x; new z has red arrows from new x and new y."
	caption="Jacobi reads only old values, so all three updates can run at once. Gauss–Seidel uses each new value straight away (red), so they run in order."
	width={600}
>
	<svg viewBox="0 10 610 250">
		<defs>
			<marker id="jgs-grey" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="jgs-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>
		{#each panels as p}
			<text x={p.ox + (newX + bw) / 2} y="30" text-anchor="middle">{p.title}</text>
			<text x={p.ox + oldX + bw / 2} y="52" text-anchor="middle" class="small muted">old</text>
			<text x={p.ox + newX + bw / 2} y="52" text-anchor="middle" class="small muted">new</text>
			{#each pairs as [a, b]}
				{#if !p.gs || a > b}
					<line x1={p.ox + oldX + bw} y1={rowY(a) + bh / 2} x2={p.ox + newX - 3} y2={rowY(b) + bh / 2} class="muted" stroke-width="1.4" marker-end="url(#jgs-grey)" />
				{/if}
			{/each}
			{#if p.gs}
				<!-- new → new, curving round the right-hand side -->
				{#each [[0, 1], [0, 2], [1, 2]] as [a, b]}
					{@const x = p.ox + newX + bw}
					{@const bulge = b - a === 2 ? 58 : 30}
					<path d="M{x},{rowY(a) + bh / 2} C{x + bulge},{rowY(a) + bh / 2} {x + bulge},{rowY(b) + bh / 2} {x + 3},{rowY(b) + bh / 2}" fill="none" class="red" stroke-width="1.8" marker-end="url(#jgs-red)" />
				{/each}
			{/if}
			{#each names as v, r}
				<rect x={p.ox + oldX} y={rowY(r)} width={bw} height={bh} rx="5" fill="#eef0f4" class="muted" stroke-width="1.2" />
				<text x={p.ox + oldX + bw / 2} y={rowY(r) + 22} text-anchor="middle" class="var">{v}</text>
				<rect x={p.ox + newX} y={rowY(r)} width={bw} height={bh} rx="5" class="fill-blue blue" stroke-width="1.5" />
				<text x={p.ox + newX + bw / 2} y={rowY(r) + 22} text-anchor="middle" class="var">{v}</text>
			{/each}
		{/each}
	</svg>
</Figure>
