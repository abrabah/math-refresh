<!--
	@component
	A timing diagram: one row per signal, each a list of 0/1 values over equal time steps.
	signals = [{ name: 'CLK', values: [0, 1, 0, 1], color? }]
-->
<script>
	let { signals = [], steps = 20, step = 24, label = 'time →' } = $props();

	const left = 70;
	const rowH = 34;
	const width = $derived(left + steps * step + 10);
	const height = $derived(signals.length * rowH + 22);

	/** @param {(boolean|number)[]} values @param {number} row */
	function path(values, row) {
		const y0 = row * rowH + 28;
		const y1 = row * rowH + 8;
		const vs = values.slice(-steps);
		if (!vs.length) return '';
		let d = `M ${left} ${vs[0] ? y1 : y0}`;
		vs.forEach((v, i) => {
			const y = v ? y1 : y0;
			d += ` V ${y} H ${left + (i + 1) * step}`;
		});
		return d;
	}
</script>

<svg viewBox="0 0 {width} {height}" width={width} class="wave" role="img" aria-label="Timing diagram">
	{#each Array(steps + 1) as _, i}
		<line x1={left + i * step} y1="2" x2={left + i * step} y2={height - 18} class="grid" />
	{/each}
	{#each signals as s, row}
		<text x={left - 8} y={row * rowH + 23} class="name">{s.name}</text>
		<line x1={left} y1={row * rowH + 28} x2={left + steps * step} y2={row * rowH + 28} class="base" />
		<path d={path(s.values, row)} fill="none" stroke={s.color ?? '#3d7dd8'} stroke-width="2.2" stroke-linejoin="round" />
	{/each}
	<text x={left + steps * step} y={height - 4} class="axis">{label}</text>
</svg>

<style>
	.wave {
		display: block;
		max-width: 100%;
		height: auto;
		margin: 0.5rem auto 0;
	}
	.grid {
		stroke: #eceae4;
		stroke-width: 1;
	}
	.base {
		stroke: #e0ddd5;
		stroke-dasharray: 2 3;
	}
	.name {
		font: 700 12px var(--font-mono);
		text-anchor: end;
		fill: #2b3445;
	}
	.axis {
		font: 11px var(--font-ui);
		text-anchor: end;
		fill: #8a94a6;
	}
</style>
