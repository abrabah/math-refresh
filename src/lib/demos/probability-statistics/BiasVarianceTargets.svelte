<!--
	@component
	Static diagram: three dartboards whose bullseye is the true parameter θ. Darts are estimates
	from different samples: biased but tight, unbiased but scattered, unbiased and tight.
	Used by the sampling and estimation lesson.
-->
<script>
	import { Figure } from '#components';

	const cy = 95;
	const boards = [
		{ cx: 90, dx: 30, dy: -26, spread: 0.35, top: 'tight, off-centre', bottom: 'biased, low variance' },
		{ cx: 270, dx: 0, dy: 0, spread: 1.6, top: 'centred, scattered', bottom: 'unbiased, high variance' },
		{ cx: 450, dx: 0, dy: 0, spread: 0.35, top: 'tight and centred', bottom: 'what you want' }
	];
	// fixed "random" offsets, roughly balanced around 0
	const darts = [
		[6, 4], [-9, 7], [11, -6], [-4, -12], [0, 10], [-12, -2], [9, 12], [3, -8], [-6, 13], [13, 3]
	];
</script>

<Figure
	alt="Three dartboards whose bullseye is the true value theta. Left: the darts form a tight cluster up and to the right of the bullseye, labelled biased, low variance. Middle: the darts are spread widely around the bullseye, labelled unbiased, high variance. Right: the darts form a tight cluster on the bullseye, labelled unbiased, low variance, what you want."
	caption="Each dart is the estimate from one sample. The bullseye is the true value θ."
>
	<svg viewBox="0 10 540 210">
		{#each boards as b}
			{#each [62, 42, 22] as r, i}
				<circle cx={b.cx} cy={cy} {r} fill={i === 2 ? 'rgba(212,160,23,0.18)' : 'white'} class="muted" stroke-width="1.5" />
			{/each}
			<circle cx={b.cx} cy={cy} r="3" fill="#2b3445" stroke="none" />
			{#each darts as [x, y]}
				<circle cx={b.cx + b.dx + x * b.spread * 2.2} cy={cy + b.dy + y * b.spread * 2.2} r="4.5" fill="#e05d5d" stroke="white" stroke-width="1" />
			{/each}
			<text x={b.cx} y={cy + 92} text-anchor="middle">{b.top}</text>
			<text x={b.cx} y={cy + 112} text-anchor="middle" class="small muted">{b.bottom}</text>
		{/each}
		<text x={boards[0].cx - 8} y={cy + 20} text-anchor="end" class="var">θ</text>
	</svg>
</Figure>
