<!--
	@component
	Static diagram: two arrow diagrams from inputs to outputs. Left, "square it": two inputs
	share an output, which is fine. Right, "a number whose square is": one input has two
	outputs, so it is not a function.
-->
<script>
	import { Figure } from '#components';

	const ry = 62;
	const cy = 130;
	const panels = [
		{
			title: 'square it',
			verdict: 'a function',
			tone: 'green',
			ins: [['3', 104], ['−3', 136], ['2', 168]],
			outs: [['9', 112], ['4', 160]],
			arrows: [[0, 0], [1, 0], [2, 1]],
			x: 40
		},
		{
			title: 'a number whose square is',
			verdict: 'not a function',
			tone: 'red',
			ins: [['9', 130]],
			outs: [['3', 112], ['−3', 152]],
			arrows: [[0, 0], [0, 1]],
			x: 310
		}
	];
</script>

<Figure
	alt="Two arrow diagrams. Left, labelled 'square it, a function': inputs 3 and −3 both have arrows to 9, and 2 has an arrow to 4. Right, labelled 'a number whose square is, not a function': the input 9 has two arrows, to 3 and to −3."
	caption="Two inputs may share an output. One input with two outputs breaks the rule."
	width={560}
>
	<svg viewBox="0 0 560 220">
		<defs>
			{#each ['green', 'red'] as t}
				<marker id="fn-map-arrow-{t}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
					<path d="M0,0 L10,5 L0,10 z" fill={t === 'green' ? '#2a9d8f' : '#e05d5d'} stroke="none" />
				</marker>
			{/each}
		</defs>
		{#each panels as p}
			{@const xi = p.x + 40}
			{@const xo = p.x + 170}
			<text x={(xi + xo) / 2} y="22" text-anchor="middle">{p.title}</text>
			<text x={(xi + xo) / 2} y="42" text-anchor="middle" class={p.tone} font-weight="600">{p.verdict}</text>
			<ellipse cx={xi} cy={cy} rx="30" {ry} fill="none" class="muted" />
			<ellipse cx={xo} cy={cy} rx="30" {ry} fill="none" class="muted" />
			<text x={xi} y={cy + ry + 20} text-anchor="middle" class="small muted">input</text>
			<text x={xo} y={cy + ry + 20} text-anchor="middle" class="small muted">output</text>
			{#each p.ins as [t, y]}
				<text x={xi} y={+y + 6} text-anchor="middle">{t}</text>
			{/each}
			{#each p.outs as [t, y]}
				<text x={xo} y={+y + 6} text-anchor="middle">{t}</text>
			{/each}
			{#each p.arrows as [i, o]}
				<line x1={xi + 18} y1={p.ins[i][1]} x2={xo - 26} y2={p.outs[o][1]} class={p.tone} stroke-width="1.6" marker-end="url(#fn-map-arrow-{p.tone})" />
			{/each}
		{/each}
	</svg>
</Figure>
