<!--
	@component
	Static diagram: the composite trapezoid rule (top) and Simpson's rule (bottom) on the same
	4 panels, with the weight each node gets. Shared nodes collect weight from both sides.
-->
<script>
	import { Figure } from '#components';

	const f = (/** @type {number} */ x) => 1.1 + 0.55 * Math.sin(1.6 * x - 0.4) + 0.12 * x;
	const X = (/** @type {number} */ x) => 120 + x * 95; // x in [0, 4]
	const H = 42; // pixels per unit of f
	const rows = [
		{ base: 150, title: 'trapezoid', w: ['½', '1', '1', '1', '½'], factor: 'h', cls: 'blue' },
		{ base: 305, title: 'Simpson', w: ['1', '4', '2', '4', '1'], factor: 'h/3', cls: 'green' }
	];
	const curve = (/** @type {number} */ base) =>
		Array.from({ length: 81 }, (_, i) => i / 20)
			.map((x) => `${X(x).toFixed(1)},${(base - H * f(x)).toFixed(1)}`)
			.join(' ');
	// area under the curve between p and q (for Simpson's shaded double panels)
	const under = (/** @type {number} */ base, /** @type {number} */ p, /** @type {number} */ q) =>
		`${X(p)},${base} ` +
		Array.from({ length: 21 }, (_, i) => p + ((q - p) * i) / 20)
			.map((x) => `${X(x).toFixed(1)},${(base - H * f(x)).toFixed(1)}`)
			.join(' ') +
		` ${X(q)},${base}`;
	const nodes = [0, 1, 2, 3, 4];
</script>

<Figure
	alt="The same curve drawn twice over four panels of width h. Top: the composite trapezoid rule, with a straight chord over each panel; the node weights are one half, 1, 1, 1, one half, times h. Bottom: Simpson's rule, with a parabola over each pair of panels; the node weights are 1, 4, 2, 4, 1, times h over 3."
	caption="Interior nodes are shared by two pieces, so their weights add: ½ + ½ = 1 for trapezoids, 1 + 1 = 2 where Simpson's parabolas meet."
	width={560}
>
	<svg viewBox="0 40 580 300">
		{#each rows as row, r}
			{@const b = row.base}
			{#if r === 0}
				{#each [0, 1, 2, 3] as i}
					<polygon points="{X(i)},{b} {X(i)},{b - H * f(i)} {X(i + 1)},{b - H * f(i + 1)} {X(i + 1)},{b}" class={i % 2 ? 'fill-blue' : 'fill-purple'} stroke="#3d7dd8" stroke-width="1.5" />
				{/each}
			{:else}
				{#each [0, 2] as i}
					<polygon points={under(b, i, i + 2)} class={i ? 'fill-green' : 'fill-gold'} stroke="#2a9d8f" stroke-width="1.5" />
				{/each}
				<line x1={X(1)} y1={b} x2={X(1)} y2={b - H * f(1)} class="green dash" stroke-width="1" />
				<line x1={X(3)} y1={b} x2={X(3)} y2={b - H * f(3)} class="green dash" stroke-width="1" />
			{/if}
			<polyline points={curve(b)} fill="none" class="ink" stroke-width="1.5" />
			<line x1={X(-0.15)} y1={b} x2={X(4.15)} y2={b} class="muted" stroke-width="1.2" />
			<text x="10" y={b - 40} class={row.cls}>{row.title}</text>
			{#each nodes as k}
				<circle cx={X(k)} cy={b - H * f(k)} r="4" fill="#2b3445" stroke="none" />
				<text x={X(k)} y={b + 24} text-anchor="middle" class={row.cls}>{row.w[k]}</text>
			{/each}
			<text x={X(4) + 36} y={b + 24} class="muted">× <tspan class="var">{row.factor.replace('/3', '')}</tspan>{row.factor.includes('/3') ? '/3' : ''}</text>
		{/each}
		<!-- one panel width -->
		<text x={(X(0) + X(1)) / 2} y={rows[0].base + 48} text-anchor="middle" class="small muted">← <tspan class="var" font-size="15">h</tspan> →</text>
	</svg>
</Figure>
