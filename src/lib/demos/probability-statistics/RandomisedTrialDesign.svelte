<!--
	@component
	Static diagram: the flow of a double-blind randomised controlled trial. Volunteers are split at
	random into treatment and placebo groups, and the outcomes are compared.
	Used by the statistical thinking lesson.
-->
<script>
	import { Figure } from '#components';

	const bh = 40;
	/** @type {[number, number, number, string, string][]} cx, cy, width, label, class */
	const boxes = [
		[62, 110, 104, 'volunteers', 'fill-purple purple'],
		[300, 52, 124, 'treatment', 'fill-blue blue'],
		[300, 168, 124, 'placebo', 'fill-blue blue'],
		[500, 110, 108, 'compare', 'fill-green green']
	];
	const coin = { x: 168, y: 110, r: 26 };
</script>

<Figure
	alt="A flow diagram. Volunteers go to a coin labelled random, which sends each person either to the treatment group or to the placebo group. A dashed frame around both groups is labelled double-blind: nobody knows who got which. Arrows from both groups lead to a box labelled compare outcomes."
	caption="Chance, not the doctor or the patient, decides who gets the treatment."
	width={580}
>
	<svg viewBox="0 0 560 230">
		<defs>
			<marker id="rct-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<!-- blinding frame -->
		<rect x={222} y={18} width={156} height={184} rx="10" fill="none" class="muted dash" />
		<text x={300} y={224} text-anchor="middle" class="small muted">double-blind: nobody knows who got which</text>

		<!-- arrows -->
		<line x1={114} y1={110} x2={coin.x - coin.r - 4} y2={110} class="ink" stroke-width="1.6" marker-end="url(#rct-arrow)" />
		<line x1={coin.x + 20} y1={95} x2={236} y2={60} class="ink" stroke-width="1.6" marker-end="url(#rct-arrow)" />
		<line x1={coin.x + 20} y1={125} x2={236} y2={160} class="ink" stroke-width="1.6" marker-end="url(#rct-arrow)" />
		<line x1={364} y1={60} x2={444} y2={98} class="ink" stroke-width="1.6" marker-end="url(#rct-arrow)" />
		<line x1={364} y1={160} x2={444} y2={122} class="ink" stroke-width="1.6" marker-end="url(#rct-arrow)" />

		<!-- coin -->
		<circle cx={coin.x} cy={coin.y} r={coin.r} class="fill-gold gold" />
		<text x={coin.x} y={coin.y + 5} text-anchor="middle" class="small">random</text>

		{#each boxes as [cx, cy, w, label, cls]}
			<rect x={cx - w / 2} y={cy - bh / 2} width={w} height={bh} rx="8" class={cls} />
			<text x={cx} y={cy + 5} text-anchor="middle">{label}</text>
		{/each}
		<text x={500} y={150} text-anchor="middle" class="small muted">outcomes</text>
	</svg>
</Figure>
