<!--
	@component
	Static diagram: a density curve y = f(x) with shaded areas, tick labels and markers.
	Used by the continuous-distributions and normal-distribution lessons.

	<ShadedDensity
		f={(x) => 0.375 * x * x} support={[0, 2]} x={[-0.3, 2.4]}
		shade={[{ from: 1, to: 2, class: 'fill-blue', label: '7/8', at: [1.55, 0.3] }]}
		ticks={[{ x: 0, label: '0' }, { x: 1, label: '1' }]}
		alt="…" caption="…" />

	Labels are plain strings; wrap a variable in asterisks to set it in italics: "−*z*", "4*c*".
	Props:
	- f          the density (a JS function)
	- x          [xmin, xmax] drawn range
	- support    [a, b] where f is drawn (default: all of x); a dashed drop marks a jump at either end
	- yMax       top of the plot in y units (default: 1.12 × max of f)
	- shade      [{ from, to, class, label, at: [x, y], labelClass, pointer: [x, y] }]   in data units;
	             pointer draws a thin leader from the label to a point in a thin sliver
	- ticks      [{ x, label }] under the axis;  zTicks: a second, muted row (e.g. z-scores)
	- yTicks     [{ y, label }] on a y-axis (drawn only if given)
	- markers    [{ x, class }] vertical lines from the axis up to the curve
	- labels     [{ x, y, text, class, anchor }] free labels, in data units
	- xLabel     axis name at the right end; zLabel: name for the second row
-->
<script>
	import { Figure } from '#components';

	let {
		f,
		x = [0, 1],
		support = undefined,
		yMax = undefined,
		shade = [],
		ticks = [],
		zTicks = [],
		yTicks = [],
		markers = [],
		labels = [],
		xLabel = undefined,
		zLabel = undefined,
		alt,
		caption = undefined,
		width = 520,
		height = 210
	} = $props();

	const L = $derived(yTicks.length ? 52 : 20);
	const R = $derived(width - (xLabel ? 34 : 20));
	const T = 14;
	const B = $derived(height - (zTicks.length ? 58 : 38));
	const sup = $derived(support ?? x);
	const N = 240;
	const top = $derived(
		yMax ?? 1.12 * Math.max(...Array.from({ length: N + 1 }, (_, i) => f(sup[0] + ((sup[1] - sup[0]) * i) / N)))
	);
	const sx = (/** @type {number} */ v) => L + ((v - x[0]) / (x[1] - x[0])) * (R - L);
	const sy = (/** @type {number} */ v) => B - (v / top) * (B - T);
	/** points along the curve from a to b */
	const along = (/** @type {number} */ a, /** @type {number} */ b) =>
		Array.from({ length: N + 1 }, (_, i) => a + ((b - a) * i) / N).map((v) => `${sx(v).toFixed(1)},${sy(f(v)).toFixed(1)}`);
	const curve = $derived(along(sup[0], sup[1]).join(' '));
	const area = (/** @type {number} */ a, /** @type {number} */ b) => {
		const lo = Math.max(a, sup[0]);
		const hi = Math.min(b, sup[1]);
		return [`${sx(lo)},${B}`, ...along(lo, hi), `${sx(hi)},${B}`].join(' ');
	};
	/** "−*z*" → [{t:'−'}, {t:'z', v:true}] */
	const parts = (/** @type {string} */ s) => s.split('*').map((t, i) => ({ t, v: i % 2 === 1 })).filter((p) => p.t);
</script>

{#snippet label(/** @type {string} */ s)}{#each parts(s) as p}{#if p.v}<tspan class="var">{p.t}</tspan>{:else}{p.t}{/if}{/each}{/snippet}

<Figure {alt} {caption} {width}>
	<svg viewBox="0 0 {width} {height}">
		{#each shade as s}
			<polygon points={area(s.from, s.to)} class={s.class ?? 'fill-blue'} stroke="none" />
		{/each}
		<!-- axis -->
		<line x1={L} y1={B} x2={R} y2={B} class="ink" stroke-width="1.5" />
		{#if xLabel}<text x={R + 6} y={B + 5}>{@render label(xLabel)}</text>{/if}
		{#if yTicks.length}
			<line x1={L} y1={B} x2={L} y2={T} class="ink" stroke-width="1.5" />
			{#each yTicks as t}
				<line x1={L - 4} y1={sy(t.y)} x2={L} y2={sy(t.y)} class="ink" stroke-width="1.5" />
				<line x1={L} y1={sy(t.y)} x2={R} y2={sy(t.y)} class="muted" stroke-width="0.8" stroke-dasharray="3 4" />
				<text x={L - 8} y={sy(t.y) + 5} text-anchor="end">{@render label(t.label)}</text>
			{/each}
		{/if}
		{#each markers as m}
			<line x1={sx(m.x)} y1={B} x2={sx(m.x)} y2={sy(f(m.x))} class={m.class ?? 'ink'} stroke-width="1.5" />
		{/each}
		<!-- the curve, with dashed drops where it jumps at the ends of its support -->
		<polyline points={curve} fill="none" class="blue" stroke-width="2.5" />
		{#each sup as e}
			{#if f(e) > top * 0.02 && e > x[0] && e < x[1]}
				<line x1={sx(e)} y1={B} x2={sx(e)} y2={sy(f(e))} class="blue dash" />
			{/if}
		{/each}
		{#each ticks as t}
			<line x1={sx(t.x)} y1={B} x2={sx(t.x)} y2={B + 5} class="ink" stroke-width="1.5" />
			<text x={sx(t.x)} y={B + 22} text-anchor="middle">{@render label(t.label)}</text>
		{/each}
		{#each zTicks as t}
			<text x={sx(t.x)} y={B + 44} text-anchor="middle" class="muted">{@render label(t.label)}</text>
		{/each}
		{#if zLabel}<text x={R + 6} y={B + 44} class="muted">{@render label(zLabel)}</text>{/if}
		{#each shade as s}
			{#if s.label && s.pointer}
				<line x1={sx(s.at[0])} y1={sy(s.at[1]) + 5} x2={sx(s.pointer[0])} y2={sy(s.pointer[1])} class="muted" stroke-width="1" />
			{/if}
			{#if s.label}
				<text x={sx(s.at[0])} y={sy(s.at[1])} text-anchor="middle" class={s.labelClass ?? ''}>{@render label(s.label)}</text>
			{/if}
		{/each}
		{#each labels as l}
			<text x={sx(l.x)} y={sy(l.y)} text-anchor={l.anchor ?? 'middle'} class={l.class ?? ''}>{@render label(l.text)}</text>
		{/each}
	</svg>
</Figure>
