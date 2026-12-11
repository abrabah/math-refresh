<!--
	@component
	Area model for expanding brackets: a rectangle of width (a + b) and height (c + d)
	is cut into four smaller rectangles ac, ad, bc, bd. With "square" ticked,
	c = a and d = b, which shows (a + b)^2 = a^2 + 2ab + b^2.
-->
<script>
	import { Slider, Tex, colors } from '#components';

	let a = $state(3);
	let b = $state(1.5);
	let c = $state(2);
	let d = $state(1);
	let square = $state(true);

	const h1 = $derived(square ? a : c);
	const h2 = $derived(square ? b : d);

	const S = 300 / 9; // pixels per unit (max side 9)
	const ox = 40;
	const oy = 30;
	const f = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();

	const parts = $derived([
		{ x: 0, y: 0, w: a, h: h1, color: colors.blue, name: square ? 'a^2' : 'ac' },
		{ x: a, y: 0, w: b, h: h1, color: colors.green, name: square ? 'ab' : 'bc' },
		{ x: 0, y: h1, w: a, h: h2, color: colors.purple, name: square ? 'ab' : 'ad' },
		{ x: a, y: h1, w: b, h: h2, color: colors.red, name: square ? 'b^2' : 'bd' }
	]);
	const total = $derived((a + b) * (h1 + h2));
</script>

<figure class="plot">
	<div class="wrap">
		<svg viewBox="0 0 360 360" role="img" aria-label="Area model">
			{#each parts as p (p.x + ',' + p.y)}
				<rect x={ox + p.x * S} y={oy + p.y * S} width={p.w * S} height={p.h * S} fill={p.color} fill-opacity="0.25" stroke={p.color} stroke-width="2" />
				{#if p.w * S > 26 && p.h * S > 18}
					<text x={ox + (p.x + p.w / 2) * S} y={oy + (p.y + p.h / 2) * S + 5} text-anchor="middle" class="area" fill={p.color}>{f(p.w * p.h)}</text>
				{/if}
			{/each}
			<!-- side labels -->
			<text x={ox + (a / 2) * S} y={oy - 8} text-anchor="middle" class="side">a = {f(a)}</text>
			<text x={ox + (a + b / 2) * S} y={oy - 8} text-anchor="middle" class="side">b = {f(b)}</text>
			<text x={ox - 6} y={oy + (h1 / 2) * S + 5} text-anchor="end" class="side">{square ? 'a' : 'c'}</text>
			<text x={ox - 6} y={oy + (h1 + h2 / 2) * S + 5} text-anchor="end" class="side">{square ? 'b' : 'd'}</text>
		</svg>
		<div class="side-panel">
			<label class="check"><input type="checkbox" bind:checked={square} /> square: use the same a and b on both sides</label>
			<Slider label="a" tex bind:value={a} min={0.5} max={5} step={0.5} />
			<Slider label="b" tex bind:value={b} min={0.5} max={4} step={0.5} />
			{#if !square}
				<Slider label="c" tex bind:value={c} min={0.5} max={5} step={0.5} />
				<Slider label="d" tex bind:value={d} min={0.5} max={4} step={0.5} />
			{/if}
			<div class="readout">
				{#if square}
					<Tex display math={`(a+b)^2 = a^2 + 2ab + b^2`} />
					<Tex display math={`(${f(a)}+${f(b)})^2 = ${f(a * a)} + 2\\cdot${f(a * b)} + ${f(b * b)} = ${f(total)}`} />
				{:else}
					<Tex display math={`(a+b)(c+d) = ac + ad + bc + bd`} />
					<Tex display math={`(${f(a)}+${f(b)})(${f(c)}+${f(d)}) = ${f(a * c)} + ${f(a * d)} + ${f(b * c)} + ${f(b * d)} = ${f(total)}`} />
				{/if}
			</div>
		</div>
	</div>
	<figcaption>The area of the big rectangle can be computed in one go, (width) × (height), or as the sum of the four pieces. Both give the same number, and that is exactly what expanding brackets says.</figcaption>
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
	.wrap {
		display: grid;
		grid-template-columns: minmax(220px, 1fr) 1.3fr;
		gap: 1rem;
		align-items: start;
	}
	@media (max-width: 640px) {
		.wrap {
			grid-template-columns: 1fr;
		}
	}
	svg {
		width: 100%;
		height: auto;
		background: #fff;
		border-radius: 8px;
		font-family: var(--font-ui);
	}
	.area {
		font-size: 14px;
		font-weight: 700;
	}
	.side {
		font-size: 13px;
		fill: #4b5563;
	}
	.side-panel {
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.check {
		display: block;
		margin-bottom: 0.5rem;
	}
	.readout {
		margin-top: 0.5rem;
		font-size: 0.95rem;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
