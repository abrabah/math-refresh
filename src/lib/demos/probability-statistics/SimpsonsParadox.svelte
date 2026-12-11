<!--
	@component
	Simpson's paradox with the kidney-stone data (Charig et al., 1986).
	Toggle between the pooled success rates and the rates split by stone size,
	and change how many of treatment A's patients have large stones to see
	how the case mix alone can flip the pooled comparison.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	// per-group success rates from the study
	const rate = {
		A: { small: 81 / 87, large: 192 / 263 },
		B: { small: 234 / 270, large: 55 / 80 }
	};
	const shareLargeB = 80 / 350;

	let view = $state('pooled');
	/** share of treatment A's patients with large stones (study value 263/350 ≈ 75%) */
	let shareLargeA = $state(75);

	const s = $derived(shareLargeA / 100);
	const pooledA = $derived((1 - s) * rate.A.small + s * rate.A.large);
	const pooledB = (1 - shareLargeB) * rate.B.small + shareLargeB * rate.B.large;

	const pct = (/** @type {number} */ x) => Math.round(1000 * x) / 10;

	const data = $derived(
		view === 'pooled'
			? [
					{
						type: 'bar',
						x: ['all patients'],
						y: [pct(pooledA)],
						name: 'Treatment A (open surgery)',
						marker: { color: colors.blue },
						text: [pct(pooledA) + '%'],
						textposition: 'outside'
					},
					{
						type: 'bar',
						x: ['all patients'],
						y: [pct(pooledB)],
						name: 'Treatment B (keyhole)',
						marker: { color: colors.orange },
						text: [pct(pooledB) + '%'],
						textposition: 'outside'
					}
				]
			: [
					{
						type: 'bar',
						x: ['small stones', 'large stones'],
						y: [pct(rate.A.small), pct(rate.A.large)],
						name: 'Treatment A (open surgery)',
						marker: { color: colors.blue },
						text: [pct(rate.A.small) + '%', pct(rate.A.large) + '%'],
						textposition: 'outside'
					},
					{
						type: 'bar',
						x: ['small stones', 'large stones'],
						y: [pct(rate.B.small), pct(rate.B.large)],
						name: 'Treatment B (keyhole)',
						marker: { color: colors.orange },
						text: [pct(rate.B.small) + '%', pct(rate.B.large) + '%'],
						textposition: 'outside'
					}
				]
	);
	const layout = {
		barmode: 'group',
		yaxis: { title: { text: 'success rate (%)' }, range: [0, 105] },
		legend: { orientation: 'h', y: -0.15 }
	};
</script>

<Plotly {data} {layout} height={360} caption="Treatment A wins in every subgroup, yet can lose overall. The case mix decides the pooled comparison.">
	<div class="row">
		<label><input type="radio" bind:group={view} value="pooled" /> pooled (all patients)</label>
		<label><input type="radio" bind:group={view} value="split" /> split by stone size</label>
	</div>
	<Slider label="% of A's patients with large stones" bind:value={shareLargeA} min={0} max={100} step={1} unit="%" />
	<div class="readout">
		<Tex math={`\\text{pooled A} = ${pct(pooledA).toFixed(1)}\\%`} />
		<Tex math={`\\text{pooled B} = ${pct(pooledB).toFixed(1)}\\%`} />
		<span class:flip={pooledA < pooledB}>{pooledA < pooledB ? 'Pooled data say B is better: paradox!' : 'Pooled data agree: A is better.'}</span>
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
	.flip {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
