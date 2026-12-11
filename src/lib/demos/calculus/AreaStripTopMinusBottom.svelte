<!--
	@component
	Static diagram: the region between a top curve y = f(x) and a bottom curve y = g(x) on [a, b],
	which dips below the x-axis, with one thin vertical strip (red) of width Δx and height
	f(x) − g(x). Used by the area between curves lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph, between } from './figurePlot.js';

	const top = (/** @type {number} */ x) => 2.5 + 0.5 * Math.sin(1.2 * x);
	const bot = (/** @type {number} */ x) => -0.7 + 0.32 * (x - 2.6) ** 2;
	const f = frame(-0.3, 3.4, 62, 20, 15);
	const a = 0.6;
	const b = 4.6;
	const x0 = 3.0;
	const dx = 0.22;
</script>

<Figure
	alt="Two curves: y = f(x) on top and y = g(x) below it, which dips under the x-axis in the middle. The region between them from x = a to x = b is shaded. One thin red vertical strip at x has width Δx and runs from the bottom curve up to the top curve: its height is f(x) − g(x)."
	caption="One strip: height f(x) − g(x), width Δx. Below the axis or not, only the gap counts."
	width={460}
>
	<svg viewBox="0 0 380 300">
		<defs>
			<marker id="strip-tb-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<path d={between(top, bot, a, b, f)} class="fill-blue" stroke="none" />
		<line x1={f.X(-0.2)} y1={f.Y(0)} x2={f.X(5.5)} y2={f.Y(0)} class="muted" stroke-width="1.2" marker-end="url(#strip-tb-arr)" />
		<text x={f.X(5.5) - 4} y={f.Y(0) + 20} class="var muted">x</text>
		<path d={graph(top, 0.2, 5.1, f)} fill="none" class="blue" stroke-width="2.5" />
		<path d={graph(bot, 0.2, 5.1, f)} fill="none" class="green" stroke-width="2.5" />
		<text x={f.X(5.1) + 4} y={f.Y(top(5.1)) + 5} class="blue"><tspan class="var">f</tspan></text>
		<text x={f.X(5.1) + 4} y={f.Y(bot(5.1)) + 5} class="green"><tspan class="var">g</tspan></text>

		<!-- a and b -->
		{#each [[a, 'a'], [b, 'b']] as [x, name]}
			<line x1={f.X(+x)} y1={f.Y(top(+x))} x2={f.X(+x)} y2={f.Y(Math.min(0, bot(+x))) + 4} class="muted" stroke-width="1" stroke-dasharray="3 4" />
			<text x={f.X(+x) + (name === 'a' ? -10 : 10)} y={f.Y(0) + 20} text-anchor="middle" class="var muted">{name}</text>
		{/each}

		<!-- the strip -->
		<rect x={f.X(x0)} y={f.Y(top(x0))} width={dx * f.s} height={(top(x0) - bot(x0)) * f.s} class="fill-red red" stroke-width="1.6" />
		<text x={f.X(x0) - 6} y={f.Y((top(x0) + bot(x0)) / 2) + 16} text-anchor="end" class="red"><tspan class="var">f</tspan>(<tspan class="var">x</tspan>) − <tspan class="var">g</tspan>(<tspan class="var">x</tspan>)</text>
		<text x={f.X(x0 + dx / 2)} y={f.Y(bot(x0)) + 22} text-anchor="middle" class="small red">Δ<tspan class="var">x</tspan></text>
	</svg>
</Figure>
