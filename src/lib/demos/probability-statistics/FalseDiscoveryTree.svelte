<!--
	@component
	Static tree diagram: 1,000 hypotheses, 10% true, power 0.8 and α = 0.05, split into
	significant and non-significant results. Used by the statistical thinking lesson.
-->
<script>
	import { Figure } from '#components';

	const bh = 34;
	const root = { x: 70, y: 150, w: 120, t: '1,000 tested' };
	const mid = [
		{ x: 240, y: 75, w: 100, t: '100 true', cls: 'fill-green green' },
		{ x: 240, y: 225, w: 100, t: '900 false', cls: 'fill-red red' }
	];
	const leaves = [
		{ x: 450, y: 40, t: '80 significant', cls: 'fill-green green', from: 0, p: 'power 0.8' },
		{ x: 450, y: 110, t: '20 missed', cls: 'muted', from: 0, p: '0.2' },
		{ x: 450, y: 190, t: '45 significant', cls: 'fill-red red', from: 1, p: 'α = 0.05' },
		{ x: 450, y: 260, t: '855 not', cls: 'muted', from: 1, p: '0.95' }
	];
	const lw = 130;
</script>

<Figure
	alt="A tree diagram. 1,000 hypotheses tested split into 100 true (10%) and 900 false (90%). The 100 true split into 80 significant (power 0.8) and 20 missed (0.2). The 900 false split into 45 significant (alpha = 0.05) and 855 not significant (0.95). The 80 and the 45 are bracketed together as 125 significant results."
	caption="Both green and red leaves end up in journals as significant results."
	width={600}
>
	<svg viewBox="0 10 610 285">
		<!-- branches -->
		{#each mid as m, i}
			<line x1={root.x + root.w / 2} y1={root.y} x2={m.x - m.w / 2} y2={m.y} class="muted" stroke-width="1.6" />
			<text x={(root.x + root.w / 2 + m.x - m.w / 2) / 2 - 14} y={(root.y + m.y) / 2 + (i ? 18 : -4)} text-anchor="middle" class="small muted">{i ? '90%' : '10%'}</text>
		{/each}
		{#each leaves as l}
			{@const m = mid[l.from]}
			<line x1={m.x + m.w / 2} y1={m.y} x2={l.x - lw / 2} y2={l.y} class="muted" stroke-width="1.6" />
			<text x={m.x + m.w / 2 + 0.45 * (l.x - lw / 2 - m.x - m.w / 2)} y={m.y + 0.45 * (l.y - m.y) + (l.y < m.y ? -18 : 22)} text-anchor="middle" class="small muted">{l.p}</text>
		{/each}

		<!-- nodes -->
		<rect x={root.x - root.w / 2} y={root.y - bh / 2} width={root.w} height={bh} rx="8" class="fill-purple purple" />
		<text x={root.x} y={root.y + 5} text-anchor="middle">{root.t}</text>
		{#each mid as m}
			<rect x={m.x - m.w / 2} y={m.y - bh / 2} width={m.w} height={bh} rx="8" class={m.cls} />
			<text x={m.x} y={m.y + 5} text-anchor="middle">{m.t}</text>
		{/each}
		{#each leaves as l}
			<rect x={l.x - lw / 2} y={l.y - bh / 2} width={lw} height={bh} rx="8" class={l.cls} fill={l.cls === 'muted' ? 'white' : undefined} />
			<text x={l.x} y={l.y + 5} text-anchor="middle" class={l.cls === 'muted' ? 'muted' : ''}>{l.t}</text>
		{/each}

		<!-- bracket the significant ones -->
		<path d="M522,40 H536 V190 H522" fill="none" class="ink" stroke-width="1.5" />
		<text x={544} y={110} class="small">125</text>
		<text x={544} y={126} class="small">significant</text>
	</svg>
</Figure>
