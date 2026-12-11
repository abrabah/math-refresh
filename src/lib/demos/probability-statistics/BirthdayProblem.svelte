<!--
	@component
	The birthday problem: the exact probability that at least two of n people
	share a birthday (365 equally likely days), plus a simulation of many rooms.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';
	import { choose, fmt, range } from './describe-prob-math.js';

	let n = $state(23);

	/** P(at least one shared birthday among k people) @param {number} k */
	function pShared(k) {
		let none = 1;
		for (let i = 0; i < k; i++) none *= (365 - i) / 365;
		return 1 - none;
	}
	const ns = range(1, 80);
	const curve = ns.map(pShared);
	const p = $derived(pShared(n));
	const numerator = $derived(n <= 3 ? range(366 - n, 365).reverse().join(' \\cdot ') : `365 \\cdot 364 \\cdots ${366 - n}`);

	/** @type {{ n: number, rooms: number, hits: number } | null} */
	let sim = $state(null);
	function simulate() {
		const rooms = 2000;
		let hits = 0;
		const seen = new Uint8Array(365);
		for (let r = 0; r < rooms; r++) {
			seen.fill(0);
			for (let i = 0; i < n; i++) {
				const d = Math.floor(Math.random() * 365);
				if (seen[d]) {
					hits++;
					break;
				}
				seen[d] = 1;
			}
		}
		sim = { n, rooms, hits };
	}

	const data = $derived([
		{ type: 'scatter', mode: 'lines', x: ns, y: curve, line: { color: colors.blue, width: 3 }, name: 'P(shared)', hovertemplate: 'n = %{x}: %{y:.3f}<extra></extra>' },
		{ type: 'scatter', mode: 'markers', x: [n], y: [p], marker: { color: colors.red, size: 12 }, hoverinfo: 'skip' },
		...(sim && sim.n === n
			? [{ type: 'scatter', mode: 'markers', x: [n], y: [sim.hits / sim.rooms], marker: { color: colors.gold, size: 12, symbol: 'x' }, hoverinfo: 'skip' }]
			: [])
	]);
	const layout = {
		showlegend: false,
		xaxis: { title: { text: 'number of people n' }, range: [0, 81] },
		yaxis: { title: { text: 'P(at least one shared birthday)' }, range: [0, 1.02] },
		shapes: [{ type: 'line', x0: 0, x1: 81, y0: 0.5, y1: 0.5, line: { color: colors.gray, dash: 'dot', width: 1.5 } }]
	};
</script>

<Plotly {data} {layout} height={320} caption="Exact probability (blue). The red dot is your n; the gold × is the simulated frequency.">
	<Slider label="people n" bind:value={n} min={2} max={80} step={1} digits={0} />
	<div class="row">
		<Tex math={`P(\\text{shared}) = 1 - \\frac{${numerator}}{365^{${n}}} = ${fmt(p, 4)}`} />
		<Tex math={`\\text{pairs of people} = \\binom{${n}}{2} = ${choose(n, 2)}`} />
	</div>
	<div class="row">
		<button onclick={simulate}>Simulate 2000 rooms of {n} people</button>
		{#if sim}
			<span>
				{sim.hits} of {sim.rooms} rooms of {sim.n} had a shared birthday:
				<Tex math={`\\approx ${fmt(sim.hits / sim.rooms, 3)}`} />
			</span>
		{/if}
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 2rem;
		margin: 0.4rem 0;
		font-size: 0.92rem;
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
</style>
