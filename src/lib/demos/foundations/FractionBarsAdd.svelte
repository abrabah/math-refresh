<!--
	@component
	Fraction bars: two fractions, the same fractions cut into a common number of
	pieces (the least common denominator), and their sum.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	let n1 = $state(1);
	let d1 = $state(2);
	let n2 = $state(1);
	let d2 = $state(3);

	// keep numerators valid when a denominator shrinks
	$effect(() => {
		if (n1 > d1) n1 = d1;
		if (n2 > d2) n2 = d2;
	});

	const gcd = (/** @type {number} */ x, /** @type {number} */ y) => {
		x = Math.abs(x);
		y = Math.abs(y);
		while (y) [x, y] = [y, x % y];
		return x;
	};
	const lcd = $derived((d1 * d2) / gcd(d1, d2));
	const m1 = $derived(n1 * (lcd / d1));
	const m2 = $derived(n2 * (lcd / d2));
	const total = $derived(m1 + m2);
	const g = $derived(gcd(total, lcd) || 1);
	const order = $derived(m1 < m2 ? '<' : m1 > m2 ? '>' : '=');

	const unit = 270;
	const x0 = 120;
	const rowH = 30;
	const rows = [
		{ y: 10, label: 'first' },
		{ y: 52, label: 'second' },
		{ y: 112, label: 'first, recut' },
		{ y: 154, label: 'second, recut' },
		{ y: 214, label: 'sum' }
	];

	/** cells for a bar of `whole` units, cut into `den` pieces per unit, `shaded` pieces coloured */
	function cells(/** @type {number} */ den, /** @type {number} */ shaded, /** @type {number} */ whole, /** @type {(i:number)=>string} */ color) {
		const w = unit / den;
		return Array.from({ length: den * whole }, (_, i) => ({ x: x0 + i * w, w, fill: i < shaded ? color(i) : '#fff' }));
	}
	const wholes = $derived(total > lcd ? 2 : 1);
</script>

<figure class="plot">
	<svg viewBox="0 0 {x0 + 2 * unit + 20} 256" role="img" aria-label="Fraction bars">
		{#each [
			{ row: rows[0], c: cells(d1, n1, 1, () => colors.blue) },
			{ row: rows[1], c: cells(d2, n2, 1, () => colors.red) },
			{ row: rows[2], c: cells(lcd, m1, 1, () => colors.blue) },
			{ row: rows[3], c: cells(lcd, m2, 1, () => colors.red) },
			{ row: rows[4], c: cells(lcd, total, wholes, (i) => (i < m1 ? colors.blue : colors.red)) }
		] as bar, k (k)}
			<text x={x0 - 10} y={bar.row.y + rowH / 2 + 5} text-anchor="end" class="lbl">{bar.row.label}</text>
			{#each bar.c as cell, i (i)}
				<rect x={cell.x} y={bar.row.y} width={cell.w} height={rowH} fill={cell.fill} fill-opacity="0.75" stroke={colors.ink} stroke-width="0.8" />
			{/each}
		{/each}
		<!-- mark whole units -->
		<line x1={x0 + unit} y1="0" x2={x0 + unit} y2="256" stroke={colors.gray} stroke-dasharray="4 3" />
		<text x={x0 + unit + 4} y="250" class="tick">1</text>
		<text x={x0 + 2 * unit - 4} y="250" text-anchor="end" class="tick">2</text>
	</svg>
	<div class="controls">
		<div class="pair">
			<Slider label="first: top" bind:value={n1} min={0} max={d1} step={1} />
			<Slider label="first: bottom" bind:value={d1} min={1} max={12} step={1} />
		</div>
		<div class="pair">
			<Slider label="second: top" bind:value={n2} min={0} max={d2} step={1} />
			<Slider label="second: bottom" bind:value={d2} min={1} max={12} step={1} />
		</div>
		<div class="readout">
			<Tex math={`\\frac{${n1}}{${d1}} ${order} \\frac{${n2}}{${d2}}`} />
			<Tex math={`\\frac{${n1}}{${d1}} + \\frac{${n2}}{${d2}} = \\frac{${m1}}{${lcd}} + \\frac{${m2}}{${lcd}} = \\frac{${total}}{${lcd}}${g > 1 ? ` = \\frac{${total / g}}{${lcd / g}}` : ''}`} />
		</div>
	</div>
	<figcaption>The top two bars show the fractions. Below, both are recut into {lcd} equal pieces (the least common denominator), so they can be compared and added piece by piece.</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	svg {
		width: 100%;
		height: auto;
		background: #fff;
		border-radius: 8px;
		font-family: var(--font-ui);
	}
	.lbl {
		font-size: 13px;
		fill: #4b5563;
	}
	.tick {
		font-size: 12px;
		fill: #6b7280;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
	}
	.pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0 1.5rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		margin-top: 0.5rem;
		font-size: 1rem;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
