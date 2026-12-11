<!--
	@component
	Terms of an arithmetic or geometric sequence (bars) and their running totals,
	the partial sums S_n (dots). For a geometric sequence with |r| < 1 the dashed
	line shows the limit a / (1 - r) that the partial sums approach.
-->
<script>
	import { untrack } from 'svelte';
	import { Slider, Tex, colors } from '#components';

	let { kind: kind0 = 'geometric' } = $props();

	let kind = $state(untrack(() => kind0));
	let a = $state(1);
	let d = $state(0.5);
	let r = $state(0.5);
	let n = $state(10);

	const terms = $derived(Array.from({ length: n }, (_, i) => (kind === 'arithmetic' ? a + i * d : a * r ** i)));
	const sums = $derived(terms.reduce((/** @type {number[]} */ acc, t) => [...acc, (acc.at(-1) ?? 0) + t], []));
	const limit = $derived(kind === 'geometric' && Math.abs(r) < 1 ? a / (1 - r) : null);

	const W = 640;
	const H = 280;
	const pad = { l: 46, r: 14, t: 14, b: 28 };
	const range = $derived.by(() => {
		const all = [0, ...terms, ...sums, ...(limit !== null ? [limit] : [])];
		let lo = Math.min(...all);
		let hi = Math.max(...all);
		if (hi - lo < 1e-9) hi = lo + 1;
		const m = (hi - lo) * 0.08;
		return [lo - m, hi + m];
	});
	const sx = $derived((/** @type {number} */ i) => pad.l + ((i + 0.5) / n) * (W - pad.l - pad.r));
	const sy = $derived((/** @type {number} */ v) => pad.t + ((range[1] - v) / (range[1] - range[0])) * (H - pad.t - pad.b));
	const barW = $derived(((W - pad.l - pad.r) / n) * 0.55);
	const yTicks = $derived.by(() => {
		const span = range[1] - range[0];
		const raw = span / 5;
		const p = 10 ** Math.floor(Math.log10(raw));
		const step = [1, 2, 5, 10].map((s) => s * p).find((s) => s >= raw) ?? raw;
		const out = [];
		for (let v = Math.ceil(range[0] / step) * step; v <= range[1]; v += step) out.push(Math.round(v / step) * step);
		return out;
	});
	const fmt = (/** @type {number} */ v) => (Math.abs(v) >= 1000 ? v.toExponential(2) : (Math.round(v * 1000) / 1000).toString());
	const formula = $derived(
		kind === 'arithmetic'
			? `S_{${n}} = \\frac{${n}}{2}\\big(2\\cdot ${fmt(a)} + ${n - 1}\\cdot ${fmt(d)}\\big) = ${fmt(sums.at(-1) ?? 0)}`
			: Math.abs(r - 1) < 1e-9
				? `S_{${n}} = ${n}\\cdot ${fmt(a)} = ${fmt(sums.at(-1) ?? 0)}`
				: `S_{${n}} = ${fmt(a)}\\cdot\\frac{1 - (${fmt(r)})^{${n}}}{1 - (${fmt(r)})} = ${fmt(sums.at(-1) ?? 0)}`
	);
</script>

<figure class="plot">
	<svg viewBox="0 0 {W} {H}" role="img" aria-label="Terms and partial sums">
		{#each yTicks as t (t)}
			<line x1={pad.l} x2={W - pad.r} y1={sy(t)} y2={sy(t)} stroke="#e3e7ee" />
			<text x={pad.l - 6} y={sy(t) + 4} text-anchor="end" class="tick">{fmt(t)}</text>
		{/each}
		<line x1={pad.l} x2={W - pad.r} y1={sy(0)} y2={sy(0)} stroke="#9aa3b2" />
		{#if limit !== null}
			<line x1={pad.l} x2={W - pad.r} y1={sy(limit)} y2={sy(limit)} stroke={colors.green} stroke-dasharray="6 4" stroke-width="1.5" />
			<text x={W - pad.r - 4} y={sy(limit) - 6} text-anchor="end" class="lbl" fill={colors.green}>limit a/(1 − r) = {fmt(limit)}</text>
		{/if}
		{#each terms as t, i (i)}
			<rect x={sx(i) - barW / 2} y={Math.min(sy(t), sy(0))} width={barW} height={Math.abs(sy(t) - sy(0))} fill={colors.blue} fill-opacity="0.7" />
			{#if n <= 20 && i % (n > 12 ? 2 : 1) === 0}
				<text x={sx(i)} y={H - 8} text-anchor="middle" class="tick">{i + 1}</text>
			{/if}
		{/each}
		<polyline points={sums.map((s, i) => `${sx(i)},${sy(s)}`).join(' ')} fill="none" stroke={colors.orange} stroke-width="2" />
		{#each sums as s, i (i)}
			<circle cx={sx(i)} cy={sy(s)} r="4" fill={colors.orange} />
		{/each}
	</svg>
	<div class="controls">
		<div class="row">
			<label><input type="radio" bind:group={kind} value="arithmetic" /> arithmetic</label>
			<label><input type="radio" bind:group={kind} value="geometric" /> geometric</label>
			<span class="legend"><i style:background={colors.blue}></i>terms <i style:background={colors.orange}></i>partial sums</span>
		</div>
		<Slider label="a" tex bind:value={a} min={-3} max={5} step={0.5} />
		{#if kind === 'arithmetic'}
			<Slider label="d" tex bind:value={d} min={-2} max={2} step={0.25} />
		{:else}
			<Slider label="r" tex bind:value={r} min={-1.5} max={1.5} step={0.05} />
		{/if}
		<Slider label="n" tex bind:value={n} min={1} max={20} step={1} />
		<div class="readout"><Tex math={formula} /></div>
	</div>
	<figcaption>Bars: the terms. Dots: the partial sums, the running total after each term.</figcaption>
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
	.tick {
		font-size: 11px;
		fill: #6b7280;
	}
	.lbl {
		font-size: 12px;
		font-weight: 600;
	}
	.controls {
		padding: 0.5rem 0.4rem 0.2rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: center;
		margin-bottom: 0.3rem;
	}
	.legend i {
		display: inline-block;
		width: 0.9rem;
		height: 0.6rem;
		margin: 0 0.3rem 0 0.6rem;
		border-radius: 2px;
	}
	.readout {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
