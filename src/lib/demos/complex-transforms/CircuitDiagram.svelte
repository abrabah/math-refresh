<!--
	@component
	Static circuit diagram: a source (or a pair of terminals) with resistors, inductors and capacitors
	in series, in parallel, or as an RC low-pass divider.

	Labels are arrays of segments: plain strings, { v: 't' } for an italic variable,
	{ sub: 'C' } for a subscript. A plain string is also accepted.

	<CircuitDiagram layout="series" source={['10 cos(1000', { v: 't' }, ') V']}
		parts={[{ kind: 'R', label: '10 Ω' }, { kind: 'L', label: '10 mH' }]} alt="…" caption="…" />
	<CircuitDiagram layout="parallel" parts={[…]} />         no source: open terminals labelled Z
	<CircuitDiagram layout="lowpass" parts={[{ kind: 'R', … }, { kind: 'C', … }]} />
	  input terminals, R along the top, C down to the bottom rail, output across C

	Props:
	- layout      'series' | 'parallel' | 'lowpass'
	- source      label for the source; omit for open terminals
	- sourceKind  'ac' (circle with a sine) or 'dc' (battery)
	- switchLabel  if set, an open switch in the top wire with this label (e.g. 't = 0')
	- parts       [{ kind: 'R' | 'L' | 'C', label, measure? }]; measure marks a voltage across the part
	- terminals   label of the open terminals (default 'Z'); for lowpass, [in, out] labels
-->
<script>
	import { Figure } from '#components';

	let {
		layout = 'series',
		source = undefined,
		sourceKind = 'ac',
		switchLabel = undefined,
		parts = [],
		terminals = undefined,
		alt,
		caption = undefined,
		width = undefined
	} = $props();

	const top = 50;
	const bot = $derived(layout === 'series' ? 170 : 190);
	const mid = $derived((top + bot) / 2);
	const x0 = 60; // left side: source or terminals
	const half = 30; // half length of a part

	/** @param {any} l */
	const segs = (l) => (l == null ? [] : Array.isArray(l) ? l : [l]);

	// x positions of the parts and of the right-hand side
	const firstX = $derived(switchLabel ? 200 : 150);
	const step = $derived(layout === 'parallel' ? 110 : 115);
	const xs = $derived(
		layout === 'lowpass' ? [150, 240] : parts.map((/** @type {any} */ _, /** @type {number} */ i) => firstX + i * step)
	);
	const xRight = $derived(
		layout === 'series' ? xs[xs.length - 1] + 85 : layout === 'lowpass' ? 330 : xs[xs.length - 1]
	);

	// top-rail gaps (where horizontal parts and the switch sit)
	const gaps = $derived.by(() => {
		/** @type {number[][]} */
		const g = [];
		if (switchLabel) g.push([x0 + 50, x0 + 90]);
		if (layout === 'series') xs.forEach((/** @type {number} */ x) => g.push([x - half, x + half]));
		if (layout === 'lowpass') g.push([xs[0] - half, xs[0] + half]);
		return g;
	});
	const topRail = $derived.by(() => {
		/** @type {number[][]} */
		const out = [];
		let a = x0;
		for (const [g0, g1] of gaps) {
			out.push([a, g0]);
			a = g1;
		}
		out.push([a, xRight]);
		return out;
	});

	const R = 'M -30 0 L -18 0 L -15 -8 L -9 8 L -3 -8 L 3 8 L 9 -8 L 15 8 L 18 0 L 30 0';
	const Lc = 'M -30 0 L -20 0 A 5 5 0 0 1 -10 0 A 5 5 0 0 1 0 0 A 5 5 0 0 1 10 0 A 5 5 0 0 1 20 0 L 30 0';
	const Cl = 'M -30 0 L -5 0 M 5 0 L 30 0';
	const Cp = 'M -5 -13 L -5 13 M 5 -13 L 5 13';

	const lowpassTerms = $derived(terminals ?? [[{ v: 'V' }, { sub: 'in' }], [{ v: 'V' }, { sub: 'out' }]]);
</script>

{#snippet label(/** @type {any} */ l)}
	{#each segs(l) as s}
		{#if typeof s === 'string'}<tspan>{s}</tspan>{:else if s.v}<tspan class="var">{s.v}</tspan>{:else if s.sub}<tspan dy="4" font-size="12.5">{s.sub}</tspan><tspan dy="-4"> </tspan>{/if}
	{/each}
{/snippet}

{#snippet part(/** @type {string} */ kind, /** @type {number} */ x, /** @type {number} */ y, /** @type {boolean} */ vertical)}
	<g transform="translate({x} {y}) rotate({vertical ? 90 : 0})" fill="none">
		{#if kind === 'R'}
			<path d={R} class="ink" />
		{:else if kind === 'L'}
			<path d={Lc} class="ink" />
		{:else}
			<path d={Cl} class="ink" />
			<path d={Cp} class="ink" stroke-width="3" />
		{/if}
	</g>
{/snippet}

{#snippet terminal(/** @type {number} */ x, /** @type {number} */ y)}
	<circle cx={x} cy={y} r="4" fill="#fff" class="ink" stroke-width="1.8" />
{/snippet}

<Figure {alt} {caption} width={width ?? (layout === 'series' ? (parts.length > 2 ? 500 : 420) : 380)}>
	<svg viewBox="0 10 {xRight + 50} {bot + 30}">
		<!-- wires -->
		{#each topRail as [a, b]}
			<line x1={a} y1={top} x2={b} y2={top} class="ink" />
		{/each}
		<line x1={x0} y1={bot} x2={xRight} y2={bot} class="ink" />
		{#if layout === 'series'}
			<line x1={xRight} y1={top} x2={xRight} y2={bot} class="ink" />
		{/if}

		<!-- left side: source or terminals -->
		{#if source !== undefined && layout !== 'lowpass'}
			{#if sourceKind === 'dc'}
				<line x1={x0} y1={top} x2={x0} y2={mid - 6} class="ink" />
				<line x1={x0} y1={mid + 6} x2={x0} y2={bot} class="ink" />
				<line x1={x0 - 16} y1={mid - 6} x2={x0 + 16} y2={mid - 6} class="ink" />
				<line x1={x0 - 8} y1={mid + 6} x2={x0 + 8} y2={mid + 6} class="ink" stroke-width="4" />
				<text x={x0 - 22} y={mid - 10} text-anchor="middle" class="small">+</text>
			{:else}
				<line x1={x0} y1={top} x2={x0} y2={mid - 18} class="ink" />
				<line x1={x0} y1={mid + 18} x2={x0} y2={bot} class="ink" />
				<circle cx={x0} cy={mid} r="18" fill="none" class="ink" />
				<path d="M {x0 - 10} {mid} C {x0 - 6} {mid - 12}, {x0 - 2} {mid - 12}, {x0} {mid} S {x0 + 6} {mid + 12}, {x0 + 10} {mid}" fill="none" class="ink" stroke-width="1.6" />
			{/if}
			<text x={x0 + 28} y={mid + 5}>{@render label(source)}</text>
		{:else}
			{@render terminal(x0, top)}
			{@render terminal(x0, bot)}
			{#if layout === 'lowpass'}
				<text x={x0} y={mid + 5} text-anchor="middle">{@render label(lowpassTerms[0])}</text>
				<text x={x0} y={top + 24} text-anchor="middle" class="small">+</text>
				<text x={x0} y={bot - 14} text-anchor="middle" class="small">−</text>
			{:else}
				<text x={x0} y={mid + 5} text-anchor="middle">{@render label(terminals ?? [{ v: 'Z' }])}</text>
			{/if}
		{/if}

		<!-- switch -->
		{#if switchLabel}
			<circle cx={x0 + 50} cy={top} r="3" fill="#2b3445" stroke="none" />
			<circle cx={x0 + 90} cy={top} r="3" fill="#2b3445" stroke="none" />
			<line x1={x0 + 50} y1={top} x2={x0 + 86} y2={top - 16} class="ink" />
			<text x={x0 + 70} y={top - 22} text-anchor="middle" class="small">{@render label(switchLabel)}</text>
		{/if}

		<!-- parts -->
		{#if layout === 'series'}
			{#each parts as p, i}
				{@render part(p.kind, xs[i], top, false)}
				<text x={xs[i]} y={top - 18} text-anchor="middle">{@render label(p.label)}</text>
				{#if p.measure}
					<text x={xs[i] - half + 4} y={top + 30} text-anchor="middle" class="red">+</text>
					<text x={xs[i]} y={top + 32} text-anchor="middle" class="red">{@render label(p.measure)}</text>
					<text x={xs[i] + half - 4} y={top + 30} text-anchor="middle" class="red">−</text>
				{/if}
			{/each}
		{:else if layout === 'parallel'}
			{#each parts as p, i}
				<line x1={xs[i]} y1={top} x2={xs[i]} y2={mid - half} class="ink" />
				<line x1={xs[i]} y1={mid + half} x2={xs[i]} y2={bot} class="ink" />
				{@render part(p.kind, xs[i], mid, true)}
				<text x={xs[i] + 22} y={mid + 5}>{@render label(p.label)}</text>
				<circle cx={xs[i]} cy={top} r="3" fill="#2b3445" stroke="none" />
				<circle cx={xs[i]} cy={bot} r="3" fill="#2b3445" stroke="none" />
			{/each}
		{:else}
			{@const [pr, pc] = parts}
			{@render part(pr.kind, xs[0], top, false)}
			<text x={xs[0]} y={top - 18} text-anchor="middle">{@render label(pr.label)}</text>
			<line x1={xs[1]} y1={top} x2={xs[1]} y2={mid - half} class="ink" />
			<line x1={xs[1]} y1={mid + half} x2={xs[1]} y2={bot} class="ink" />
			{@render part(pc.kind, xs[1], mid, true)}
			<text x={xs[1] + 22} y={mid + 5}>{@render label(pc.label)}</text>
			<circle cx={xs[1]} cy={top} r="3" fill="#2b3445" stroke="none" />
			<circle cx={xs[1]} cy={bot} r="3" fill="#2b3445" stroke="none" />
			{@render terminal(xRight, top)}
			{@render terminal(xRight, bot)}
			<text x={xRight} y={mid + 5} text-anchor="middle" class="red">{@render label(lowpassTerms[1])}</text>
			<text x={xRight} y={top + 24} text-anchor="middle" class="small red">+</text>
			<text x={xRight} y={bot - 14} text-anchor="middle" class="small red">−</text>
		{/if}
	</svg>
</Figure>
