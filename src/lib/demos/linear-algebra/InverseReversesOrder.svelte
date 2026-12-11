<!--
	@component
	Static diagram: x goes through B then A to ABx; the way back undoes A first, then B, so
	(AB)⁻¹ = B⁻¹A⁻¹. Used by the matrix inverse lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const xs = [70, 245, 420];
	const y = 105;
	const w = 76;
	const h = 40;
	const bold = 'font-weight:700';
</script>

<Figure
	alt="Three boxes in a row: x, then B x, then A B x. Blue arrows go forward along the top: B (socks) takes x to B x, then A (shoes) takes B x to A B x. Red arrows come back along the bottom: A inverse takes A B x back to B x, then B inverse takes B x back to x."
	caption="Going there: B, then A. Coming back: undo A first, then B. So (AB)⁻¹ = B⁻¹A⁻¹."
	width={500}
>
	<svg viewBox="20 40 450 122">
		{#each xs as x, i (i)}
			<rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="8" class="fill-gold gold" stroke-width="1.5" />
		{/each}
		<text x={xs[0]} y={y + 6} text-anchor="middle" class="var" style={bold}>x</text>
		<text x={xs[1]} y={y + 6} text-anchor="middle"><tspan class="var">B</tspan><tspan class="var" style={bold}>x</tspan></text>
		<text x={xs[2]} y={y + 6} text-anchor="middle"><tspan class="var">A</tspan><tspan class="var">B</tspan><tspan class="var" style={bold}>x</tspan></text>

		{#each [0, 1] as i (i)}
			<SvgArrow from={[xs[i] + w / 2 + 6, y - 10]} to={[xs[i + 1] - w / 2 - 6, y - 10]} colour="blue" width={2} head={10} />
			<SvgArrow from={[xs[i + 1] - w / 2 - 6, y + 10]} to={[xs[i] + w / 2 + 6, y + 10]} colour="red" width={2} head={10} />
		{/each}
		{#each [['B', 'socks'], ['A', 'shoes']] as [m, word], i (m)}
			{@const mx = (xs[i] + xs[i + 1]) / 2}
			<text x={mx} y={y - 20} text-anchor="middle" class="var blue">{m}</text>
			<text x={mx} y={y - 42} text-anchor="middle" class="small muted">{word}</text>
			<text x={mx} y={y + 36} text-anchor="middle" class="red"><tspan class="var">{m}</tspan><tspan dy="-7" font-size="12">−1</tspan></text>
		{/each}
	</svg>
</Figure>
