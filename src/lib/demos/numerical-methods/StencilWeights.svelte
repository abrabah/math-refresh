<!--
	@component
	Static diagram: finite-difference stencils. Each row is a formula: the grid points it uses
	(filled), the weight on each, and what the weighted sum is divided by.

	<StencilWeights rows={[{ label: 'central f′', w: { '-1': -1, '1': 1 }, div: '2h' }]} from={-2} to={2} />
	Weights may be numbers (coloured by sign) or letters such as 'a' (drawn as variables).
-->
<script>
	import { Figure } from '#components';

	/** @typedef {{ label: string, w: Record<string, number | string>, div: string }} Row */
	let {
		/** @type {Row[]} */ rows,
		from = -2,
		to = 2,
		alt,
		caption = undefined
	} = $props();

	const offsets = $derived(Array.from({ length: to - from + 1 }, (_, i) => from + i));
	const gx = 135; // first grid column
	const dx = 72;
	const X = (/** @type {number} */ k) => gx + (k - from) * dx;
	const rowH = 58;
	const top = 50;
	const right = $derived(X(to) + 50);
	const head = (/** @type {number} */ k) =>
		k === 0 ? '' : `${k < 0 ? ' − ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}`;
	const signClass = (/** @type {number | string} */ v) =>
		typeof v === 'string' ? 'var' : v > 0 ? 'blue' : 'red';
	const fmt = (/** @type {number | string} */ v) =>
		typeof v === 'string' ? v : v < 0 ? `−${-v}` : `${v}`;
</script>

<Figure {alt} {caption} width={offsets.length > 3 ? 560 : 440}>
	<svg viewBox="0 10 {right + 70} {top + rows.length * rowH - 4}">
		<!-- column headings -->
		{#each offsets as k}
			<text x={X(k)} y={top - 14} text-anchor="middle" class="small muted"><tspan font-style="italic">x</tspan>{head(k)}{#if k !== 0}<tspan font-style="italic">h</tspan>{/if}</text>
		{/each}

		{#each rows as row, r}
			{@const y = top + r * rowH + 34}
			<text x="8" y={y + 5} class="small">{row.label}</text>
			<line x1={X(from) - 18} y1={y} x2={X(to) + 18} y2={y} class="muted" stroke-width="1" />
			{#each offsets as k}
				{@const v = row.w[String(k)]}
				{#if v === undefined}
					<circle cx={X(k)} cy={y} r="3.5" fill="#c3c9d4" stroke="none" />
				{:else}
					<circle cx={X(k)} cy={y} r="7" fill={typeof v === 'number' && v < 0 ? '#e05d5d' : typeof v === 'number' ? '#3d7dd8' : '#2b3445'} stroke="none" />
					<text x={X(k)} y={y - 14} text-anchor="middle" class={signClass(v)}>{fmt(v)}</text>
				{/if}
			{/each}
			{@const [pre, post] = row.div.split('h')}
			<text x={X(to) + 34} y={y + 5} class="muted">÷ {pre}<tspan font-style="italic">h</tspan>{post}</text>
		{/each}
	</svg>
</Figure>
