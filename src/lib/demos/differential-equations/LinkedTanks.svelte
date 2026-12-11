<!--
	@component
	Static diagram: two well-mixed brine tanks joined by pipes.

	<LinkedTanks />                      tanks 1 and 2 in series, 50 L each, 10 L/min through both
	<LinkedTanks variant="exchange" />   tank A (100 L) and tank B (50 L) pumping 10 L/min each way
-->
<script>
	import { Figure } from '#components';

	let { variant = 'series' } = $props();
	const series = $derived(variant === 'series');

	const top = 70;
	const bot = 210;
	const surf = 98;
	const hi = 150; // upper pipe (exchange)
	const lo = 188; // lower pipe

	// [left, width] of each tank
	const T1 = $derived(series ? [130, 130] : [70, 210]);
	const T2 = $derived(series ? [380, 130] : [400, 110]);

	/** A vertical wall at x from the rim down to the floor, with a gap where each pipe passes. */
	function wall(/** @type {number} */ x, /** @type {number[]} */ gaps) {
		let d = `M${x},${top - 10}`;
		for (const g of [...gaps].sort((a, b) => a - b)) d += ` V${g - 6} M${x},${g + 6}`;
		return d + ` V${bot}`;
	}
</script>

{#snippet tank(/** @type {number} */ x, /** @type {number} */ w, /** @type {string} */ name, /** @type {string} */ vol, /** @type {string} */ salt, /** @type {string} */ sub, /** @type {number[]} */ left, /** @type {number[]} */ right)}
	<rect {x} y={surf} width={w} height={bot - surf} class="fill-blue" stroke="none" />
	<line x1={x} y1={surf} x2={x + w} y2={surf} class="blue" stroke-width="1.5" />
	<path d="{wall(x, left)} {wall(x + w, right)} M{x},{bot} H{x + w}" fill="none" class="ink" stroke-width="2.5" />
	<text x={x + w / 2} y={surf + 40} text-anchor="middle">salt <tspan class="var" fill="#e05d5d">{salt}</tspan>{#if sub}<tspan dy="5" font-size="12" fill="#e05d5d">{sub}</tspan>{/if}</text>
	<text x={x + w / 2} y={surf + 66} text-anchor="middle" class="muted">{vol}</text>
	<text x={x + w / 2} y={bot + 24} text-anchor="middle" class="small muted">{name}</text>
{/snippet}

{#snippet pipe(/** @type {number} */ xa, /** @type {number} */ xb, /** @type {number} */ y)}
	<line x1={xa} y1={y} x2={xb} y2={y} stroke="#8a94a6" stroke-width="12" stroke-linecap="butt" />
{/snippet}

{#snippet flow(/** @type {number} */ xa, /** @type {number} */ xb, /** @type {number} */ y, /** @type {string} */ label, /** @type {number} */ ly)}
	<line x1={xa} y1={y} x2={xb} y2={y} class="blue" stroke-width="1.8" marker-end="url(#linked-tanks-arrow)" />
	<text x={(xa + xb) / 2} y={ly} text-anchor="middle" class="blue">{label}</text>
{/snippet}

<Figure
	alt={series
		? 'Two 50 litre tanks in a row. Pure water flows into tank 1 at 10 litres per minute, a pipe carries 10 litres per minute from tank 1 to tank 2, and 10 litres per minute leave tank 2. Tank 1 holds salt x1, tank 2 holds salt x2.'
		: 'Tank A holding 100 litres and tank B holding 50 litres, joined by two pipes. The upper pipe pumps 10 litres per minute from A to B; the lower pipe pumps 10 litres per minute from B back to A. Tank A holds salt x, tank B holds salt y.'}
	caption={series
		? 'Salt can only move downstream: tank 2 fills with what tank 1 loses, then drains.'
		: 'The same 10 L/min goes each way, so neither tank’s volume changes.'}
	width={600}
>
	<svg viewBox="0 25 600 220">
		<defs>
			<marker id="linked-tanks-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		{#if series}
			<!-- inflow from above into tank 1 -->
			<path d="M10,48 H{T1[0] + 35} V{top + 6}" fill="none" stroke="#8a94a6" stroke-width="12" stroke-linejoin="miter" stroke-linecap="butt" />
			<line x1={T1[0] + 35} y1={top + 6} x2={T1[0] + 35} y2={surf} class="blue" stroke-width="5" stroke-linecap="butt" />
			<line x1="18" y1="48" x2="70" y2="48" class="blue" stroke-width="1.8" marker-end="url(#linked-tanks-arrow)" />
			<text x="12" y="34" class="blue">10 L/min</text>
			<text x="12" y="76" class="small muted">pure water</text>

			{@render pipe(T1[0] + T1[1], T2[0], lo)}
			{@render pipe(T2[0] + T2[1], 595, lo)}
			{@render flow(T1[0] + T1[1] + 25, T2[0] - 25, lo - 22, '10 L/min', lo - 32)}
			{@render flow(T2[0] + T2[1] + 15, 580, lo - 22, '10 L/min', lo - 32)}

			{@render tank(T1[0], T1[1], 'tank 1', '50 L', 'x', '1', [], [lo])}
			{@render tank(T2[0], T2[1], 'tank 2', '50 L', 'x', '2', [lo], [lo])}
		{:else}
			{@render pipe(T1[0] + T1[1], T2[0], hi)}
			{@render pipe(T1[0] + T1[1], T2[0], lo)}
			{@render flow(T1[0] + T1[1] + 20, T2[0] - 20, hi - 18, '10 L/min', hi - 28)}
			{@render flow(T2[0] - 20, T1[0] + T1[1] + 20, lo + 20, '10 L/min', lo + 40)}

			{@render tank(T1[0], T1[1], 'tank A', '100 L', 'x', '', [], [hi, lo])}
			{@render tank(T2[0], T2[1], 'tank B', '50 L', 'y', '', [hi, lo], [])}
		{/if}
	</svg>
</Figure>
