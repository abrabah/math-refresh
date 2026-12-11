<!--
	@component
	Static diagram: gradient descent on f(x) = (L/2)x² with three learning rates. Each step
	multiplies x by 1 − ηL: creep in (η < 1/L), zig-zag in (1/L < η < 2/L), zig-zag out (η > 2/L).
-->
<script>
	import { Figure } from '#components';

	const panels = [
		{ cx: 105, factor: 0.5, x0: 1.8, title: 'η < 1/L', note: 'creeps in', cls: 'green' },
		{ cx: 315, factor: -0.5, x0: 1.8, title: '1/L < η < 2/L', note: 'zig-zags in', cls: 'blue' },
		{ cx: 525, factor: -1.25, x0: 1.15, title: 'η > 2/L', note: 'zig-zags out', cls: 'red' }
	];
	const sx = 40;
	const base = 200;
	const Y = (/** @type {number} */ x) => base - 27 * x * x;
	const curve = (/** @type {number} */ cx) =>
		Array.from({ length: 61 }, (_, i) => -2.3 + (i / 60) * 4.6)
			.map((x) => `${(cx + x * sx).toFixed(1)},${Y(x).toFixed(1)}`)
			.join(' ');
	const iterates = (/** @type {{ factor: number, x0: number }} */ p) =>
		Array.from({ length: 4 }, (_, k) => p.x0 * p.factor ** k).filter((x) => Math.abs(x) <= 2.3);
</script>

<Figure
	alt="Three copies of the parabola f = L over 2 times x squared, with gradient descent iterates marked on each and joined in order. Left, eta below 1 over L: the points step down one side towards the bottom without crossing it. Middle, eta between 1 over L and 2 over L: the points jump from side to side, getting closer to the bottom. Right, eta above 2 over L: the points jump from side to side and climb higher each time."
	caption="Each step multiplies x by 1 − ηL. Its sign decides whether you zig-zag; its size decides whether you get closer."
	width={640}
>
	<svg viewBox="0 10 630 245">
		<defs>
			{#each panels as p}
				<marker id="ssr-{p.cls}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
					<path d="M0,0 L10,5 L0,10 z" fill={p.cls === 'green' ? '#2a9d8f' : p.cls === 'blue' ? '#3d7dd8' : '#e05d5d'} stroke="none" />
				</marker>
			{/each}
		</defs>
		{#each panels as p}
			{@const xs = iterates(p)}
			<polyline points={curve(p.cx)} fill="none" class="muted" stroke-width="1.8" />
			<line x1={p.cx - 2.4 * sx} y1={base} x2={p.cx + 2.4 * sx} y2={base} class="muted" stroke-width="0.8" />
			{#each xs.slice(1) as x, k}
				{@const a = xs[k]}
				{@const dx = (x - a) * sx}
				{@const dy = Y(x) - Y(a)}
				{@const len = Math.hypot(dx, dy)}
				<line x1={p.cx + a * sx} y1={Y(a)} x2={p.cx + x * sx - (dx / len) * 6} y2={Y(x) - (dy / len) * 6} class={p.cls} stroke-width="1.6" marker-end="url(#ssr-{p.cls})" />
			{/each}
			{#each xs as x, k}
				<circle cx={p.cx + x * sx} cy={Y(x)} r={k === 0 ? 4.5 : 3.5} fill={k === 0 ? '#2b3445' : p.cls === 'green' ? '#2a9d8f' : p.cls === 'blue' ? '#3d7dd8' : '#e05d5d'} stroke="none" />
			{/each}
			<text x={p.cx + p.x0 * sx + 8} y={Y(p.x0) + 4} class="var">x<tspan font-size="11" font-style="normal" dy="4">0</tspan></text>
			<text x={p.cx} y="34" text-anchor="middle" class={p.cls}>{p.title}</text>
			<text x={p.cx} y={base + 26} text-anchor="middle" class="small muted">{p.note}</text>
		{/each}
	</svg>
</Figure>
