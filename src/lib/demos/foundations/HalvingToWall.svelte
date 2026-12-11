<!--
	@component
	Static diagram: walking towards a wall 1 m away by halves. The steps ½, ¼, ⅛, … are laid
	end to end and fill the metre without ever passing it.
-->
<script>
	import { Figure } from '#components';

	const x0 = 30;
	const L = 480; // 1 m
	const y = 70;
	const bh = 30;
	const steps = Array.from({ length: 9 }, (_, i) => i + 1).map((k) => ({
		from: 1 - 2 ** -(k - 1),
		to: 1 - 2 ** -k,
		label: ['½', '¼', '⅛', '1/16'][k - 1]
	}));
	const tones = ['blue', 'green', 'purple', 'orange', 'gold'];
	const X = (/** @type {number} */ v) => x0 + v * L;
</script>

<Figure
	alt="A bar 1 metre long ending at a wall. It is cut into pieces of length ½, ¼, ⅛, 1/16 and so on, each half of the one before. The pieces get ever smaller near the wall and together fill the whole metre."
	caption="Each step covers half of what's left. The pieces never pass the wall, and they fill the whole metre."
	width={560}
>
	<svg viewBox="0 0 560 160">
		<defs>
			<marker id="halving-wall-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>
		{#each steps as s, i}
			<rect x={X(s.from)} y={y} width={X(s.to) - X(s.from)} height={bh} class="fill-{tones[i % 5]} {tones[i % 5]}" stroke-width={i < 5 ? 2 : 1} />
			{#if s.label}
				<text x={(X(s.from) + X(s.to)) / 2} y={y - 12} text-anchor="middle" class={tones[i]} font-size={i < 3 ? 17 : 13}>{s.label}</text>
			{/if}
		{/each}

		<!-- the wall -->
		<rect x={X(1)} y={y - 40} width="14" height={bh + 60} fill="#8a94a6" stroke="none" />
		<text x={X(1) + 7} y={y - 48} text-anchor="middle" class="small muted">wall</text>

		<!-- 1 m -->
		<line x1={X(0)} y1={y + bh + 22} x2={X(1) - 2} y2={y + bh + 22} class="muted" stroke-width="1.3" marker-start="url(#halving-wall-arrow)" marker-end="url(#halving-wall-arrow)" />
		<text x={X(0.5)} y={y + bh + 44} text-anchor="middle" class="muted">1 m</text>
	</svg>
</Figure>
