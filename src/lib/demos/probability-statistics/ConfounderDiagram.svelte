<!--
	@component
	Static diagram: a confounder drives both the supposed cause and the outcome, which then look
	associated (dashed line). Used by the statistical thinking lesson.

	<ConfounderDiagram confounder="Hot weather" cause="Ice cream sales" outcome="Drownings" />
-->
<script>
	import { Figure } from '#components';

	let { confounder, cause, outcome, caption = 'The confounder pushes both; the link between the bottom two is only an association.' } = $props();

	const w = (/** @type {string} */ s) => Math.max(130, s.length * 8.6 + 28);
	const top = { x: 270, y: 44 };
	const left = { x: 120, y: 170 };
	const right = { x: 420, y: 170 };
	const bh = 40;
</script>

<Figure
	alt="Three boxes. At the top, {confounder}, with solid arrows down to {cause} on the left and {outcome} on the right. A dashed line joins {cause} and {outcome}, labelled association."
	{caption}
	width={540}
>
	<svg viewBox="0 10 540 200">
		<defs>
			<marker id="confounder-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<line x1={top.x - 40} y1={top.y + bh / 2} x2={left.x + 20} y2={left.y - bh / 2 - 3} class="ink" marker-end="url(#confounder-arrow)" />
		<line x1={top.x + 40} y1={top.y + bh / 2} x2={right.x - 20} y2={right.y - bh / 2 - 3} class="ink" marker-end="url(#confounder-arrow)" />
		<text x={(top.x + left.x) / 2 - 14} y={(top.y + left.y) / 2 + 2} text-anchor="end" class="small muted">causes</text>
		<text x={(top.x + right.x) / 2 + 14} y={(top.y + right.y) / 2 + 2} class="small muted">causes</text>

		<line x1={left.x + w(cause) / 2} y1={left.y} x2={right.x - w(outcome) / 2} y2={right.y} class="red dash" stroke-width="2" />
		<text x={(left.x + right.x) / 2 + (w(cause) - w(outcome)) / 4} y={left.y - 8} text-anchor="middle" class="small red">association</text>

		<rect x={top.x - w(confounder) / 2} y={top.y - bh / 2} width={w(confounder)} height={bh} rx="8" class="fill-gold gold" />
		<text x={top.x} y={top.y + 5} text-anchor="middle">{confounder}</text>
		<rect x={left.x - w(cause) / 2} y={left.y - bh / 2} width={w(cause)} height={bh} rx="8" class="fill-blue blue" />
		<text x={left.x} y={left.y + 5} text-anchor="middle">{cause}</text>
		<rect x={right.x - w(outcome) / 2} y={right.y - bh / 2} width={w(outcome)} height={bh} rx="8" class="fill-blue blue" />
		<text x={right.x} y={right.y + 5} text-anchor="middle">{outcome}</text>
	</svg>
</Figure>
