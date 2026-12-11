<!--
	@component
	Static diagram: one or more intervals drawn on number lines, one row each, with the inequality
	on the left and (optionally) the interval notation on the right. A filled dot is an endpoint
	that is included, an open dot one that is not, and an arrow means the interval runs on forever.

	<IntervalLines min={-5} max={6} rows={[
		{ lo: -Infinity, hi: 3, hiIn: true, label: 'x ≤ 3', interval: '(−∞, 3]' },
		{ lo: -2, hi: 4, loIn: true, label: '−2 ≤ x < 4', interval: '[−2, 4)' }
	]} />

	Row options: lo, hi (±Infinity allowed), loIn, hiIn (endpoint included), label, interval,
	center + radius (draws the two half-widths as dimension arrows, e.g. a tolerance ± 0.05).
	Single letters in labels are set as variables.
-->
<script>
	import { Figure } from '#components';

	let {
		rows,
		min,
		max,
		ticks = undefined,
		tickLabel = (/** @type {number} */ t) => String(t).replace('-', '−'),
		alt,
		caption = undefined,
		width = 560
	} = $props();

	// leave room for the labels on the left and the interval notation on the right (≈ 8.5 px per character)
	const longest = (/** @type {string} */ key) => Math.max(0, ...rows.map((/** @type {any} */ r) => (r[key] ?? '').length));
	const x0 = $derived(longest('label') ? 8 + longest('label') * 8.5 + 30 : 24);
	const x1 = $derived(longest('interval') ? 552 - longest('interval') * 8.5 - 30 : 536);
	const rowH = 62;
	const top = 0;
	const pad = $derived(rows.some((/** @type {any} */ r) => r.radius) ? 48 : 16);
	const H = $derived(pad + (rows.length - 1) * rowH + 32);
	const W = 560;
	const px = (/** @type {number} */ v) => x0 + ((v - min) / (max - min)) * (x1 - x0);
	const clampX = (/** @type {number} */ v) =>
		v === -Infinity ? x0 - 14 : v === Infinity ? x1 + 14 : px(v);
	const tickList = $derived(
		ticks ?? Array.from({ length: Math.floor(max) - Math.ceil(min) + 1 }, (_, i) => Math.ceil(min) + i)
	);
	/** Split a label so that single letters become italic variables. */
	const parts = (/** @type {string} */ s) =>
		s.split(/(\b[a-zA-Z]\b)/).map((p) => ({ p, v: /^[a-zA-Z]$/.test(p) }));
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="0 {-pad} {W} {H}">
		<defs>
			<marker id="interval-lines-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="interval-lines-dim" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>
		{#each rows as r, i}
			{@const y = top + i * rowH}
			<!-- the number line -->
			<line x1={x0 - 14} y1={y} x2={x1 + 14} y2={y} class="muted" stroke-width="1.5" />
			{#each tickList as t}
				<line x1={px(t)} y1={y - 5} x2={px(t)} y2={y + 5} class="muted" stroke-width="1.5" />
				<text x={px(t)} y={y + 22} text-anchor="middle" class="small muted">{tickLabel(t)}</text>
			{/each}
			<!-- the interval -->
			<line
				x1={clampX(r.lo)}
				y1={y}
				x2={clampX(r.hi)}
				y2={y}
				class="blue"
				stroke-width="5"
				stroke-linecap="butt"
				marker-start={r.lo === -Infinity ? 'url(#interval-lines-arrow)' : undefined}
				marker-end={r.hi === Infinity ? 'url(#interval-lines-arrow)' : undefined}
			/>
			{#each [[r.lo, r.loIn], [r.hi, r.hiIn]] as [v, inc]}
				{#if Number.isFinite(v)}
					<circle cx={px(v)} cy={y} r="6" class="blue" fill={inc ? '#3d7dd8' : '#fff'} stroke-width="2.5" />
				{/if}
			{/each}
			{#if r.radius}
				{@const yd = y - 24}
				<line x1={px(r.center)} y1={y - 8} x2={px(r.center)} y2={yd - 6} class="muted dash" />
				<line x1={px(r.center) - 2} y1={yd} x2={px(r.lo) + 2} y2={yd} class="muted" stroke-width="1.2" marker-end="url(#interval-lines-dim)" />
				<line x1={px(r.center) + 2} y1={yd} x2={px(r.hi) - 2} y2={yd} class="muted" stroke-width="1.2" marker-end="url(#interval-lines-dim)" />
				<text x={(px(r.center) + px(r.lo)) / 2} y={yd - 7} text-anchor="middle" class="small muted">{r.radius}</text>
				<text x={(px(r.center) + px(r.hi)) / 2} y={yd - 7} text-anchor="middle" class="small muted">{r.radius}</text>
			{/if}
			<!-- labels -->
			{#if r.label}
				<text x="8" y={y + 5}>{#each parts(r.label) as { p, v }}{#if v}<tspan class="var">{p}</tspan>{:else}{p}{/if}{/each}</text>
			{/if}
			{#if r.interval}
				<text x={W - 8} y={y + 5} text-anchor="end" class="blue">{r.interval}</text>
			{/if}
		{/each}
	</svg>
</Figure>
