<!--
	@component
	Compound interest on 1000: compounding n times a year (a staircase) compared with
	continuous compounding P·e^(rt) (smooth curve). The table shows that more frequent
	compounding helps less and less, and levels off at the continuous value.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const P = 1000;
	const options = [
		{ n: 1, name: 'yearly' },
		{ n: 4, name: 'quarterly' },
		{ n: 12, name: 'monthly' },
		{ n: 365, name: 'daily' }
	];

	let r = $state(0.08);
	let n = $state(1);
	let years = $state(20);

	const discrete = (/** @type {number} */ t) => P * (1 + r / n) ** Math.floor(n * t + 1e-9);
	const continuous = (/** @type {number} */ t) => P * Math.exp(r * t);
	const money = (/** @type {number} */ v) => v.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

	const rows = $derived([
		...options.map((o) => ({ label: `${o.name} (n = ${o.n})`, value: P * (1 + r / o.n) ** (o.n * years) })),
		{ label: 'continuous', value: continuous(years) }
	]);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => continuous(t), 0, 30], { strokeColor: colors.red, dash: 2, highlight: false });
		board.create('functiongraph', [(/** @type {number} */ t) => discrete(t), 0, 30], {
			strokeColor: colors.blue,
			highlight: false,
			numberPointsHigh: 3000
		});
		board.create('point', [() => years, () => discrete(years)], { name: '', fixed: true, size: 4, color: colors.blue });
		board.create('line', [() => [years, 0], () => [years, 1]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1, highlight: false });
	}
</script>

<JSXBoard bbox={[-2, 22000, 31, -1800]} height={340} {setup} deps={[r, n, years]} caption="Balance of 1000 over 30 years. Blue: compounded n times a year. Dashed red: compounded continuously.">
	<div class="choose">
		Compounding:
		{#each options as o (o.n)}
			<label><input type="radio" bind:group={n} value={o.n} /> {o.name}</label>
		{/each}
	</div>
	<Slider label="r" tex bind:value={r} min={0.01} max={0.1} step={0.005} digits={3} />
	<Slider label="t" tex bind:value={years} min={1} max={30} step={1} unit=" yr" />
	<div class="readout">
		<Tex math={`A = 1000\\left(1 + \\tfrac{${r.toFixed(3)}}{${n}}\\right)^{${n}\\cdot ${years}} = ${money(P * (1 + r / n) ** (n * years))}`} />
	</div>
	<table>
		<tbody>
			{#each rows as row (row.label)}
				<tr><td>{row.label}</td><td class="num">{money(row.value)}</td></tr>
			{/each}
		</tbody>
	</table>
</JSXBoard>

<style>
	.choose {
		display: flex;
		flex-wrap: wrap;
		gap: 0.9rem;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	.readout {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	table {
		margin: 0.5rem auto 0;
		font-size: 0.88rem;
		border-collapse: collapse;
	}
	td {
		padding: 0.1rem 0.8rem;
		border-bottom: 1px solid var(--border);
	}
	.num {
		font-family: var(--font-mono);
		text-align: right;
	}
</style>
