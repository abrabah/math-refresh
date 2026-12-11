<!--
	@component
	An editable dot plot. Drag the dots left and right; the mean, median and mode
	(and, with `spread`, the standard deviation and a box plot) update live.

	<DraggableDataPlot values={[3, 5, 5, 6, 8]} min={0} max={20} />
	<DraggableDataPlot spread values={[...]} />
-->
<script>
	import { untrack } from 'svelte';
	import { Tex, colors } from '#components';
	import { mean, median, modes, quartiles, variance, sorted, fmt } from './describe-prob-math.js';

	let {
		values = [4, 6, 7, 7, 8, 9, 10, 12, 13],
		min = 0,
		max = 20,
		step = 1,
		spread = false,
		unit = '',
		caption = undefined
	} = $props();

	const initial = untrack(() => [...values]);
	let data = $state([...initial]);

	const W = 640;
	const PAD = 30;
	const R = 7;
	const axisY = 170;
	const H = $derived(spread ? 290 : 235);
	const sx = (/** @type {number} */ v) => PAD + ((v - min) / (max - min)) * (W - 2 * PAD);

	const ticks = $derived.by(() => {
		const span = max - min;
		const raw = span / 10;
		const mag = 10 ** Math.floor(Math.log10(raw));
		const nice = [1, 2, 5, 10].map((m) => m * mag).find((t) => t >= raw) ?? raw;
		const out = [];
		for (let t = Math.ceil(min / nice) * nice; t <= max + 1e-9; t += nice) out.push(Number(t.toFixed(6)));
		return out;
	});

	// stack equal values on top of each other
	const dots = $derived.by(() => {
		/** @type {Map<number, number>} */
		const seen = new Map();
		return data.map((v, i) => {
			const level = seen.get(v) ?? 0;
			seen.set(v, level + 1);
			return { v, i, level };
		});
	});

	const m = $derived(mean(data));
	const med = $derived(median(data));
	const mo = $derived(modes(data));
	const q = $derived(quartiles(data));
	const sdPop = $derived(Math.sqrt(variance(data)));
	const sdSample = $derived(data.length > 1 ? Math.sqrt(variance(data, true)) : NaN);
	const iqr = $derived(q.q3 - q.q1);
	const fences = $derived({ lo: q.q1 - 1.5 * iqr, hi: q.q3 + 1.5 * iqr });
	const inside = $derived(sorted(data).filter((x) => x >= fences.lo && x <= fences.hi));
	const outliers = $derived(data.filter((x) => x < fences.lo || x > fences.hi));

	/** @type {SVGSVGElement} */
	let svg;
	let dragging = $state(-1);

	/** @param {PointerEvent} e */
	function toValue(e) {
		const r = svg.getBoundingClientRect();
		const x = ((e.clientX - r.left) / r.width) * W;
		let v = min + ((x - PAD) / (W - 2 * PAD)) * (max - min);
		v = Math.round(v / step) * step;
		return Math.min(max, Math.max(min, Number(v.toFixed(6))));
	}
	/** @param {PointerEvent} e @param {number} i */
	function down(e, i) {
		dragging = i;
		svg.setPointerCapture(e.pointerId);
	}
	/** @param {PointerEvent} e */
	function move(e) {
		if (dragging >= 0) data[dragging] = toValue(e);
	}
	function up() {
		dragging = -1;
	}
	/** @param {KeyboardEvent} e @param {number} i */
	function key(e, i) {
		if (e.key === 'ArrowLeft') data[i] = Math.max(min, Number((data[i] - step).toFixed(6)));
		else if (e.key === 'ArrowRight') data[i] = Math.min(max, Number((data[i] + step).toFixed(6)));
		else return;
		e.preventDefault();
	}

	const addPoint = () => (data = [...data, Number((Math.round(med / step) * step).toFixed(6))]);
	const removePoint = () => data.length > 2 && (data = data.slice(0, -1));
	const addOutlier = () => (data = [...data, max]);
	const reset = () => (data = [...initial]);

	const isMode = (/** @type {number} */ v) => mo.includes(v);
	const boxY = axisY + 62;
</script>

<figure class="demo">
	<svg
		bind:this={svg}
		viewBox="0 0 {W} {H}"
		role="application"
		aria-label="Editable dot plot"
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
	>
		<!-- axis -->
		<line x1={PAD} x2={W - PAD} y1={axisY} y2={axisY} stroke={colors.ink} stroke-width="1.2" />
		{#each ticks as t (t)}
			<line x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 5} stroke={colors.ink} />
			<text x={sx(t)} y={axisY + 18} text-anchor="middle" class="tick">{t}</text>
		{/each}

		{#if spread}
			<!-- mean ± 1 SD band -->
			<rect x={sx(m - sdPop)} y={PAD - 12} width={Math.max(0, sx(m + sdPop) - sx(m - sdPop))} height={axisY - PAD + 12} fill={colors.red} opacity="0.08" />
			<!-- deviations from the mean -->
			{#each dots as d (d.i)}
				<line x1={sx(m)} x2={sx(d.v)} y1={axisY - R - d.level * 15} y2={axisY - R - d.level * 15} stroke={d.v >= m ? colors.purple : colors.orange} stroke-width="1.5" opacity="0.55" />
			{/each}
		{/if}

		<!-- mean and median markers -->
		<line x1={sx(m)} x2={sx(m)} y1={PAD - 12} y2={axisY} stroke={colors.red} stroke-width="2" stroke-dasharray="5 4" />
		<polygon points="{sx(m)},{axisY + 24} {sx(m) - 7},{axisY + 36} {sx(m) + 7},{axisY + 36}" fill={colors.red} />
		<line x1={sx(med)} x2={sx(med)} y1={PAD - 12} y2={axisY} stroke={colors.green} stroke-width="2" />
		<polygon points="{sx(med)},{axisY + 24} {sx(med) - 7},{axisY + 36} {sx(med) + 7},{axisY + 36}" fill={colors.green} opacity="0.85" />

		<!-- dots -->
		{#each dots as d (d.i)}
			<circle
				cx={sx(d.v)}
				cy={axisY - R - 1 - d.level * 15}
				r={R}
				fill={isMode(d.v) ? colors.gold : colors.blue}
				stroke="white"
				stroke-width="1.5"
				class:dragging={dragging === d.i}
				role="slider"
				tabindex="0"
				aria-valuenow={d.v}
				aria-valuemin={min}
				aria-valuemax={max}
				aria-label="data value"
				onpointerdown={(e) => down(e, d.i)}
				onkeydown={(e) => key(e, d.i)}
			/>
		{/each}

		{#if spread}
			<!-- box plot -->
			<g>
				<line x1={sx(inside[0] ?? q.q1)} x2={sx(q.q1)} y1={boxY} y2={boxY} stroke={colors.ink} stroke-width="1.5" />
				<line x1={sx(q.q3)} x2={sx(inside[inside.length - 1] ?? q.q3)} y1={boxY} y2={boxY} stroke={colors.ink} stroke-width="1.5" />
				<line x1={sx(inside[0] ?? q.q1)} x2={sx(inside[0] ?? q.q1)} y1={boxY - 8} y2={boxY + 8} stroke={colors.ink} stroke-width="1.5" />
				<line x1={sx(inside[inside.length - 1] ?? q.q3)} x2={sx(inside[inside.length - 1] ?? q.q3)} y1={boxY - 8} y2={boxY + 8} stroke={colors.ink} stroke-width="1.5" />
				<rect x={sx(q.q1)} y={boxY - 16} width={Math.max(0, sx(q.q3) - sx(q.q1))} height="32" fill={colors.blue} fill-opacity="0.15" stroke={colors.blue} stroke-width="1.5" />
				<line x1={sx(q.q2)} x2={sx(q.q2)} y1={boxY - 16} y2={boxY + 16} stroke={colors.green} stroke-width="2.5" />
				{#each outliers as o, i (i)}
					<circle cx={sx(o)} cy={boxY} r="5" fill="white" stroke={colors.red} stroke-width="2" />
				{/each}
			</g>
		{/if}

		<!-- legend -->
		<g class="legend" transform="translate({PAD}, {H - 8})">
			<rect x="0" y="-9" width="10" height="3" fill={colors.red} /><text x="14" y="-4">mean</text>
			<rect x="64" y="-9" width="10" height="3" fill={colors.green} /><text x="78" y="-4">median</text>
			<circle cx="140" cy="-8" r="5" fill={colors.gold} /><text x="149" y="-4">mode</text>
			{#if spread}
				<rect x="196" y="-13" width="14" height="10" fill={colors.red} opacity="0.15" /><text x="214" y="-4">mean ± 1 SD</text>
				<circle cx="310" cy="-8" r="4" fill="white" stroke={colors.red} stroke-width="2" /><text x="318" y="-4">outlier (1.5 × IQR rule)</text>
			{/if}
		</g>
	</svg>

	<div class="controls">
		<button onclick={addPoint}>Add a point</button>
		<button onclick={removePoint} disabled={data.length <= 2}>Remove last point</button>
		<button onclick={addOutlier}>Add an extreme value</button>
		<button onclick={reset}>Reset</button>
	</div>

	<div class="readout">
		<span><Tex math={`n = ${data.length}`} /></span>
		<span class="mean"><Tex math={`\\bar{x} = ${fmt(m, 2)}`} /></span>
		<span class="median"><Tex math={`\\text{median} = ${fmt(med, 2)}`} /></span>
		<span class="mode"><Tex math={`\\text{mode} = ${mo.length ? mo.join(',\\ ') : '\\text{none}'}`} /></span>
		{#if spread}
			<span><Tex math={`\\text{range} = ${fmt(Math.max(...data) - Math.min(...data), 2)}`} /></span>
			<span><Tex math={`\\sigma = ${fmt(sdPop, 2)}`} /></span>
			<span><Tex math={`s = ${fmt(sdSample, 2)}`} /></span>
			<span><Tex math={`Q_1 = ${fmt(q.q1, 2)},\\ Q_3 = ${fmt(q.q3, 2)}`} /></span>
			<span><Tex math={`\\text{IQR} = ${fmt(iqr, 2)}`} /></span>
		{/if}
	</div>
	<figcaption>{caption ?? `Drag the dots (or focus one and use the arrow keys).${unit ? ` Values in ${unit}.` : ''}`}</figcaption>
</figure>

<style>
	.demo {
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
		display: block;
		touch-action: none;
		user-select: none;
	}
	circle[role='slider'] {
		cursor: grab;
	}
	circle.dragging {
		cursor: grabbing;
		stroke: #2b3445;
	}
	circle[role='slider']:focus-visible {
		outline: none;
		stroke: #2b3445;
		stroke-width: 3;
	}
	.tick,
	.legend text {
		font: 12px var(--font-ui);
		fill: #2b3445;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0.4rem 0;
		font-family: var(--font-ui);
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover:not(:disabled) {
		border-color: var(--accent);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.2rem;
		font-size: 0.95rem;
	}
	.mean {
		color: #e05d5d;
	}
	.median {
		color: #2a9d8f;
	}
	.mode {
		color: #b38600;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
